import { useEffect, useRef, useState, type FormEvent } from 'react';
import * as THREE from 'three';
import { ChevronDown, Pause, Play, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  BC,
  BK,
  CZ,
  H8,
  KF,
  KF2,
  LAST_STAGE,
  SER,
  STAGES,
  STAGE_ANCHORS,
  TAU,
  Z0,
  ZX,
  bfield,
  brainState,
  bsurf,
  buildParticleBuffers,
  bxf,
  cellXYZ,
  clamp01,
  mulberry,
  remapG,
  smooth,
  stateAt,
  windowFade,
} from '../lib/landingParticles';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const PRESET_CHAT: { t: number; role: 'user' | 'assistant'; text: string }[] = [
  {
    t: 0.878,
    role: 'user',
    text: 'Which factors have the strongest relationship with purchase amount?',
  },
  {
    t: 0.894,
    role: 'assistant',
    text: 'Based on this illustrative dataset, income and purchase frequency show the strongest positive relationships with purchase amount.',
  },
  {
    t: 0.908,
    role: 'user',
    text: 'Can you summarize the main findings?',
  },
  {
    t: 0.922,
    role: 'assistant',
    text: 'Customers with higher income and more frequent purchases tend to have higher purchase amounts. Consider examining these segments separately for more detailed insights.',
  },
];

const CHAT_KB: [RegExp, string][] = [
  [
    /relat|correl|factor|strong|driver/i,
    'In this illustrative dataset, income and purchase frequency show the strongest positive relationships with purchase amount.',
  ],
  [
    /summar|finding|overview/i,
    'Higher income and more frequent purchases tend to go with higher purchase amounts. Consider examining those segments separately.',
  ],
  [
    /missing|null|empty/i,
    'In this sample, a few cells in Age and Rating were missing. A cleaning step can fill or flag them.',
  ],
  [
    /outlier|anomal|unusual/i,
    'A handful of very high Income and Purchase_Amount values stand out as outliers in the sample.',
  ],
  [
    /model|predict|r2|accura|error/i,
    'The sample Random Forest Regressor shows R² 0.82 and MAE ₹4,350. These are illustrative values, not live results.',
  ],
];

const getPresetReply = (q: string) => {
  const match = CHAT_KB.find(([re]) => re.test(q));
  return match
    ? match[1]
    : 'This is an interactive demonstration with preset answers. Try asking about relationships, a summary, missing values, outliers or the model.';
};

const fmt = (v: number, d: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const stageIndexOf = (g: number, b: number) => {
  for (let i = 0; i < STAGES.length; i++) {
    const s = STAGES[i];
    if (s.bs) {
      if (b >= s.bs[0] && b < s.bs[1]) return i;
    } else if (b < 0 && s.a !== undefined && s.b !== undefined && g >= s.a && g < s.b) {
      return i;
    }
  }
  return -1;
};

export function LandingView() {
  const { openAuth, navigate } = useWorkspace();

  const canvasHostRef = useRef<HTMLDivElement>(null);
  const labelLayerRef = useRef<HTMLDivElement>(null);
  const mtRef = useRef<HTMLDivElement>(null);
  const m1Ref = useRef<HTMLElement>(null);
  const m2Ref = useRef<HTMLElement>(null);
  const m3Ref = useRef<HTMLElement>(null);
  const m4Ref = useRef<HTMLElement>(null);
  const mlpRef = useRef<HTMLElement>(null);
  const predRef = useRef<HTMLElement>(null);
  const chatRef = useRef<HTMLElement>(null);
  const dashRef = useRef<HTMLElement>(null);
  const finRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Refs synced into the rAF loop without re-creating the WebGL context
  const targetRef = useRef(0);
  const curRef = useRef(0);
  const introDoneRef = useRef(false);
  const panelOpenRef = useRef(false);
  const autoPlayRef = useRef(false);

  const [introDone, setIntroDone] = useState(false);
  const [introShowText, setIntroShowText] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [nearestStageIdx, setNearestStageIdx] = useState(0);
  const [panelMode, setPanelMode] = useState<'none' | 'stages' | 'about'>('none');
  const [autoPlay, setAutoPlay] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [chatVisibleCount, setChatVisibleCount] = useState(0);
  const [chatTyping, setChatTyping] = useState(false);
  const [userMessages, setUserMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [userTyping, setUserTyping] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  const chatBodyRef = useRef<HTMLDivElement>(null);
  const skipTriggerRef = useRef<() => void>(() => {});
  const finishIntroTimerRef = useRef<number | null>(null);

  useEffect(() => {
    panelOpenRef.current = panelMode !== 'none';
  }, [panelMode]);

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [chatVisibleCount, userMessages, userTyping, chatTyping]);

  const jumpTo = (t: number) => {
    if (!introDoneRef.current) {
      skipTriggerRef.current();
    }
    targetRef.current = clamp01(t);
  };

  const toggleAutoPlay = () => {
    if (!introDoneRef.current) {
      skipTriggerRef.current();
    }
    setAutoPlay((prev) => {
      const next = !prev;
      if (next && targetRef.current >= 0.992) {
        targetRef.current = 0;
        curRef.current = 0;
      }
      return next;
    });
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    const v = chatInput.trim().slice(0, 120);
    if (!v) return;
    setChatInput('');
    setUserMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: v }]);
    setUserTyping(true);
    window.setTimeout(() => {
      setUserTyping(false);
      setUserMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: getPresetReply(v) },
      ]);
    }, 620);
  };

  useEffect(() => {
    const host = canvasHostRef.current;
    const labelLayer = labelLayerRef.current;
    if (!host || !labelLayer) return;

    let dead = false;
    let rafId = 0;
    let pacingTimer = 0;
    let fallbackTimer = 0;
    let hasWebgl = false;

    const mobile = window.innerWidth < 760;
    const buffers = buildParticleBuffers(mobile);
    const { N, R5, TY, BF, DZ, DZE, DF, DW, DD, shapes } = buffers;
    let drawN = N;

    let renderer: THREE.WebGLRenderer | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let scene: THREE.Scene | null = null;
    let pts: THREE.Points | null = null;
    let dust: THREE.Points | null = null;
    let grid: THREE.GridHelper | null = null;
    let dig: THREE.Points | null = null;
    let BL: THREE.LineSegments | null = null;
    let BO: THREE.Mesh | null = null;
    let digitTex: THREE.CanvasTexture | null = null;
    let posA: THREE.BufferAttribute | null = null;
    let posArr: Float32Array | null = null;
    let geo: THREE.BufferGeometry | null = null;
    let U: Record<string, THREE.IUniform> | null = null;
    let DU: Record<string, THREE.IUniform> | null = null;
    let isSoftwareGl = false;

    const V3p = new THREE.Vector3();
    const V3l = new THREE.Vector3();
    const V3v = new THREE.Vector3();

    const labels: { el: HTMLDivElement; v: THREE.Vector3; a: number; b: number; g?: boolean; o?: number }[] = [];
    const createdCanvas = document.createElement('canvas');
    createdCanvas.setAttribute('aria-hidden', 'true');
    createdCanvas.className = 'block w-full h-full';

    let wk = 0;
    let mx = 0;
    let my = 0;
    let introOn = true;
    let introStart = performance.now();
    let appStart = introStart;
    let prevTextShow = false;
    let lastMorphKey = '';
    let lastP = -1;
    let lastActiveStage = -2;
    let lastNearest = -1;
    let lastChatCount = -1;
    let lastChatTyping = false;
    let lastProgressBucket = -1;
    let resizeFn: (() => void) | null = null;

    const setPanelVis = (el: HTMLElement | null, o: number) => {
      if (!el) return;
      el.style.setProperty('--o', o.toFixed(3));
      el.style.opacity = String(o);
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      el.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
    };

    const finishIntro = () => {
      if (introDoneRef.current || dead) return;
      introDoneRef.current = true;
      introOn = false;
      wk = 0;
      if (finishIntroTimerRef.current !== null) {
        window.clearTimeout(finishIntroTimerRef.current);
        finishIntroTimerRef.current = null;
      }
      if (U) {
        U.uWord.value = 0;
        U.uA.value = 1;
      }
      lastMorphKey = '';
      lastP = -1;
      setIntroShowText(false);
      setIntroDone(true);
    };
    skipTriggerRef.current = finishIntro;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: createdCanvas,
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
      renderer.setClearColor(0x03060d, 0);
      host.appendChild(createdCanvas);

      // Detect software WebGL per threejs best practices
      try {
        const gl = renderer.getContext();
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          const rStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
          isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(rStr);
        }
      } catch {
        isSoftwareGl = false;
      }

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, 1, 0.1, 140);

      posArr = new Float32Array(shapes[0]);
      posA = new THREE.BufferAttribute(posArr, 3);
      posA.setUsage(THREE.DynamicDrawUsage);

      geo = new THREE.BufferGeometry();
      geo.setAttribute('position', posA);
      geo.setAttribute('aR', new THREE.BufferAttribute(buffers.aR, 1));
      geo.setAttribute('aT', new THREE.BufferAttribute(buffers.aT, 1));
      geo.setAttribute('aP', new THREE.BufferAttribute(buffers.aP, 1));
      geo.setAttribute('aG', new THREE.BufferAttribute(buffers.aG, 1));
      geo.setAttribute('aQ', new THREE.BufferAttribute(buffers.aQ, 1));
      geo.setAttribute('aK', new THREE.BufferAttribute(buffers.aK, 1));
      geo.setAttribute('aZ', new THREE.BufferAttribute(buffers.aZ, 1));
      geo.setAttribute('aF', new THREE.BufferAttribute(BF, 1));

      U = {
        uT: { value: 0 },
        uA: { value: 0 },
        uPx: { value: renderer.getPixelRatio() },
        uAsp: { value: 1 },
        uBurst: { value: 0 },
        uDet: { value: 0 },
        uFix: { value: 0 },
        uPulse: { value: 0 },
        uFlow: { value: 0 },
        uEval: { value: 0 },
        uSel: { value: 0 },
        uFeat: { value: 0 },
        uDim: { value: 0 },
        uWord: { value: 0 },
        uBrain: { value: 0 },
        uWave: { value: 0 },
        uSync: { value: 0 },
        uBF: { value: 0 },
        uFold: { value: 0 },
        uML: { value: 0 },
        uML0: { value: 0 },
        uC: { value: new THREE.Vector3(BC[0], BC[1], BC[2]) },
        uDir: { value: new THREE.Vector3(5.2, 0, 0) },
        uM: { value: new THREE.Vector2(9, 9) },
      };

      const mat = new THREE.ShaderMaterial({
        uniforms: U,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute float aR,aT,aP,aG,aQ,aK,aZ,aF;
          uniform float uT,uA,uPx,uAsp,uBurst,uDet,uFix,uPulse,uFlow,uEval,uSel,uFeat,uDim,uWord,uBrain,uWave,uSync,uBF,uFold,uML,uML0;
          uniform vec3 uDir,uC;
          uniform vec2 uM;
          varying vec3 vC;
          varying float vA;
          void main(){
            vec3 p=position;
            p+=uBurst*vec3(sin(aR*40.),cos(aR*27.),sin(aR*13.))*(.5+aR);
            p+=.03*vec3(sin(uT*.6+aR*20.),cos(uT*.5+aR*31.),sin(uT*.7+aR*13.));
            float tt=fract(aP+(aG>.5?-1.:1.)*uT*.22);
            p+=uDir*(tt-aP)*step(.8,aQ)*uFlow;
            p+=normalize(uC-position)*5.7*(fract(aP+uT*.25)-aP)*step(.88,aQ)*uBF;
            vec4 mv=modelViewMatrix*vec4(p,1.);
            vec4 c=projectionMatrix*mv;
            vec2 d=(c.xy/max(c.w,0.001)-uM)*vec2(uAsp,1.);
            float f=smoothstep(.3,0.,length(d));
            mv.xy+=normalize(d+vec2(1e-4))*f*.35;
            float sz=1.2+2.0*aR;
            float al=uA*(.3+.7*aR)*.66;
            vec3 col=mix(vec3(0.,.851,1.),vec3(.451,.906,1.),aR*aR);
            vec3 fc=aT<1.5?vec3(1.,.329,.286):aT<2.5?vec3(.933,.596,0.):aT<3.5?vec3(.529,.42,1.):vec3(.212,.482,1.);
            float fl=step(.5,aT)*uDet*(1.-uFix);
            col=mix(col,fc,fl);
            sz*=1.+fl*.9;
            al*=1.+fl*.8;
            if(aT>.5&&aT<1.5)al*=1.-.6*(1.-max(uDet,uFix));
            if(aT>1.5&&aT<2.5)al*=1.-uFix;
            float pul=smoothstep(.93,1.,sin(6.2832*(aP*1.5-uT*.3+aG)))*step(aG,.4)*uPulse;
            col=mix(col,vec3(.451,.906,1.),pul*.8);
            sz*=1.+pul*.7;
            al*=1.+pul*1.2;
            float nd=uPulse*step(aG,.2)*(.5+.5*sin(uT*2.+aG*40.));
            sz*=1.+nd*.5;
            float wr=step(.5,aK)*step(aK,1.5)*uEval;
            col=mix(col,vec3(.933,.596,0.),wr);
            sz*=1.+wr*.8;
            al*=1.+wr*.6;
            float sl=step(1.5,aK)*step(aK,2.5)*uSel;
            col=mix(col,vec3(.451,.906,1.),sl);
            al*=1.+sl*.5;
            sz*=1.+sl*.2;
            float ot=step(2.5,aK)*step(aK,3.5)*uSel;
            col=mix(col,vec3(.529,.42,1.),ot);
            al*=1.-.35*ot;
            float ft=step(3.5,aK)*uFeat;
            col=mix(col,vec3(.451,.906,1.),ft);
            sz*=1.+ft*.7;
            al*=1.+ft*.7;
            al*=1.+uWord*1.6*smoothstep(.75,1.,sin(position.x*1.3-uT*3.));
            float wv=exp(-pow(aZ-uWave,2.)*55.)*uBrain;
            col=mix(col,vec3(.451,.906,1.),wv*.7);
            sz*=1.+wv*.5;
            al*=1.+wv*1.3+uSync*uBrain*.7;
            float rd=smoothstep(-.04,.08,aF);
            al*=mix(1.,.3+1.7*rd,uFold);
            float fcg=dot(normalize(p-uC),normalize(cameraPosition-p));
            al*=mix(1.,.18+.82*smoothstep(-.25,.45,fcg),uFold*step(aQ,.66));
            sz*=mix(1.,(.75+.55*rd)*(1.-.35*step(aQ,.66)),uFold);
            sz*=1.+uWord*.4;
            float zb0=step(aQ,.25)*uML0;
            al*=1.+zb0*1.7;
            sz*=1.+zb0*.3;
            float zb=step(.25,aQ)*step(aQ,.5)*uML;
            al*=1.+zb*.9;
            sz*=1.+zb*.2;
            al*=1.-uDim;
            vC=col;
            vA=al;
            gl_Position=projectionMatrix*mv;
            gl_PointSize=min(sz*uPx*(9./max(-mv.z,0.2)),22.*uPx);
          }
        `,
        fragmentShader: `
          varying vec3 vC;
          varying float vA;
          void main(){
            float d=length(gl_PointCoord-.5);
            float a=smoothstep(.5,0.,d);
            a*=a;
            gl_FragColor=vec4(vC,a*vA);
          }
        `,
      });

      pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      geo.setDrawRange(0, drawN);
      scene.add(pts);

      // Ambient dust (Stitch ice-blue #73E7FF)
      const dn = mobile ? 1200 : 2400;
      const dp = new Float32Array(dn * 3);
      const dr = mulberry(7);
      for (let i = 0; i < dn; i++) {
        dp[i * 3] = (dr() - 0.5) * 20;
        dp[i * 3 + 1] = (dr() - 0.5) * 12;
        dp[i * 3 + 2] = 8 - dr() * 58;
      }
      const dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
      dust = new THREE.Points(
        dg,
        new THREE.PointsMaterial({
          color: 0x73e7ff,
          size: 0.035,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      dust.frustumCulled = false;
      scene.add(dust);

      // Receding grid (Stitch outline-luminous #1A4E6B)
      grid = new THREE.GridHelper(80, 80, 0x1a4e6b, 0x1a4e6b);
      grid.position.set(0, -3.2, -20);
      const gridMat = grid.material as THREE.LineBasicMaterial;
      gridMat.transparent = true;
      gridMat.opacity = 0;
      gridMat.depthWrite = false;
      gridMat.blending = THREE.AdditiveBlending;
      scene.add(grid);

      // Moving digit sprites (Stitch ice-blue #73E7FF)
      const cvx = document.createElement('canvas');
      cvx.width = 320;
      cvx.height = 32;
      const gCtx = cvx.getContext('2d');
      if (gCtx) {
        gCtx.fillStyle = '#73E7FF';
        gCtx.font = '700 26px "IBM Plex Mono", ui-monospace, Menlo, monospace';
        gCtx.textAlign = 'center';
        gCtx.textBaseline = 'middle';
        for (let d = 0; d < 10; d++) gCtx.fillText(String(d), d * 32 + 16, 17);
      }
      const dgN = mobile ? 220 : 460;
      const gp = new Float32Array(dgN * 3);
      const gd = new Float32Array(dgN);
      const gr = mulberry(11);
      for (let i = 0; i < dgN; i++) {
        const s = (gr() * 4) | 0;
        const t = gr() * 2 - 1;
        const H = 2.2;
        gp[i * 3] = s === 0 ? t * H : s === 1 ? H : s === 2 ? t * H : -H;
        gp[i * 3 + 1] = s === 0 ? H : s === 1 ? t * H : s === 2 ? -H : t * H;
        gp[i * 3 + 2] = gr() * 46;
        gd[i] = (gr() * 10) | 0;
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
      gg.setAttribute('aD', new THREE.BufferAttribute(gd, 1));
      digitTex = new THREE.CanvasTexture(cvx);
      DU = {
        uT: { value: 0 },
        uDig: { value: 0 },
        uPx: { value: renderer.getPixelRatio() },
        map: { value: digitTex },
      };
      dig = new THREE.Points(
        gg,
        new THREE.ShaderMaterial({
          uniforms: DU,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: `
            attribute float aD;
            uniform float uT,uDig,uPx;
            varying float vD,vA;
            void main(){
              vD=aD;
              vec3 p=position;
              p.z=mod(p.z+uT*2.4,46.)-42.;
              vec4 mv=modelViewMatrix*vec4(p,1.);
              vA=uDig*smoothstep(0.,4.,p.z+42.)*smoothstep(0.,4.,4.-p.z);
              gl_Position=projectionMatrix*mv;
              gl_PointSize=min(15.*uPx*(9./max(-mv.z,0.2)),30.*uPx);
            }
          `,
          fragmentShader: `
            uniform sampler2D map;
            varying float vD,vA;
            void main(){
              vec2 pc=gl_PointCoord;
              float a=texture2D(map,vec2((vD+pc.x)/10.,1.-pc.y)).a;
              gl_FragColor=vec4(.451,.906,1.,a*vA*.85);
            }
          `,
        }),
      );
      dig.frustumCulled = false;
      scene.add(dig);

      // Brain cortical fold contour lines + depth occluder
      {
        const nu = 96;
        const nv = 56;
        const verts: number[] = [];
        const mpos: number[] = [];
        const midx: number[] = [];
        const P = [0, 0, 0];
        let vi = 0;
        const V = (h: number, a: number, c: number, k: number) => {
          bsurf(h, a, c, P);
          bxf(P[0], P[1], P[2], P);
          return [BC[0] + (P[0] - BC[0]) * k, BC[1] + (P[1] - BC[1]) * k, BC[2] + (P[2] - BC[2]) * k];
        };
        for (const h of [-1, 1]) {
          const F: number[][] = [];
          for (let i = 0; i <= nu; i++) {
            F[i] = [];
            const a = (i / nu) * TAU;
            for (let j = 0; j <= nv; j++) {
              const c = -1 + (2 * j) / nv;
              const sn = Math.sqrt(Math.max(0, 1 - c * c));
              F[i][j] = bfield(sn * Math.cos(a), c, sn * Math.sin(a));
            }
          }
          const base = vi;
          for (let i = 0; i <= nu; i++) {
            for (let j = 0; j <= nv; j++) {
              const q = V(h, (i / nu) * TAU, -1 + (2 * j) / nv, 0.985);
              mpos.push(q[0], q[1], q[2]);
              vi++;
            }
          }
          for (let i = 0; i < nu; i++) {
            for (let j = 0; j < nv; j++) {
              const a = base + i * (nv + 1) + j;
              const b = a + nv + 1;
              midx.push(a, b, a + 1, b, b + 1, a + 1);
            }
          }
          for (const L of [-0.9, 0, 0.9]) {
            for (let i = 0; i < nu; i++) {
              for (let j = 0; j < nv; j++) {
                const A = [F[i][j], F[i + 1][j], F[i + 1][j + 1], F[i][j + 1]];
                const cx = [i, i + 1, i + 1, i];
                const cy = [j, j, j + 1, j + 1];
                const pt: [number, number][] = [];
                for (let e = 0; e < 4; e++) {
                  const e2 = (e + 1) % 4;
                  const v0 = A[e] - L;
                  const v1 = A[e2] - L;
                  if ((v0 < 0) !== (v1 < 0)) {
                    const t = v0 / (v0 - v1);
                    pt.push([
                      ((cx[e] + (cx[e2] - cx[e]) * t) / nu) * TAU,
                      -1 + (2 * (cy[e] + (cy[e2] - cy[e]) * t)) / nv,
                    ]);
                  }
                }
                for (let k = 0; k + 1 < pt.length; k += 2) {
                  verts.push(...V(h, pt[k][0], pt[k][1], 1), ...V(h, pt[k + 1][0], pt[k + 1][1], 1));
                }
              }
            }
          }
        }
        const cb = [0, 0, 0];
        for (let r = 0; r < 10; r++) {
          const c = -1 + (2 * r) / 9;
          const sn = Math.sqrt(Math.max(0, 1 - c * c));
          for (let k = 0; k < 40; k++) {
            const a1 = (k / 40) * TAU;
            const a2 = ((k + 1) / 40) * TAU;
            bxf(0.85 * sn * Math.cos(a1), -0.95 + 0.34 * c, -1.25 + 0.55 * sn * Math.sin(a1), cb);
            verts.push(cb[0], cb[1], cb[2]);
            bxf(0.85 * sn * Math.cos(a2), -0.95 + 0.34 * c, -1.25 + 0.55 * sn * Math.sin(a2), cb);
            verts.push(cb[0], cb[1], cb[2]);
          }
        }
        const lg = new THREE.BufferGeometry();
        lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
        BL = new THREE.LineSegments(
          lg,
          new THREE.LineBasicMaterial({
            color: 0x73e7ff,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        BL.frustumCulled = false;
        BL.visible = false;
        scene.add(BL);

        const og = new THREE.BufferGeometry();
        og.setAttribute('position', new THREE.BufferAttribute(new Float32Array(mpos), 3));
        og.setIndex(midx);
        BO = new THREE.Mesh(og, new THREE.MeshBasicMaterial({ colorWrite: false }));
        BO.renderOrder = -1;
        BO.frustumCulled = false;
        BO.visible = false;
        scene.add(BO);
      }

      // Projected 3D labels
      labelLayer.replaceChildren();
      const addLabel = (txt: string, x: number, y: number, z: number, a: number, b: number, colorClass?: string, gFlag?: boolean) => {
        const el = document.createElement('div');
        el.className = `absolute left-0 top-0 whitespace-nowrap opacity-0 font-mono text-[10.5px] leading-none tracking-[0.12em] uppercase will-change-transform ${colorClass || 'text-ice-blue'}`;
        el.textContent = txt;
        labelLayer.appendChild(el);
        labels.push({ el, v: new THREE.Vector3(x, y, z), a, b, g: gFlag, o: 0 });
      };

      const o3 = [0, 0, 0];
      ['Customer_ID', 'Age', 'Income', 'Purchase_Amount', 'City', 'Category', 'Rating'].forEach((n, c) => {
        cellXYZ(c, -2, o3, 0, 0, 0);
        addLabel(n, o3[0], o3[1], o3[2], 0.34, 0.8);
      });
      cellXYZ(-1.7, 6, o3, 0, 0, 0);
      addLabel('Missing values detected', o3[0], o3[1], o3[2], 0.48, 0.62, 'text-error border-l-2 border-error pl-2');
      cellXYZ(7.7, 11, o3, 0, 0, 0);
      addLabel('Duplicate records found', o3[0], o3[1], o3[2], 0.5, 0.64, 'text-warning border-l-2 border-warning pl-2');
      cellXYZ(7.7, 3, o3, 0, 0, 0);
      addLabel('Outliers', o3[0], o3[1], o3[2], 0.52, 0.64, 'text-neural-violet border-l-2 border-neural-violet pl-2');
      cellXYZ(-1.7, 16, o3, 0, 0, 0);
      addLabel('Inconsistent formats', o3[0], o3[1], o3[2], 0.52, 0.64, 'text-neural-blue border-l-2 border-neural-blue pl-2');
      (
        [
          ['Category spend', -4.3, -2.2],
          ['Trend', 0.2, -2.2],
          ['Distribution', 4.3, -2.2],
          ['Correlation', 0, 4.1],
        ] as [string, number, number][]
      ).forEach(([t, x, y]) => addLabel(t, x, y, Z0, 0.86, 1.02));
      ['01 Feature engineering', '02 Model training', '03 Model evaluation', '04 Model selection'].forEach((n, k) =>
        addLabel(n, ZX[k], 2.15, CZ, 0.66, 0.765, 'text-ice-blue', true),
      );
      ['RAM', 'Storage', 'Battery', 'Brand'].forEach((n, k) =>
        addLabel(n, ZX[0] + (k - 1.5) * 0.95, 1.75, CZ, 0.665, 0.7, 'text-ice-blue', true),
      );
      addLabel('Predicted vs actual', ZX[2], 2.0, CZ, 0.715, 0.745, 'text-ice-blue', true);
      addLabel('Random Forest', ZX[3], 1.7, CZ + 1.2, 0.745, 0.775, 'text-ice-blue', true);
      addLabel('Selected features', -6.9, 2.0, CZ, 0.79, 0.86, 'text-ice-blue', true);
      addLabel('Model', 0, 1.9, CZ, 0.79, 0.86, 'text-ice-blue', true);
      addLabel('Prediction', 3.8, 2.0, CZ, 0.8, 0.86, 'text-ice-blue', true);

      resizeFn = () => {
        if (!renderer || !camera || !U) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        U.uAsp.value = camera.aspect;
        camera.setViewOffset(w, h, 0, h * (h < 520 ? -0.17 : w < 760 ? 0.14 : 0.07), w, h);
      };
      resizeFn();
      window.addEventListener('resize', resizeFn);
      hasWebgl = true;
      setWebglReady(true);
    } catch {
      hasWebgl = false;
      setWebglReady(false);
    }

    const onPointerMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      if (U) U.uM.value.set(mx, -my);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const morph = (a: number, b: number, f: number, dk: number) => {
      if (!posArr || !posA || !U) return;
      const key = `${a},${b},${f.toFixed(4)},${dk}`;
      if (key === lastMorphKey) return;
      lastMorphKey = key;
      if (a === b) {
        posArr.set(shapes[a].subarray(0, drawN * 3));
      } else {
        const A = shapes[a];
        const B = shapes[b];
        const DL = dk === 1 ? DZ : dk === 2 ? DF : dk === 3 ? DW : dk === 4 ? DD : null;
        if (DL) {
          const z = dk === 1;
          for (let i = 0; i < drawN; i++) {
            const k = i * 3;
            let t: number;
            if (z) {
              const s0 = DZ[i];
              const e0 = DZE[i];
              t = f <= s0 ? 0 : f >= e0 ? 1 : (f - s0) / (e0 - s0);
              t = t * t * (3 - 2 * t);
            } else {
              const d = DL[i];
              t = f <= d ? 0 : f >= d + 0.5 ? 1 : (f - d) * 2;
              t = t * t * (3 - 2 * t);
            }
            if (t <= 0) {
              posArr[k] = A[k];
              posArr[k + 1] = A[k + 1];
              posArr[k + 2] = A[k + 2];
            } else if (t >= 1) {
              posArr[k] = B[k];
              posArr[k + 1] = B[k + 1];
              posArr[k + 2] = B[k + 2];
            } else {
              const bs = z ? 4 * t * (1 - t) * 2.4 : 0;
              const r = i * 5;
              posArr[k] = A[k] + (B[k] - A[k]) * t + (R5[r] - 0.5) * bs;
              posArr[k + 1] = A[k + 1] + (B[k + 1] - A[k + 1]) * t + (R5[r + 1] - 0.5) * bs;
              posArr[k + 2] = A[k + 2] + (B[k + 2] - A[k + 2]) * t + (R5[r + 2] - 0.5) * bs;
            }
          }
        } else {
          for (let i = 0, n = drawN * 3; i < n; i++) {
            posArr[i] = A[i] + (B[i] - A[i]) * f;
          }
        }
      }
      posA.needsUpdate = true;
      U.uBurst.value = a === b || dk === 1 ? 0 : Math.sin(Math.PI * f) * (dk > 2 || b === 14 ? 1.5 : 0.7);
    };

    const camAt = (p: number, bb: number) => {
      if (!camera) return;
      const br = bb >= 0;
      const K = br ? BK : p >= 0.65 ? KF2 : KF;
      const x = br ? bb : p;
      let k = 0;
      while (k < K.length - 2 && x > K[k + 1][0]) k++;
      const a = K[k];
      const b = K[k + 1];
      const l = clamp01((x - a[0]) / Math.max(1e-5, b[0] - a[0]));
      const f = l * 0.5 + smooth(0, 1, l) * 0.5;
      const ar = camera.aspect;
      const fa = ar < 1.2 ? Math.min(2.4, Math.max(1, 1.1 / ar)) : 1;
      V3l.set(a[2][0] + (b[2][0] - a[2][0]) * f, a[2][1] + (b[2][1] - a[2][1]) * f, a[2][2] + (b[2][2] - a[2][2]) * f);
      V3p.set(a[1][0] + (b[1][0] - a[1][0]) * f, a[1][1] + (b[1][1] - a[1][1]) * f, a[1][2] + (b[1][2] - a[1][2]) * f);
      V3p.x += mx * 0.35;
      V3p.y += -my * 0.2;
      V3p.sub(V3l).multiplyScalar(fa).add(V3l);
      camera.position.copy(V3p);
      camera.lookAt(V3l);
    };

    const render3d = (g: number, now: number, b = -1) => {
      if (!pts || !U || !DU || !grid || !dust || !camera) return;
      const p = Math.min(g / 0.55, 1);
      const h = 1 - smooth(0, 0.1, p);
      pts.position.y = (mobile ? 0.5 : 0.15) * h;
      pts.rotation.x = 0.2 * h * (1 - wk);
      pts.rotation.y = ((now * 0.00018 * 60) % TAU) * h * (1 - wk);
      U.uDet.value = smooth(0.45, 0.56, p);
      U.uFix.value = smooth(0.6, 0.78, p);
      DU.uDig.value = smooth(0.06, 0.14, p) * (1 - smooth(0.32, 0.42, p));
      DU.uT.value = now / 1000;
      (grid.material as THREE.LineBasicMaterial).opacity = 0.24 * smooth(0.06, 0.16, p) * (1 - smooth(0.55, 0.62, g));
      (dust.material as THREE.PointsMaterial).opacity = 0.44 * (1 - 0.7 * smooth(0.55, 0.62, g));
      U.uPulse.value = smooth(0.57, 0.62, g);
      U.uML.value = windowFade(0.686, 0.698, 0.755, 0.765, g);
      U.uML0.value = windowFade(0.662, 0.67, 0.684, 0.694, g);
      U.uEval.value = smooth(0.715, 0.73, g) * (1 - smooth(0.76, 0.78, g));
      U.uSel.value = smooth(0.742, 0.752, g) * (1 - smooth(0.76, 0.78, g));
      U.uFeat.value = smooth(0.785, 0.8, g) * (1 - smooth(0.86, 0.88, g));
      U.uFlow.value = smooth(0.88, 0.9, g) * (1 - smooth(0.955, 0.97, g));
      U.uDim.value = 0.55 * smooth(0.935, 0.95, g) * (1 - smooth(0.97, 0.985, g));

      const tSec = now / 1000;
      U.uBrain.value = b >= 0 ? windowFade(0.3, 0.5, 0.92, 1, b) : 0;
      U.uBF.value = b >= 0 ? windowFade(0.5, 0.65, 0.9, 1, b) : 0;
      U.uFold.value = b >= 0 ? smooth(0, 0.42, b) : g >= 0.65 && g < 0.745 ? 1 - smooth(0.655, 0.745, g) : 0;
      if (BL && BO) {
        const op = b >= 0 ? smooth(0.18, 0.42, b) : g >= 0.65 && g < 0.745 ? 1 - smooth(0.655, 0.7, g) : 0;
        BL.visible = op > 0.01;
        BO.visible = op > 0.01;
        (BL.material as THREE.LineBasicMaterial).opacity = 0.52 * op * (0.85 + 0.15 * Math.sin(tSec * 1.6));
      }
      U.uWave.value = ((tSec * 0.16) % 1) * 1.5 - 0.25;
      U.uSync.value = Math.pow(Math.max(0, Math.sin(tSec * 0.8)), 30);

      camAt(g, b);
      camera.updateMatrixWorld();

      const W = window.innerWidth;
      const H = window.innerHeight;
      for (let i = 0; i < labels.length; i++) {
        const l = labels[i];
        const x = l.g ? g : p;
        const op =
          smooth(l.a, l.a + 0.02, x) *
          (1 - smooth(l.b - 0.02, l.b, x)) *
          (l.g ? 1 : 1 - smooth(0.55, 0.575, g));
        if (op < 0.01) {
          if (l.o !== 0) {
            l.el.style.opacity = '0';
            l.o = 0;
          }
          continue;
        }
        l.o = 1;
        V3v.copy(l.v).project(camera);
        if (V3v.z > 1) {
          l.el.style.opacity = '0';
          continue;
        }
        l.el.style.opacity = op.toFixed(3);
        l.el.style.transform = `translate(${(V3v.x * 0.5 + 0.5) * W}px,${(-V3v.y * 0.5 + 0.5) * H}px) translate(-50%,-50%)`;
      }
    };

    const updateUI = (G: number) => {
      const [g, b] = remapG(G);
      const p = Math.min(g / 0.55, 1);

      if (hasWebgl) {
        const [s, e, f, dk] = b >= 0 ? brainState(b) : stateAt(g);
        morph(s, e, f, dk);
        render3d(g, performance.now(), b);
      }

      const st = stageIndexOf(g, b);
      if (st !== lastActiveStage) {
        lastActiveStage = st;
        if (st >= 0) setActiveStageIdx(st);
      }

      let nearest = 0;
      let bestDist = 9;
      STAGE_ANCHORS.forEach((a, i) => {
        const d = Math.abs(a - G);
        if (d < bestDist) {
          bestDist = d;
          nearest = i;
        }
      });
      if (nearest !== lastNearest) {
        lastNearest = nearest;
        setNearestStageIdx(nearest);
      }

      const pBucket = Math.round(G * 400);
      if (pBucket !== lastProgressBucket) {
        lastProgressBucket = pBucket;
        setScrollProgress(G);
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${G.toFixed(4)})`;
      }

      // Stage 05 live counting metrics
      if (mtRef.current) {
        const mo = smooth(0.8, 0.83, p) * (1 - smooth(0.94, 0.96, p));
        mtRef.current.style.opacity = mo.toFixed(3);
        mtRef.current.style.pointerEvents = mo > 0.2 ? 'auto' : 'none';
      }
      const cVal = smooth(0.82, 0.9, p);
      if (m1Ref.current) m1Ref.current.textContent = fmt(1248 * cVal, 0);
      if (m2Ref.current) m2Ref.current.textContent = `$${fmt(86.4 * cVal, 2)}`;
      if (m3Ref.current) m3Ref.current.textContent = `${fmt(94 * cVal, 0)}/100`;
      if (m4Ref.current) m4Ref.current.textContent = fmt(8 * cVal, 0);

      // Phase 3 panels
      if (finRef.current) finRef.current.style.opacity = smooth(0.975, 0.99, g).toFixed(3);
      setPanelVis(mlpRef.current, windowFade(0.71, 0.72, 0.765, 0.775, g));
      setPanelVis(predRef.current, windowFade(0.82, 0.835, 0.86, 0.87, g));
      const ch = windowFade(0.872, 0.885, 0.93, 0.94, g);
      const ds = windowFade(0.93, 0.94, 0.972, 0.982, g);
      setPanelVis(chatRef.current, ch);
      setPanelVis(dashRef.current, ds);

      if (ds > 0 && dashRef.current) {
        for (let k = 1; k <= 6; k++) {
          dashRef.current.style.setProperty(`--e${k}`, smooth(0.932 + 0.0025 * k, 0.946 + 0.0025 * k, g).toFixed(3));
        }
      }

      if (ch > 0) {
        let count = 0;
        let typing = false;
        PRESET_CHAT.forEach((m) => {
          if (g >= m.t) count++;
          if (m.role === 'assistant' && g >= m.t - 0.01 && g < m.t) typing = true;
        });
        if (count !== lastChatCount) {
          lastChatCount = count;
          setChatVisibleCount(count);
        }
        if (typing !== lastChatTyping) {
          lastChatTyping = typing;
          setChatTyping(typing);
        }
      }
    };

    // Input handlers: wheel, touch, keyboard
    const nudge = (d: number) => {
      if (!introDoneRef.current || panelOpenRef.current) return;
      if (autoPlayRef.current) {
        autoPlayRef.current = false;
        setAutoPlay(false);
      }
      targetRef.current = clamp01(targetRef.current + d);
    };

    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement | null)?.closest('[data-scroll-lock]')) return;
      const k = e.deltaMode === 1 ? 16 : 1;
      nudge(e.deltaY * k * 0.00018);
    };

    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if ((e.target as HTMLElement | null)?.closest('[data-scroll-lock]')) return;
      const y = e.touches[0].clientY;
      nudge((touchY - y) * 0.00095);
      touchY = y;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPanelMode('none');
        return;
      }
      const target = e.target as HTMLElement | null;
      if (panelOpenRef.current || target?.closest('input, textarea')) return;
      const onInteractive = Boolean(target?.closest('a, button'));
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !onInteractive)) {
        e.preventDefault();
        nudge(0.032);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        nudge(-0.032);
      } else if (e.key === 'Home') {
        jumpTo(0);
      } else if (e.key === 'End') {
        jumpTo(1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    // Main animation loop (with software WebGL pacing)
    if (hasWebgl && renderer && scene && camera) {
      let lastNow = performance.now();
      let frameAccum = 0;
      let frameCount = 0;
      let slowStrikes = 0;
      const MIN_N = Math.round((N * 0.35) / 100) * 100;

      const dropQuality = () => {
        if (!renderer || !U || !DU || !geo) return;
        const pr = renderer.getPixelRatio();
        if (pr > 1.25) {
          const nextPr = Math.max(1, pr * 0.75);
          renderer.setPixelRatio(nextPr);
          U.uPx.value = nextPr;
          DU.uPx.value = nextPr;
          resizeFn?.();
        } else if (drawN > MIN_N) {
          drawN = Math.max(MIN_N, Math.round((drawN * 0.75) / 100) * 100);
          geo.setDrawRange(0, drawN);
          lastMorphKey = '';
          lastP = -1;
        }
      };

      const scheduleNext = (drawMs: number) => {
        if (dead) return;
        if (isSoftwareGl && drawMs > 24) {
          pacingTimer = window.setTimeout(() => {
            if (!dead) rafId = window.requestAnimationFrame(loop);
          }, 18);
        } else {
          rafId = window.requestAnimationFrame(loop);
        }
      };

      const loop = (now: number) => {
        if (dead || !renderer || !scene || !camera || !U) return;
        const t0 = performance.now();
        const dt = Math.min((now - lastNow) / 1000, 0.05);
        lastNow = now;

        if (introDoneRef.current && !isSoftwareGl && !document.hidden) {
          frameAccum += dt;
          if (++frameCount >= 55) {
            const avg = frameAccum / frameCount;
            frameAccum = 0;
            frameCount = 0;
            if (avg > 0.032) {
              if (++slowStrikes >= 2) {
                slowStrikes = 0;
                dropQuality();
              }
            } else {
              slowStrikes = 0;
            }
          }
        }

        U.uT.value = now / 1000;
        U.uA.value = Math.min((now - appStart) / 650, 1);

        if (introOn) {
          const t = now - introStart;
          let a = 0;
          let b = 13;
          let f = 0;
          let dk = 3;
          if (t < 1500) {
            a = 0;
            b = 13;
            f = smooth(0, 1, t / 1500);
            dk = 3;
            wk = f;
          } else if (t < 2500) {
            a = 13;
            b = 13;
            wk = 1;
          } else {
            a = 13;
            b = 1;
            f = smooth(0, 1, (t - 2500) / 1400);
            dk = 4;
            wk = 1 - f;
          }
          morph(a, b, f, dk);
          U.uWord.value = smooth(1000, 1500, t) * (1 - smooth(2400, 2900, t));
          const sh = t > 1100 && t < 2900;
          if (sh !== prevTextShow) {
            prevTextShow = sh;
            setIntroShowText(sh);
          }
          render3d(0, now);
          if (t >= 3900) {
            introOn = false;
            wk = 0;
            U.uWord.value = 0;
            finishIntroTimerRef.current = window.setTimeout(finishIntro, 240);
          }
        } else {
          if (autoPlayRef.current && !panelOpenRef.current) {
            targetRef.current = clamp01(targetRef.current + dt * 0.024);
            if (targetRef.current >= 0.999) {
              autoPlayRef.current = false;
              setAutoPlay(false);
            }
          }
          const delta = targetRef.current - curRef.current;
          curRef.current += delta * (1 - Math.exp(-dt * 4.8));
          if (Math.abs(curRef.current - targetRef.current) < 1e-4) curRef.current = targetRef.current;

          if (Math.abs(curRef.current - lastP) > 1e-5) {
            lastP = curRef.current;
            updateUI(curRef.current);
          } else {
            const [g, b] = remapG(curRef.current);
            render3d(g, now, b);
          }
        }

        renderer.render(scene, camera);
        scheduleNext(performance.now() - t0);
      };

      rafId = window.requestAnimationFrame(loop);
    } else {
      finishIntro();
      updateUI(0);
      fallbackTimer = window.setInterval(() => {
        if (autoPlayRef.current && !panelOpenRef.current) {
          targetRef.current = clamp01(targetRef.current + 0.008);
          if (targetRef.current >= 0.999) {
            autoPlayRef.current = false;
            setAutoPlay(false);
          }
        }
        if (Math.abs(curRef.current - targetRef.current) > 1e-4) {
          curRef.current += (targetRef.current - curRef.current) * 0.2;
          updateUI(curRef.current);
        }
      }, 60);
    }

    return () => {
      dead = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(pacingTimer);
      window.clearInterval(fallbackTimer);
      if (finishIntroTimerRef.current !== null) {
        window.clearTimeout(finishIntroTimerRef.current);
        finishIntroTimerRef.current = null;
      }
      if (resizeFn) window.removeEventListener('resize', resizeFn);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);

      if (hasWebgl) {
        [BL, BO, pts, dust, grid, dig].forEach((obj) => {
          if (!obj) return;
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        });
        digitTex?.dispose();
        renderer?.dispose();
        renderer?.forceContextLoss?.();
      }
      createdCanvas.remove();
      labelLayer.replaceChildren();
    };
  }, []);

  const currentStage = STAGES[activeStageIdx] ?? STAGES[0];
  const hideCopy = currentStage.hide === true;
  const isFirst = activeStageIdx === 0;
  const isLast = activeStageIdx === LAST_STAGE;

  const nextAnchor = STAGE_ANCHORS.find((a) => a > scrollProgress + 0.012);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-void-bg text-on-surface font-body select-none">
      {/* Stitch atmospheric grid + radial cyan/blue/violet aura */}
      <div className="fixed inset-0 pointer-events-none z-0 dm-landing-atm" />

      {/* Isolated Three.js WebGL canvas host */}
      <div ref={canvasHostRef} className="fixed inset-0 z-[1] pointer-events-none" />

      {/* Fallback atmospheric orb when WebGL is unavailable */}
      {!webglReady && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[1] pointer-events-none flex items-center justify-center"
        >
          <div className="w-72 h-72 rounded-full bg-electric-cyan/15 blur-3xl animate-pulse" />
        </div>
      )}

      {/* Subtle vignette framing */}
      <div className="fixed inset-0 pointer-events-none z-[2] dm-landing-vig" />

      {/* Projected 3D labels */}
      <div ref={labelLayerRef} aria-hidden="true" className="fixed inset-0 z-[4] pointer-events-none overflow-hidden" />

      {/* Intro caption overlay (particles morph into DATAMIND wordmark behind it) */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-30 grid place-content-center text-center pointer-events-none transition-opacity duration-700 ${
          introDone ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          className={`mt-24 font-mono text-[11px] uppercase tracking-[0.32em] text-ice-blue transition-opacity duration-700 ${
            introShowText ? 'opacity-90' : 'opacity-0'
          }`}
        >
          Your personal AI data scientist.
        </div>
      </div>

      {/* Skip Intro Button */}
      {!introDone && (
        <button
          type="button"
          onClick={() => skipTriggerRef.current()}
          className="fixed right-7 bottom-7 z-31 rounded-lg border border-outline bg-surface-base/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ice-blue hover:border-electric-cyan hover:text-on-surface transition-colors"
        >
          Skip intro
        </button>
      )}

      {/* Interactive Landing HUD */}
      <div
        className={`transition-opacity duration-700 ${
          introDone ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Top Navigation */}
        <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between px-5 sm:px-8 pt-5 pb-3">
          <button
            type="button"
            onClick={() => jumpTo(0)}
            aria-label="DataMind AI Copilot, back to start"
            className="flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan rounded-lg"
          >
            <span className="w-9 h-9 rounded-lg bg-electric-cyan/10 border border-electric-cyan/45 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(0,217,255,0.45)] group-hover:border-electric-cyan transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00D9FF" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="2.6" />
                <circle cx="12" cy="4.2" r="1.8" />
                <circle cx="5.2" cy="16" r="1.8" />
                <circle cx="18.8" cy="16" r="1.8" />
                <path d="M12 6v3.4M6.6 15l3.2-1.8M17.4 15l-3.2-1.8" />
              </svg>
            </span>
            <span className="flex flex-col text-left">
              <span className="font-display font-bold text-[15px] leading-none tracking-[0.14em] text-on-surface">
                DATAMIND
              </span>
              <span className="font-mono text-[10px] leading-none tracking-[0.16em] text-electric-cyan mt-1">
                AI COPILOT
              </span>
            </span>
          </button>

          <nav aria-label="Main" className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => jumpTo(0.11)}
              className="hidden md:inline-flex px-3 py-2 text-[13px] font-medium text-on-surface-muted hover:text-on-surface transition-colors"
            >
              Platform
            </button>
            <button
              type="button"
              onClick={() => setPanelMode('stages')}
              className="px-2.5 sm:px-3 py-2 text-[13px] font-medium text-on-surface-muted hover:text-on-surface transition-colors"
            >
              Stages
            </button>
            <button
              type="button"
              onClick={() => setPanelMode('about')}
              className="hidden md:inline-flex px-3 py-2 text-[13px] font-medium text-on-surface-muted hover:text-on-surface transition-colors"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => openAuth('signin')}
              className="px-3 py-2 text-[13px] font-medium text-on-surface-muted hover:text-electric-cyan transition-colors"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => openAuth('signup')}
              className="whitespace-nowrap rounded-lg bg-electric-cyan px-4 py-2.5 text-[13px] font-semibold text-on-electric-cyan hover:bg-ice-blue hover:shadow-[0_10px_28px_-6px_rgba(0,217,255,0.58)] transition-all"
            >
              Get Started
            </button>
          </nav>
        </header>

        {/* Stage 05 Analysis Metric Strip */}
        <div
          ref={mtRef}
          className="fixed left-5 sm:left-8 top-[76px] sm:top-[84px] z-[5] grid grid-cols-2 sm:grid-cols-4 gap-x-7 gap-y-2.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-on-surface-muted opacity-0 transition-opacity duration-300 pointer-events-none"
        >
          <div>
            Total records
            <b ref={m1Ref} className="block text-[18px] sm:text-[22px] font-semibold text-on-surface tabular-nums tracking-[-0.02em]">
              0
            </b>
          </div>
          <div>
            Avg purchase
            <b ref={m2Ref} className="block text-[18px] sm:text-[22px] font-semibold text-on-surface tabular-nums tracking-[-0.02em]">
              $0.00
            </b>
          </div>
          <div>
            Data quality
            <b ref={m3Ref} className="block text-[18px] sm:text-[22px] font-semibold text-on-surface tabular-nums tracking-[-0.02em]">
              0/100
            </b>
          </div>
          <div>
            Categories
            <b ref={m4Ref} className="block text-[18px] sm:text-[22px] font-semibold text-on-surface tabular-nums tracking-[-0.02em]">
              0
            </b>
          </div>
          <small className="col-span-full text-[10px] text-electric-cyan">
            Illustrative sample values
          </small>
        </div>

        {/* Bottom Editorial Copy */}
        <div
          aria-live="polite"
          className={`fixed left-5 right-5 sm:left-8 sm:right-8 bottom-[78px] z-[5] grid grid-cols-1 md:grid-cols-[1.25fr_0.75fr] gap-4 md:gap-12 items-end transition-all duration-300 ${
            hideCopy ? 'opacity-0 translate-y-3 pointer-events-none' : 'opacity-100 translate-y-0'
          }`}
        >
          <div>
            <div className="font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-electric-cyan mb-2.5">
              {currentStage.k}
            </div>
            <h1 className="m-0 font-display font-bold text-[clamp(28px,5.2vw,72px)] leading-[1] tracking-[-0.03em] text-on-surface whitespace-pre-line">
              {currentStage.t}
            </h1>
          </div>

          <div className="pb-0.5">
            <p className="m-0 font-body text-[13.5px] sm:text-[14.5px] leading-relaxed text-on-surface-muted max-w-[34em]">
              {currentStage.d}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              {isFirst ? (
                <>
                  <button
                    type="button"
                    onClick={() => jumpTo(0.11)}
                    className="inline-flex items-center px-5 py-3 rounded-lg bg-electric-cyan border border-electric-cyan text-on-electric-cyan text-[13.5px] font-semibold hover:bg-ice-blue hover:border-ice-blue hover:shadow-[0_10px_30px_-6px_rgba(0,217,255,0.58)] transition-all"
                  >
                    Explore DataMind
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelMode('stages')}
                    className="inline-flex items-center px-5 py-3 rounded-lg border border-outline bg-surface-elevated/85 text-on-surface text-[13.5px] font-semibold hover:border-outline-luminous transition-colors"
                  >
                    Discover the platform
                  </button>
                </>
              ) : isLast ? (
                <>
                  <button
                    type="button"
                    onClick={() => openAuth('signup')}
                    className="inline-flex items-center px-5 py-3 rounded-lg bg-electric-cyan border border-electric-cyan text-on-electric-cyan text-[13.5px] font-semibold hover:bg-ice-blue hover:border-ice-blue hover:shadow-[0_10px_30px_-6px_rgba(0,217,255,0.58)] transition-all"
                  >
                    Get Started
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth('signin')}
                    className="inline-flex items-center px-5 py-3 rounded-lg border border-outline bg-surface-elevated/85 text-on-surface text-[13.5px] font-semibold hover:border-outline-luminous transition-colors"
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openAuth(
                        'signin',
                        'Enter your work email below to request a password reset link.',
                      )
                    }
                    className="text-[12.5px] text-on-surface-muted hover:text-electric-cyan ml-1 transition-colors"
                  >
                    Forgot password?
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => jumpTo(STAGE_ANCHORS[Math.min(LAST_STAGE, activeStageIdx + 1)])}
                    className="inline-flex items-center px-5 py-3 rounded-lg bg-electric-cyan border border-electric-cyan text-on-electric-cyan text-[13.5px] font-semibold hover:bg-ice-blue hover:border-ice-blue hover:shadow-[0_10px_30px_-6px_rgba(0,217,255,0.58)] transition-all"
                  >
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelMode('stages')}
                    className="inline-flex items-center px-5 py-3 rounded-lg border border-outline bg-surface-elevated/85 text-on-surface text-[13.5px] font-semibold hover:border-outline-luminous transition-colors"
                  >
                    All stages
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Stage Rail */}
        <div
          role="group"
          aria-label="Journey stages"
          className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-[6] flex flex-col items-end"
        >
          {STAGES.map((s, i) => {
            const on = i === nearestStageIdx;
            return (
              <button
                key={`${s.k}-${i}`}
                type="button"
                aria-label={s.k}
                aria-current={on ? 'true' : undefined}
                title={s.k}
                onClick={() => jumpTo(STAGE_ANCHORS[i])}
                className="py-1.5 pl-3 cursor-pointer group"
              >
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    on
                      ? 'w-9 bg-electric-cyan shadow-[0_0_10px_#00D9FF]'
                      : 'w-3.5 bg-on-surface-subtle/70 group-hover:w-6 group-hover:bg-ice-blue'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Bottom Interactive Controls Bar */}
        <div className="fixed left-5 right-5 sm:left-8 sm:right-8 bottom-4 z-[8] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={toggleAutoPlay}
            className="inline-flex items-center gap-2 rounded-lg border border-outline bg-surface-base/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ice-blue hover:border-electric-cyan transition-colors"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5 text-electric-cyan" /> : <Play className="w-3.5 h-3.5 text-electric-cyan" />}
            <span>{autoPlay ? 'Pause tour' : 'Auto-play'}</span>
          </button>

          <button
            type="button"
            onClick={() => jumpTo(nextAnchor ?? 0)}
            className="hidden sm:inline-flex flex-col items-center gap-0.5 text-on-surface-muted hover:text-electric-cyan transition-colors"
          >
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em]">
              {scrollProgress > 0.99 ? 'Back to top' : 'Scroll to travel'}
            </span>
            <ChevronDown className="w-4 h-4 dm-bob" />
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[10.5px] text-on-surface-muted tabular-nums">
              {String(nearestStageIdx + 1).padStart(2, '0')} / {String(STAGES.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => navigate('overview')}
              className="rounded-lg border border-outline bg-surface-base/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-on-surface-muted hover:border-outline-luminous hover:text-electric-cyan transition-colors whitespace-nowrap"
            >
              Open Workspace
            </button>
          </div>
        </div>

        {/* Bottom Progress Rail */}
        <div className="fixed bottom-0 left-0 right-0 h-[2px] bg-outline/50 z-[9] pointer-events-none">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-neural-blue via-electric-cyan to-ice-blue"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Stage 08: ML Model Summary Card */}
      <aside
        ref={mlpRef}
        aria-label="Illustrative model summary"
        className="dm-webgl-panel fixed z-[7] rounded-xl p-5 right-5 sm:right-8 top-[74px] sm:top-[92px] w-[260px] invisible opacity-0"
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-electric-cyan mb-3">
          Model evaluation
        </div>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-y-1.5 gap-x-4 font-mono text-[12px] text-on-surface-muted">
          <dt>Model</dt>
          <dd className="m-0 text-right text-on-surface">Random Forest</dd>
          <dt>R² score</dt>
          <dd className="m-0 text-right text-electric-cyan tabular-nums">0.82</dd>
          <dt>MAE</dt>
          <dd className="m-0 text-right text-on-surface tabular-nums">₹4,350</dd>
          <dt>Status</dt>
          <dd className="m-0 text-right text-ice-blue">Sample data</dd>
        </dl>
      </aside>

      {/* Stage 09: Prediction Panel */}
      <aside
        ref={predRef}
        aria-label="Illustrative prediction"
        className="dm-webgl-panel fixed z-[7] rounded-xl p-5 right-5 sm:right-8 top-[74px] sm:top-[20%] w-[264px] invisible opacity-0"
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-electric-cyan mb-3">
          Illustrative prediction
        </div>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-y-1.5 gap-x-4 font-mono text-[12px] text-on-surface-muted">
          <dt>RAM</dt>
          <dd className="m-0 text-right text-on-surface">8 GB</dd>
          <dt>Storage</dt>
          <dd className="m-0 text-right text-on-surface">128 GB</dd>
          <dt>Battery</dt>
          <dd className="m-0 text-right text-on-surface">5000 mAh</dd>
          <dt>Brand</dt>
          <dd className="m-0 text-right text-on-surface">Example Brand</dd>
        </dl>
        <div className="font-mono text-[34px] font-semibold tracking-[-0.03em] text-on-surface tabular-nums mt-3.5 leading-tight">
          ₹28,325
        </div>
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-on-surface-muted">
          Predicted price
        </div>
        <div className="relative h-1.5 rounded-full bg-surface-highest my-3.5">
          <span className="absolute inset-0 rounded-full bg-gradient-to-r from-electric-cyan/20 via-electric-cyan/70 to-electric-cyan/20" />
          <span className="absolute left-[54%] -top-1 w-[2px] h-3.5 bg-on-surface shadow-[0_0_10px_#00D9FF]" />
        </div>
        <div className="font-mono text-[10px] text-on-surface-subtle leading-relaxed">
          Illustrative range ₹24,000 – ₹32,000 · demonstration only
        </div>
      </aside>

      {/* Stage 10: Interactive Demo Chat */}
      <aside
        ref={chatRef}
        data-scroll-lock
        aria-label="Interactive demo chat"
        className="dm-webgl-panel fixed z-[7] rounded-2xl right-4 left-4 sm:left-auto sm:right-8 top-[74px] sm:top-[92px] sm:w-[min(430px,42vw)] h-[min(460px,calc(100vh-310px))] min-h-[290px] flex flex-col overflow-hidden invisible opacity-0"
      >
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-outline font-display font-semibold text-[13px] text-on-surface">
          <span className="w-2 h-2 rounded-full bg-electric-cyan shadow-[0_0_10px_#00D9FF] dm-pulse-dot" />
          <span>DataMind AI</span>
          <small className="ml-auto font-mono text-[9.5px] leading-snug tracking-[0.08em] uppercase text-on-surface-subtle text-right max-w-[170px]">
            Interactive demo · preset replies
          </small>
        </div>

        <div ref={chatBodyRef} aria-live="polite" className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-2.5 select-text">
          {PRESET_CHAT.slice(0, chatVisibleCount).map((m, idx) => (
            <div
              key={idx}
              className={`dm-msg-in max-w-[88%] px-3.5 py-2.5 rounded-xl text-[13px] leading-relaxed ${
                m.role === 'user'
                  ? 'self-end bg-electric-cyan/15 border border-electric-cyan/35 text-on-surface'
                  : 'self-start bg-surface-elevated/90 border border-outline text-on-surface-muted'
              }`}
            >
              {m.text}
            </div>
          ))}
          {userMessages.map((m) => (
            <div
              key={m.id}
              className={`dm-msg-in max-w-[88%] px-3.5 py-2.5 rounded-xl text-[13px] leading-relaxed ${
                m.role === 'user'
                  ? 'self-end bg-electric-cyan/15 border border-electric-cyan/35 text-on-surface'
                  : 'self-start bg-surface-elevated/90 border border-outline text-on-surface-muted'
              }`}
            >
              {m.text}
            </div>
          ))}
          {(chatTyping || userTyping) && (
            <div className="self-start flex items-center gap-1.5 px-3 py-2">
              <span className="w-1.5 h-1.5 rounded-full bg-electric-cyan dm-pulse-dot" />
              <span className="w-1.5 h-1.5 rounded-full bg-electric-cyan dm-pulse-dot [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-electric-cyan dm-pulse-dot [animation-delay:0.4s]" />
            </div>
          )}
        </div>

        <form onSubmit={handleChatSubmit} autoComplete="off" className="flex gap-2 p-3 border-t border-outline bg-space-bg/70">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            maxLength={120}
            placeholder="Ask about the sample data"
            aria-label="Message"
            className="flex-1 min-w-0 rounded-lg bg-space-bg border border-outline px-3 py-2 text-[13px] text-on-surface placeholder-on-surface-subtle focus:outline-none focus:border-electric-cyan focus:ring-1 focus:ring-electric-cyan"
          />
          <button
            type="submit"
            className="rounded-lg bg-electric-cyan px-4 py-2 text-[13px] font-semibold text-on-electric-cyan hover:bg-ice-blue transition-colors"
          >
            Send
          </button>
        </form>
      </aside>

      {/* Stage 11: Product Dashboard Preview */}
      <aside
        ref={dashRef}
        aria-label="DataMind dashboard preview"
        className="dm-webgl-panel fixed z-[7] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(1000px,92vw)] max-h-[76vh] rounded-2xl overflow-hidden invisible opacity-0"
      >
        <div className="flex items-center gap-4 px-5 py-3 border-b border-outline bg-space-bg/80 font-mono text-[11px] text-on-surface-muted tracking-[0.06em]">
          <b className="font-display font-bold text-[13px] tracking-[0.26em] text-on-surface">
            DATAMIND
          </b>
          <span className="hidden sm:inline">Workspace · sample dataset</span>
          <em className="ml-auto not-italic uppercase text-electric-cyan">
            Illustrative sample values
          </em>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4">
          <section className="col-span-full grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-outline bg-surface-base p-3.5 tabular-nums">
            <div>
              <b className="block font-mono text-[20px] font-semibold text-on-surface">1,248</b>
              <small className="font-mono text-[10px] uppercase tracking-[0.08em] text-on-surface-muted">Rows</small>
            </div>
            <div>
              <b className="block font-mono text-[20px] font-semibold text-on-surface">7</b>
              <small className="font-mono text-[10px] uppercase tracking-[0.08em] text-on-surface-muted">Columns</small>
            </div>
            <div>
              <b className="block font-mono text-[20px] font-semibold text-success">94 / 100</b>
              <small className="font-mono text-[10px] uppercase tracking-[0.08em] text-on-surface-muted">Data quality</small>
            </div>
            <div>
              <b className="block font-mono text-[20px] font-semibold text-warning">3.2%</b>
              <small className="font-mono text-[10px] uppercase tracking-[0.08em] text-on-surface-muted">Missing values</small>
            </div>
          </section>

          <section className="hidden md:block rounded-xl border border-outline bg-surface-base p-3.5">
            <h4 className="m-0 mb-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-on-surface-muted">
              Descriptive statistics
            </h4>
            <table className="w-full border-collapse text-[11.5px] font-mono tabular-nums">
              <thead>
                <tr className="text-on-surface-subtle text-[10px]">
                  <th className="text-left font-normal py-1" />
                  <th className="text-right font-normal py-1">Mean</th>
                  <th className="text-right font-normal py-1">Median</th>
                  <th className="text-right font-normal py-1">Std</th>
                </tr>
              </thead>
              <tbody className="text-on-surface">
                <tr>
                  <td className="text-left py-1 text-on-surface-muted">Age</td>
                  <td className="text-right py-1">34.6</td>
                  <td className="text-right py-1">33</td>
                  <td className="text-right py-1">9.8</td>
                </tr>
                <tr>
                  <td className="text-left py-1 text-on-surface-muted">Income</td>
                  <td className="text-right py-1">₹52.4k</td>
                  <td className="text-right py-1">₹48.9k</td>
                  <td className="text-right py-1">₹18.3k</td>
                </tr>
                <tr>
                  <td className="text-left py-1 text-on-surface-muted">Purchase</td>
                  <td className="text-right py-1">₹4,860</td>
                  <td className="text-right py-1">₹4,200</td>
                  <td className="text-right py-1">₹2,150</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="rounded-xl border border-outline bg-surface-base p-3.5">
            <h4 className="m-0 mb-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-on-surface-muted">
              Spend by category
            </h4>
            <svg viewBox="0 0 200 80" width="100%" role="img" aria-label="Illustrative spend by category">
              {H8.map((h, k) => (
                <rect key={k} x={6 + k * 24} y={76 - h * 22} width="16" height={h * 22} rx="2" fill="#00D9FF" opacity="0.88" />
              ))}
              <line x1="0" x2="200" y1="76.5" y2="76.5" stroke="#758198" strokeOpacity="0.3" />
            </svg>
          </section>

          <section className="rounded-xl border border-outline bg-surface-base p-3.5">
            <h4 className="m-0 mb-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-on-surface-muted">
              Monthly trend
            </h4>
            <svg viewBox="0 0 200 80" width="100%" role="img" aria-label="Illustrative monthly trend">
              <polyline
                fill="none"
                stroke="#73E7FF"
                strokeWidth="2"
                points={SER.map((v, k) => `${6 + k * 17.2},${76 - v * 28}`).join(' ')}
              />
              <line x1="0" x2="200" y1="76.5" y2="76.5" stroke="#758198" strokeOpacity="0.3" />
            </svg>
          </section>

          <section className="hidden md:block rounded-xl border border-outline bg-surface-base p-3.5">
            <h4 className="m-0 mb-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-on-surface-muted">
              Model summary
            </h4>
            <div className="flex justify-between text-[11.5px] text-on-surface font-mono mb-1.5">
              <span>R² score</span>
              <span className="text-electric-cyan">0.82</span>
            </div>
            <svg viewBox="0 0 200 54" width="100%" role="img" aria-label="Illustrative predicted versus actual">
              {Array.from({ length: 26 }, (_, k) => {
                const a = (k / 26) * 70;
                const er = Math.sin(k * 7.3) * 7;
                return (
                  <circle
                    key={k}
                    cx={8 + a * 2.6}
                    cy={46 - a * 0.56 + er}
                    r="2.2"
                    fill={Math.abs(er) > 6 ? '#EE9800' : '#00D9FF'}
                  />
                );
              })}
            </svg>
          </section>

          <section className="col-span-2 rounded-xl border border-outline bg-surface-base p-3.5">
            <h4 className="m-0 mb-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-on-surface-muted">
              AI assistant
            </h4>
            <p className="m-0 mb-1.5 text-[12px] text-on-surface-muted">
              Which factors relate most to purchase amount?
            </p>
            <p className="m-0 text-[12.5px] text-ice-blue">
              In this illustrative dataset, income and purchase frequency show the strongest positive relationships.
            </p>
          </section>
        </div>
      </aside>

      {/* Final Centered Wordmark Overlay */}
      <div
        ref={finRef}
        aria-hidden="true"
        className="fixed left-1/2 top-[38%] sm:top-[40%] -translate-x-1/2 -translate-y-1/2 z-[6] text-center pointer-events-none opacity-0 w-full"
      >
        <div className="font-display font-bold text-[clamp(30px,6.4vw,76px)] tracking-[0.38em] mr-[-0.38em] text-on-surface">
          DATAMIND
        </div>
        <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.3em] text-ice-blue">
          Your personal AI data scientist.
        </div>
      </div>

      {/* Modal Dialog: Stages Index / About */}
      {panelMode !== 'none' && (
        <div
          data-scroll-lock
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPanelMode('none');
          }}
          className="fixed inset-0 z-40 bg-void-bg/85 grid place-items-center p-5"
        >
          <div className="dm-webgl-panel relative w-full max-w-[560px] max-h-[82vh] overflow-y-auto rounded-2xl p-7">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setPanelMode('none')}
              className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-lg border border-outline px-2.5 py-1.5 text-xs font-mono text-on-surface-muted hover:border-electric-cyan hover:text-on-surface transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close</span>
            </button>

            {panelMode === 'stages' ? (
              <>
                <h2 className="m-0 font-display text-[26px] font-bold tracking-[-0.02em] text-on-surface">
                  Journey stages
                </h2>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-on-surface-muted">
                  Jump to any chapter in the 3D experience
                </p>
                <ol className="list-none p-0 m-0 mt-5">
                  {STAGES.map((s, i) => (
                    <li key={`${s.k}-${i}`} className="border-b border-outline/80 last:border-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPanelMode('none');
                          jumpTo(STAGE_ANCHORS[i]);
                        }}
                        className="w-full flex items-center gap-4 py-3 text-left text-[14px] text-on-surface hover:text-electric-cyan transition-colors"
                      >
                        <span className="font-mono text-[11px] text-electric-cyan shrink-0">
                          {String(i).padStart(2, '0')}
                        </span>
                        <span>{(s.t || 'The DataMind product').replace('\n', ' ')}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <>
                <h2 className="m-0 font-display text-[26px] font-bold tracking-[-0.02em] text-on-surface">
                  About DataMind
                </h2>
                <p className="mt-3 text-[14.5px] leading-relaxed text-on-surface-muted">
                  DataMind is an AI data science platform. Upload CSV or Excel files, clean the
                  data, explore and visualize it, train machine learning models and ask questions
                  through an AI copilot.
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-ice-blue">
                  The scenes on this landing page use illustrative demonstration data. Click Get
                  Started or Login to enter the full DataMind workspace.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPanelMode('none');
                      openAuth('signup');
                    }}
                    className="rounded-lg bg-electric-cyan px-4 py-2.5 text-[13px] font-semibold text-on-electric-cyan hover:bg-ice-blue transition-colors"
                  >
                    Get Started
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPanelMode('none');
                      openAuth('signin');
                    }}
                    className="rounded-lg border border-outline bg-surface-elevated px-4 py-2.5 text-[13px] font-semibold text-on-surface hover:border-outline-luminous transition-colors"
                  >
                    Login
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
