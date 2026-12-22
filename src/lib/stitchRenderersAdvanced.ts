import {
  createSeededRand,
  safeArc,
  safeEllipse,
  type StitchRenderer,
} from './stitchRenderersCore';

// 9. Analysis Goal & Insights: Anatomical 3D Human Brain Neural Network
export function createBrainNetworkRenderer(): StitchRenderer {
  const rand = createSeededRand(4219);
  const brainNodes: {
    x: number;
    y: number;
    z: number;
    region: 'cortex' | 'cerebellum' | 'stem';
    seed: number;
    hue: 'violet' | 'ice' | 'cyan';
    hub: boolean;
  }[] = [];

  for (let i = 0; i < 158; i++) {
    const u = rand();
    let x = -1.06 + u * 2.12;
    const nx = Math.max(-0.98, Math.min(0.98, x / 1.08));
    const dome = Math.sqrt(Math.max(0.02, 1 - nx * nx));
    const yTop = -0.82 * dome * (0.88 + 0.14 * Math.sin(u * Math.PI));
    const temporalBulge = Math.exp(-Math.pow((x + 0.05) / 0.42, 2)) * 0.48;
    const frontalBase = x < -0.25 ? 0.18 * (1 - (-x - 0.25) / 0.85) : 0.18;
    const occipitalLift = x > 0.4 ? (x - 0.4) * 0.28 : 0;
    const yBot = Math.max(yTop + 0.18, frontalBase + temporalBulge - occipitalLift);
    const v = rand();
    let y = yTop + v * (yBot - yTop);
    const yNorm = Math.max(-0.95, Math.min(0.95, (y - (yTop + yBot) * 0.5) / Math.max(0.15, (yBot - yTop) * 0.5)));
    const maxZ = 0.72 * dome * Math.sqrt(Math.max(0.05, 1 - yNorm * yNorm * 0.78));
    const hemi = i % 2 === 0 ? 1 : -1;
    const depthShell = 0.38 + 0.62 * Math.pow(rand(), 0.45);
    const z = hemi * Math.max(0.04, maxZ * depthShell);
    const fold = Math.sin(x * 7.5 + y * 5.2) * 0.035;
    x += fold * 0.6;
    y += fold;
    brainNodes.push({
      x,
      y,
      z,
      region: 'cortex',
      seed: rand() * 6.283,
      hue: i % 6 === 0 ? 'violet' : i % 3 === 0 ? 'ice' : 'cyan',
      hub: i % 11 === 0,
    });
  }

  for (let c = 0; c < 30; c++) {
    const ca = rand() * Math.PI * 2;
    const cb = (rand() - 0.5) * Math.PI;
    const cr = 0.45 + 0.55 * Math.pow(rand(), 0.5);
    brainNodes.push({
      x: 0.56 + Math.cos(ca) * Math.cos(cb) * 0.32 * cr,
      y: 0.38 + Math.sin(cb) * 0.22 * cr,
      z: Math.sin(ca) * Math.cos(cb) * 0.42 * cr,
      region: 'cerebellum',
      seed: rand() * 6.283,
      hue: c % 3 === 0 ? 'violet' : 'cyan',
      hub: c % 9 === 0,
    });
  }

  for (let b = 0; b < 14; b++) {
    const bt = b / 13;
    brainNodes.push({
      x: 0.14 + bt * 0.12 + (rand() - 0.5) * 0.08,
      y: 0.34 + bt * 0.48,
      z: (rand() - 0.5) * 0.16 * (1 - bt * 0.4),
      region: 'stem',
      seed: rand() * 6.283,
      hue: b % 2 === 0 ? 'ice' : 'cyan',
      hub: b === 0 || b === 6,
    });
  }

  const brainEdges: {
    a: number;
    b: number;
    longRange: boolean;
    pulseSpeed: number;
    pulsePhase: number;
    hasSignal: boolean;
  }[] = [];
  const edgeSet = new Set<string>();

  for (let i = 0; i < brainNodes.length; i++) {
    const na = brainNodes[i];
    const neighbors: { idx: number; d2: number }[] = [];
    for (let j = 0; j < brainNodes.length; j++) {
      if (i === j) continue;
      const nb = brainNodes[j];
      const d2 = (na.x - nb.x) ** 2 + (na.y - nb.y) ** 2 + (na.z - nb.z) ** 2;
      if (d2 < 0.14) neighbors.push({ idx: j, d2 });
    }
    neighbors.sort((p, q) => p.d2 - q.d2);
    for (let k = 0; k < Math.min(3, neighbors.length); k++) {
      const jIdx = neighbors[k].idx;
      const key = i < jIdx ? `${i}:${jIdx}` : `${jIdx}:${i}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        brainEdges.push({
          a: i,
          b: jIdx,
          longRange: false,
          pulseSpeed: 0.35 + rand() * 0.45,
          pulsePhase: rand(),
          hasSignal: brainEdges.length % 4 === 0,
        });
      }
    }
  }

  for (let lr = 0; lr < 20; lr++) {
    const aIdx = Math.floor(rand() * 158);
    const bIdx = Math.floor(rand() * brainNodes.length);
    if (aIdx === bIdx) continue;
    const lrKey = aIdx < bIdx ? `${aIdx}:${bIdx}` : `${bIdx}:${aIdx}`;
    if (!edgeSet.has(lrKey)) {
      edgeSet.add(lrKey);
      brainEdges.push({
        a: aIdx,
        b: bIdx,
        longRange: true,
        pulseSpeed: 0.45 + rand() * 0.55,
        pulsePhase: rand(),
        hasSignal: true,
      });
    }
  }

  const streamSpecs = [
    { count: 42, rx: 1.48, rz: 1.28, tiltX: 0.34, tiltZ: -0.14, speed: 0.36 },
    { count: 34, rx: 1.72, rz: 1.42, tiltX: -0.28, tiltZ: 0.18, speed: -0.26 },
    { count: 24, rx: 1.26, rz: 1.12, tiltX: 0.16, tiltZ: 0.26, speed: 0.48 },
  ];
  const orbitalStreams: {
    ang0: number;
    rx: number;
    rz: number;
    tiltX: number;
    tiltZ: number;
    speed: number;
    size: number;
    hue: 'violet' | 'ice' | 'cyan';
    glow: boolean;
  }[] = [];

  for (const spSpec of streamSpecs) {
    for (let pIdx = 0; pIdx < spSpec.count; pIdx++) {
      orbitalStreams.push({
        ang0: (pIdx / spSpec.count) * Math.PI * 2 + rand() * 0.12,
        rx: spSpec.rx + (rand() - 0.5) * 0.08,
        rz: spSpec.rz + (rand() - 0.5) * 0.08,
        tiltX: spSpec.tiltX,
        tiltZ: spSpec.tiltZ,
        speed: spSpec.speed,
        size: pIdx % 5 === 0 ? 2.1 : pIdx % 2 === 0 ? 1.35 : 0.9,
        hue: pIdx % 4 === 0 ? 'violet' : pIdx % 3 === 0 ? 'ice' : 'cyan',
        glow: pIdx % 5 === 0,
      });
    }
  }

  const scatteredParticles = Array.from({ length: 72 }, (_, sc) => ({
    x: rand(),
    y: rand(),
    vx: (rand() - 0.5) * 0.022,
    vy: (rand() - 0.5) * 0.032,
    r: 0.85 + (sc % 4) * 0.45,
    phase: rand() * 6.283,
    hue: (sc % 5 === 0 ? 'violet' : sc % 2 === 0 ? 'cyan' : 'ice') as 'violet' | 'cyan' | 'ice',
    bright: sc % 7 === 0,
  }));

  let smoothTiltX = 0;
  let smoothTiltY = 0;

  return {
    draw(ctx, { width, height, t, dt, pointer }) {
      const targetTiltY = pointer.active ? (pointer.normX - 0.5) * 0.45 : 0;
      const targetTiltX = pointer.active ? (pointer.normY - 0.5) * 0.3 : 0;
      const lerp = Math.min(1, dt * 5);
      smoothTiltY += (targetTiltY - smoothTiltY) * lerp;
      smoothTiltX += (targetTiltX - smoothTiltX) * lerp;

      for (let sc = 0; sc < scatteredParticles.length; sc++) {
        const sp = scatteredParticles[sc];
        sp.x = (sp.x + sp.vx * dt + 1) % 1;
        sp.y = (sp.y + sp.vy * dt + 1) % 1;
        const twinkle = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * 2.1 + sp.phase));
        const sx0 = sp.x * width;
        const sy0 = sp.y * height;
        if (sp.bright) {
          const sg = ctx.createRadialGradient(sx0, sy0, 0, sx0, sy0, sp.r * 4.5);
          sg.addColorStop(
            0,
            sp.hue === 'violet'
              ? `rgba(135, 107, 255, ${(0.45 * twinkle).toFixed(3)})`
              : `rgba(0, 217, 255, ${(0.48 * twinkle).toFixed(3)})`
          );
          sg.addColorStop(1, 'rgba(0, 217, 255, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          safeArc(ctx, sx0, sy0, sp.r * 4.5);
          ctx.fill();
        }
        ctx.fillStyle =
          sp.hue === 'violet'
            ? `rgba(135, 107, 255, ${(0.45 * twinkle).toFixed(3)})`
            : sp.hue === 'cyan'
              ? `rgba(0, 217, 255, ${(0.5 * twinkle).toFixed(3)})`
              : `rgba(191, 234, 255, ${(0.46 * twinkle).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, sx0, sy0, sp.r);
        ctx.fill();
      }

      const cx = width > 768 ? width * 0.82 : width * 0.84;
      const cy = height * 0.46;
      const scale = Math.max(28, Math.min(height * 0.44, width * 0.14, 92));
      const rotY = -0.24 + Math.sin(t * 0.35) * 0.22 + smoothTiltY;
      const rotX = 0.08 + Math.cos(t * 0.28) * 0.05 + smoothTiltX;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const aura = ctx.createRadialGradient(cx, cy, scale * 0.1, cx, cy, scale * 1.45);
      aura.addColorStop(0, 'rgba(0, 217, 255, 0.16)');
      aura.addColorStop(0.5, 'rgba(135, 107, 255, 0.07)');
      aura.addColorStop(1, 'rgba(0, 217, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      safeArc(ctx, cx, cy, scale * 1.45);
      ctx.fill();

      const projected = brainNodes.map((nd) => {
        const x1 = nd.x * cosY - nd.z * sinY;
        const z1 = nd.x * sinY + nd.z * cosY;
        const y2 = nd.y * cosX - z1 * sinX;
        const z2 = nd.y * sinX + z1 * cosX;
        const persp = 3.0 / Math.max(0.5, 3.0 - z2);
        let sx = cx + x1 * scale * persp;
        let sy = cy + y2 * scale * persp;
        if (pointer.active) {
          const mdx = sx - pointer.x;
          const mdy = sy - pointer.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 85 && mdist > 0.1) {
            const push = (1 - mdist / 85) * 12;
            sx += (mdx / mdist) * push;
            sy += (mdy / mdist) * push;
          }
        }
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + nd.seed + nd.x * 2.0);
        return { sx, sy, z: z2, persp, pulse, hue: nd.hue, hub: nd.hub, region: nd.region };
      });

      for (let e = 0; e < brainEdges.length; e++) {
        const ed = brainEdges[e];
        const pa = projected[ed.a];
        const pb = projected[ed.b];
        const avgZ = (pa.z + pb.z) * 0.5;
        const baseAlpha = Math.max(0.06, Math.min(0.42, (avgZ + 0.9) * 0.24));
        ctx.strokeStyle = ed.longRange
          ? `rgba(135, 107, 255, ${(baseAlpha * 0.85).toFixed(3)})`
          : `rgba(0, 217, 255, ${baseAlpha.toFixed(3)})`;
        ctx.lineWidth = ed.longRange ? 0.85 : 0.65;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();

        if (ed.hasSignal) {
          const prog = (t * ed.pulseSpeed + ed.pulsePhase) % 1;
          const qx = pa.sx + (pb.sx - pa.sx) * prog;
          const qy = pa.sy + (pb.sy - pa.sy) * prog;
          ctx.fillStyle = ed.longRange ? 'rgba(191, 234, 255, 0.92)' : 'rgba(115, 231, 255, 0.88)';
          ctx.beginPath();
          safeArc(ctx, qx, qy, ed.longRange ? 1.7 : 1.25);
          ctx.fill();
        }
      }

      const sorted = projected.slice().sort((a, b) => a.z - b.z);
      for (let i = 0; i < sorted.length; i++) {
        const pt = sorted[i];
        const depthAlpha = Math.max(0.22, Math.min(0.98, (pt.z + 1.0) * 0.52));
        const alpha = depthAlpha * (0.6 + pt.pulse * 0.4);
        const size = (pt.hub ? 1.85 : pt.region === 'cerebellum' ? 0.95 : 1.15) * (0.82 + pt.pulse * 0.42) * pt.persp;
        if (pt.hub) {
          const hg = ctx.createRadialGradient(pt.sx, pt.sy, 0, pt.sx, pt.sy, size * 3.8);
          hg.addColorStop(
            0,
            pt.hue === 'violet'
              ? `rgba(135, 107, 255, ${(alpha * 0.7).toFixed(3)})`
              : `rgba(0, 217, 255, ${(alpha * 0.75).toFixed(3)})`
          );
          hg.addColorStop(1, 'rgba(0, 217, 255, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          safeArc(ctx, pt.sx, pt.sy, size * 3.8);
          ctx.fill();
        }
        ctx.fillStyle =
          pt.hue === 'violet'
            ? `rgba(135, 107, 255, ${alpha.toFixed(3)})`
            : pt.hue === 'cyan'
              ? `rgba(0, 217, 255, ${alpha.toFixed(3)})`
              : `rgba(191, 234, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, pt.sx, pt.sy, size);
        ctx.fill();
      }

      for (let o = 0; o < orbitalStreams.length; o++) {
        const op = orbitalStreams[o];
        const ang = op.ang0 + t * op.speed;
        const ox = Math.cos(ang) * op.rx;
        const oz = Math.sin(ang) * op.rz;
        const oy = oz * Math.sin(op.tiltX) + ox * Math.sin(op.tiltZ) * 0.45;
        const oz2 = oz * Math.cos(op.tiltX);
        const oPersp = 3.0 / Math.max(0.5, 3.0 - oz2);
        const osx = cx + ox * scale * oPersp;
        const osy = cy + oy * scale * oPersp;
        const oAlpha = Math.max(0.16, Math.min(0.92, (oz2 + 1.45) * 0.36));
        if (op.glow) {
          const og = ctx.createRadialGradient(osx, osy, 0, osx, osy, op.size * 3.5);
          og.addColorStop(
            0,
            op.hue === 'violet'
              ? `rgba(135, 107, 255, ${(oAlpha * 0.6).toFixed(3)})`
              : `rgba(0, 217, 255, ${(oAlpha * 0.65).toFixed(3)})`
          );
          og.addColorStop(1, 'rgba(0, 217, 255, 0)');
          ctx.fillStyle = og;
          ctx.beginPath();
          safeArc(ctx, osx, osy, op.size * 3.5);
          ctx.fill();
        }
        ctx.fillStyle =
          op.hue === 'violet'
            ? `rgba(135, 107, 255, ${oAlpha.toFixed(3)})`
            : op.hue === 'ice'
              ? `rgba(191, 234, 255, ${oAlpha.toFixed(3)})`
              : `rgba(0, 217, 255, ${oAlpha.toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, osx, osy, op.size * oPersp);
        ctx.fill();
      }
    },
  };
}

// 10. Goal Analytics Dashboard: Target Lock Radar & Trajectory Convergence
export function createRadarLockRenderer(): StitchRenderer {
  const trajCount = 420;
  const trajParticles = Array.from({ length: trajCount }, (_, i) => {
    const fromLeft = i % 3 === 0;
    return {
      angle: (i / trajCount) * Math.PI * 2 + (i % 7) * 0.13,
      progress: (i / trajCount + (i % 19) * 0.037) % 1,
      speed: 0.14 + ((i * 31) % 100) * 0.0018,
      spiral: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 5) * 0.18),
      startScale: fromLeft ? 2.15 + (i % 5) * 0.25 : 1.15 + (i % 4) * 0.18,
      size: 0.85 + (i % 4) * 0.42,
      hue: i % 6 === 0 ? '135, 107, 255' : i % 3 === 0 ? '115, 231, 255' : '0, 217, 255',
      bright: i % 8 === 0,
    };
  });

  const blips = Array.from({ length: 24 }, (_, b) => ({
    angle: (b / 24) * Math.PI * 2,
    ring: [0.3, 0.52, 0.76, 0.96][b % 4],
    speed: (b % 2 === 0 ? 1 : -1) * (0.08 + (b % 3) * 0.04),
    size: 1.8 + (b % 3) * 0.6,
    hue: b % 5 === 0 ? '135, 107, 255' : '0, 217, 255',
  }));

  const ambientPts = Array.from({ length: 160 }, (_, a) => ({
    xRatio: ((a * 73 + 17) % 100) / 100,
    yRatio: ((a * 41 + 29) % 100) / 100,
    vx: 0.006 + (a % 5) * 0.0025,
    size: 0.6 + (a % 3) * 0.38,
    alpha: 0.16 + (a % 5) * 0.08,
    twinkle: 1.4 + (a % 4) * 0.6,
    seed: a * 0.77,
    hue: a % 4 === 0 ? '135, 107, 255' : '115, 231, 255',
  }));

  const lockPulses = [{ age: 0.15 }, { age: 0.65 }];
  let smoothTiltX = 0;
  let smoothTiltY = 0;

  const angleDiff = (a: number, b: number) => {
    const d = ((a - b + Math.PI) % (Math.PI * 2)) - Math.PI;
    return d < -Math.PI ? d + Math.PI * 2 : d;
  };

  return {
    draw(ctx, { width, height, t, dt, pointer }) {
      const targetTiltX = pointer.active ? (pointer.normX - 0.5) * 18 : 0;
      const targetTiltY = pointer.active ? (pointer.normY - 0.5) * 12 : 0;
      const lerp = Math.min(1, dt * 5);
      smoothTiltX += (targetTiltX - smoothTiltX) * lerp;
      smoothTiltY += (targetTiltY - smoothTiltY) * lerp;

      const cx = (width > 640 ? width * 0.78 : width * 0.8) + smoothTiltX;
      const cy = height * 0.5 + smoothTiltY;
      const maxRad = Math.max(36, Math.min(height * 0.64, width * 0.25));

      for (let a = 0; a < ambientPts.length; a++) {
        const ap = ambientPts[a];
        const ax = ((ap.xRatio + t * ap.vx) % 1) * width;
        const ay = ap.yRatio * height + Math.sin(t * 0.8 + ap.seed) * 3;
        const tw = 0.55 + 0.45 * Math.sin(t * ap.twinkle + ap.seed);
        ctx.fillStyle = `rgba(${ap.hue}, ${(ap.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, ax, ay, ap.size);
        ctx.fill();
      }

      const coreGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, maxRad * 1.4);
      coreGlow.addColorStop(0, 'rgba(0, 217, 255, 0.24)');
      coreGlow.addColorStop(0.4, 'rgba(54, 123, 255, 0.10)');
      coreGlow.addColorStop(0.75, 'rgba(135, 107, 255, 0.04)');
      coreGlow.addColorStop(1, 'rgba(7, 12, 22, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      safeArc(ctx, cx, cy, maxRad * 1.4);
      ctx.fill();

      const beamAngle = (t * 1.25) % (Math.PI * 2);
      const beamSpan = 0.95;
      const steps = 14;
      for (let w = 0; w < steps; w++) {
        const a0 = beamAngle - beamSpan * (1 - w / steps);
        const a1 = beamAngle - beamSpan * (1 - (w + 1) / steps);
        ctx.fillStyle = `rgba(0, 217, 255, ${(((w + 1) / steps) * 0.14).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        safeArc(ctx, cx, cy, maxRad, a0, a1);
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = 'rgba(115, 231, 255, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(beamAngle) * maxRad, cy + Math.sin(beamAngle) * maxRad);
      ctx.stroke();

      const ringFracs = [0.26, 0.52, 0.76, 1.0];
      for (let r = 0; r < ringFracs.length; r++) {
        const rr = maxRad * ringFracs[r];
        ctx.save();
        if (r === 1 || r === 2) ctx.setLineDash([4, 5]);
        ctx.strokeStyle = r === 3 ? 'rgba(0, 217, 255, 0.36)' : 'rgba(0, 217, 255, 0.20)';
        ctx.lineWidth = r === 3 ? 1.15 : 0.85;
        ctx.beginPath();
        safeArc(ctx, cx, cy, rr);
        ctx.stroke();
        ctx.restore();
      }

      const ringRot = t * 0.08;
      for (let tk = 0; tk < 72; tk++) {
        const ta = (tk / 72) * Math.PI * 2 + ringRot;
        const major = tk % 6 === 0;
        const rIn = maxRad * (major ? 0.93 : 0.965);
        const rOut = maxRad * 1.02;
        ctx.strokeStyle = major ? 'rgba(115, 231, 255, 0.55)' : 'rgba(0, 217, 255, 0.22)';
        ctx.lineWidth = major ? 1.1 : 0.7;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ta) * rIn, cy + Math.sin(ta) * rIn);
        ctx.lineTo(cx + Math.cos(ta) * rOut, cy + Math.sin(ta) * rOut);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(0, 217, 255, 0.18)';
      ctx.lineWidth = 0.8;
      const gap = maxRad * 0.14;
      const ext = maxRad * 1.12;
      ctx.beginPath();
      ctx.moveTo(cx - ext, cy);
      ctx.lineTo(cx - gap, cy);
      ctx.moveTo(cx + gap, cy);
      ctx.lineTo(cx + ext, cy);
      ctx.moveTo(cx, cy - ext);
      ctx.lineTo(cx, cy - gap);
      ctx.moveTo(cx, cy + gap);
      ctx.lineTo(cx, cy + ext);
      ctx.stroke();

      for (let i = 0; i < trajParticles.length; i++) {
        const tp = trajParticles[i];
        tp.progress += tp.speed * dt;
        if (tp.progress >= 1) {
          tp.progress -= 1;
          if (i % 65 === 0 && lockPulses.length < 4) lockPulses.push({ age: 0 });
        }
        const pNow = tp.progress;
        const pPrev = Math.max(0, pNow - 0.032);
        const easeNow = 1 - Math.pow(pNow, 0.82);
        const easePrev = 1 - Math.pow(pPrev, 0.82);
        const rNow = maxRad * tp.startScale * easeNow;
        const rPrev = maxRad * tp.startScale * easePrev;
        const angNow = tp.angle + (1 - easeNow) * tp.spiral + t * 0.12;
        const angPrev = tp.angle + (1 - easePrev) * tp.spiral + t * 0.12;
        const hx = cx + Math.cos(angNow) * rNow;
        const hy = cy + Math.sin(angNow) * rNow;
        const tx = cx + Math.cos(angPrev) * rPrev;
        const ty = cy + Math.sin(angPrev) * rPrev;
        const dBeam = Math.abs(angleDiff(angNow, beamAngle));
        const sweepBoost = dBeam < 0.45 ? (1 - dBeam / 0.45) * 0.55 : 0;
        const alpha = Math.max(0.12, Math.min(0.98, Math.sin(pNow * Math.PI) * (tp.bright ? 0.92 : 0.68) + sweepBoost));
        ctx.strokeStyle = `rgba(${tp.hue}, ${(alpha * 0.52).toFixed(3)})`;
        ctx.lineWidth = tp.size * 0.8;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.fillStyle = sweepBoost > 0.25 || pNow > 0.85 ? `rgba(225, 250, 255, ${alpha.toFixed(3)})` : `rgba(${tp.hue}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, hx, hy, tp.size * (1 + sweepBoost * 0.6));
        ctx.fill();
      }

      for (let b = 0; b < blips.length; b++) {
        const bl = blips[b];
        const ba = bl.angle + t * bl.speed;
        const bx = cx + Math.cos(ba) * maxRad * bl.ring;
        const by = cy + Math.sin(ba) * maxRad * bl.ring;
        const bDiff = Math.abs(angleDiff(ba, beamAngle));
        const ping = bDiff < 0.5 ? 1 - bDiff / 0.5 : 0;
        if (ping > 0.1) {
          ctx.strokeStyle = `rgba(${bl.hue}, ${(ping * 0.65).toFixed(3)})`;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          safeArc(ctx, bx, by, bl.size + (1 - ping) * 7);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${bl.hue}, ${(0.45 + ping * 0.55).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, bx, by, bl.size * (1 + ping * 0.4));
        ctx.fill();
      }

      for (let lp = lockPulses.length - 1; lp >= 0; lp--) {
        lockPulses[lp].age += dt * 0.65;
        if (lockPulses[lp].age >= 1) {
          lockPulses.splice(lp, 1);
          continue;
        }
        const la = lockPulses[lp].age;
        ctx.strokeStyle = `rgba(0, 217, 255, ${((1 - la) * 0.48).toFixed(3)})`;
        ctx.lineWidth = 1.3 * (1 - la * 0.4);
        ctx.beginPath();
        safeArc(ctx, cx, cy, la * maxRad * 0.95);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(115, 231, 255, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      safeArc(ctx, cx, cy, 8 + Math.sin(t * 2.2) * 1.5);
      ctx.stroke();
      ctx.fillStyle = 'rgba(244, 252, 255, 0.96)';
      ctx.beginPath();
      safeArc(ctx, cx, cy, 3.2 + Math.sin(t * 3.5) * 0.8);
      ctx.fill();
    },
  };
}

// 11. Predictions Technical: Probability Horizon Cone (Forecast Wavefront)
export function createPredictionConeRenderer(): StitchRenderer {
  const rand = createSeededRand(7331);
  const coneParticles = Array.from({ length: 380 }, (_, i) => {
    const band = (rand() - 0.5) * 2;
    const absBand = Math.abs(band);
    const hue =
      absBand < 0.34
        ? i % 3 === 0
          ? 'ice'
          : 'cyan'
        : absBand < 0.72
          ? i % 4 === 0
            ? 'blue'
            : 'cyan'
          : i % 9 === 0
            ? 'amber'
            : 'violet';
    return {
      progress: rand(),
      speed: 0.22 + (1 - absBand * 0.45) * 0.2 + rand() * 0.12,
      band,
      depth: (rand() - 0.5) * 2,
      waveAmp: 0.04 + rand() * 0.07,
      waveFreq: 2.2 + rand() * 2.5,
      phase: rand() * Math.PI * 2,
      size: absBand < 0.35 ? 1.1 + rand() * 1.45 : 0.75 + rand() * 1.15,
      hue,
      glow: i % 8 === 0,
    };
  });

  const ambientParticles = Array.from({ length: 95 }, (_, a) => ({
    x: rand(),
    y: rand(),
    vx: 0.025 + rand() * 0.04,
    vy: (rand() - 0.5) * 0.03,
    r: 0.75 + (a % 4) * 0.4,
    phase: rand() * Math.PI * 2,
    hue: a % 5 === 0 ? 'violet' : a % 2 === 0 ? 'cyan' : 'ice',
    bright: a % 9 === 0,
  }));

  let smoothShiftY = 0;

  return {
    draw(ctx, { width, height, t, dt, pointer }) {
      const targetShiftY = pointer.active ? (pointer.normY - 0.5) * 18 : 0;
      smoothShiftY += (targetShiftY - smoothShiftY) * Math.min(1, dt * 5);

      for (let a = 0; a < ambientParticles.length; a++) {
        const ap = ambientParticles[a];
        ap.x = (ap.x + ap.vx * dt + 1) % 1;
        ap.y = (ap.y + ap.vy * dt + 1) % 1;
        const tw = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(t * 2.0 + ap.phase));
        const ax = ap.x * width;
        const ay = ap.y * height;
        if (ap.bright) {
          const ag = ctx.createRadialGradient(ax, ay, 0, ax, ay, ap.r * 4.2);
          ag.addColorStop(
            0,
            ap.hue === 'violet'
              ? `rgba(135, 107, 255, ${(0.45 * tw).toFixed(3)})`
              : `rgba(0, 217, 255, ${(0.48 * tw).toFixed(3)})`
          );
          ag.addColorStop(1, 'rgba(0, 217, 255, 0)');
          ctx.fillStyle = ag;
          ctx.beginPath();
          safeArc(ctx, ax, ay, ap.r * 4.2);
          ctx.fill();
        }
        ctx.fillStyle =
          ap.hue === 'violet'
            ? `rgba(135, 107, 255, ${(0.42 * tw).toFixed(3)})`
            : ap.hue === 'cyan'
              ? `rgba(0, 217, 255, ${(0.46 * tw).toFixed(3)})`
              : `rgba(191, 234, 255, ${(0.42 * tw).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, ax, ay, ap.r);
        ctx.fill();
      }

      const apexX = width * 0.56;
      const apexY = height * 0.5 + smoothShiftY * 0.35;
      const spanX = Math.max(120, width * 0.99 - apexX);
      const maxHalfH = Math.max(40, height * 0.44);

      const bands = [
        { mult: 1.0, color: 'rgba(135, 107, 255, 0.22)', width: 1.0 },
        { mult: 0.62, color: 'rgba(0, 217, 255, 0.24)', width: 1.0 },
        { mult: 0.0, color: 'rgba(115, 231, 255, 0.34)', width: 1.25 },
      ];
      for (const bd of bands) {
        const signs = bd.mult === 0 ? [0] : [-1, 1];
        for (const s of signs) {
          ctx.strokeStyle = bd.color;
          ctx.lineWidth = bd.width;
          ctx.beginPath();
          for (let step = 0; step <= 24; step++) {
            const p = step / 24;
            const px = apexX + p * spanX;
            const spread = Math.pow(p, 0.78) * maxHalfH;
            const wave = Math.sin(p * 4.5 - t * 1.4 + bd.mult * 2) * (6 * p);
            const py = apexY + s * spread * bd.mult + wave + smoothShiftY * p * 0.4;
            if (step === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }

      const horizons = [0.33, 0.64, 0.92];
      for (let hz = 0; hz < horizons.length; hz++) {
        const hp = horizons[hz];
        const hx = apexX + hp * spanX;
        const hSpread = Math.pow(hp, 0.78) * maxHalfH;
        ctx.strokeStyle = `rgba(115, 231, 255, ${(0.12 + 0.06 * Math.sin(t * 2.0 - hz * 1.3)).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        safeEllipse(ctx, hx, apexY + smoothShiftY * hp * 0.4, 8 * hp + 3, hSpread, 0, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
      }

      const apexGlow = ctx.createRadialGradient(apexX, apexY, 1, apexX, apexY, 34);
      apexGlow.addColorStop(0, 'rgba(191, 234, 255, 0.92)');
      apexGlow.addColorStop(0.28, 'rgba(0, 217, 255, 0.52)');
      apexGlow.addColorStop(1, 'rgba(0, 217, 255, 0)');
      ctx.fillStyle = apexGlow;
      ctx.beginPath();
      safeArc(ctx, apexX, apexY, 34);
      ctx.fill();

      const projCone = coneParticles.map((cp) => {
        const p = (cp.progress + t * cp.speed) % 1;
        const spread = Math.pow(p, 0.78) * maxHalfH;
        const z3 = cp.depth * Math.cos((t * 0.45 + cp.phase) * 0.35);
        const persp = 2.8 / Math.max(0.5, 2.8 - z3 * 0.65);
        let px = apexX + p * spanX;
        const waveY = Math.sin(p * cp.waveFreq * Math.PI - t * 2.0 + cp.phase) * (cp.waveAmp * maxHalfH * p);
        let py = apexY + cp.band * spread * persp + waveY + smoothShiftY * p * 0.4;
        if (pointer.active) {
          const mdx = px - pointer.x;
          const mdy = py - pointer.y;
          const md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 80 && md > 0.1) {
            const push = (1 - md / 80) * 12;
            px += (mdx / md) * push;
            py += (mdy / md) * push;
          }
        }
        const fadeEdge = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * (1 - Math.pow(p, 3.2) * 0.45);
        const alpha = Math.max(0.14, Math.min(0.96, fadeEdge * (0.55 + (z3 + 1) * 0.25)));
        return { x: px, y: py, p, size: cp.size * persp, alpha, hue: cp.hue, glow: cp.glow };
      });

      for (let i = 0; i < projCone.length; i += 3) {
        const pa = projCone[i];
        if (pa.p < 0.08) continue;
        for (let j = i + 3; j < Math.min(i + 24, projCone.length); j += 3) {
          const pb = projCone[j];
          const d2 = (pa.x - pb.x) ** 2 + (pa.y - pb.y) ** 2;
          if (d2 < 780) {
            ctx.strokeStyle = `rgba(0, 217, 255, ${(0.14 * (1 - d2 / 780)).toFixed(3)})`;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < projCone.length; i++) {
        const pt = projCone[i];
        const col =
          pt.hue === 'violet'
            ? '135, 107, 255'
            : pt.hue === 'amber'
              ? '238, 152, 0'
              : pt.hue === 'blue'
                ? '54, 123, 255'
                : pt.hue === 'ice'
                  ? '191, 234, 255'
                  : '0, 217, 255';
        if (pt.p > 0.03) {
          const tailLen = 6 + pt.size * 3.5;
          ctx.strokeStyle = `rgba(${col}, ${(pt.alpha * 0.36).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, pt.size * 0.7);
          ctx.beginPath();
          ctx.moveTo(pt.x - tailLen, pt.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }
        if (pt.glow) {
          const pg = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.size * 3.6);
          pg.addColorStop(0, `rgba(${col}, ${(pt.alpha * 0.72).toFixed(3)})`);
          pg.addColorStop(1, `rgba(${col}, 0)`);
          ctx.fillStyle = pg;
          ctx.beginPath();
          safeArc(ctx, pt.x, pt.y, pt.size * 3.6);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${col}, ${pt.alpha.toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, pt.x, pt.y, pt.size);
        ctx.fill();
      }
    },
  };
}

// 12. ML Laboratory: Ensemble Neural Reactor (reacts to activeKey === 'autopilot')
export function createMlReactorRenderer(): StitchRenderer {
  const reactorParticles = Array.from({ length: 660 }, (_, i) => {
    const band = i % 5;
    const baseR = [0.34, 0.5, 0.67, 0.84, 1.02][band];
    const dir = band % 2 === 0 ? 1 : -1;
    return {
      angle: (i / 660) * Math.PI * 2 + (i % 9) * 0.14,
      radiusFrac: baseR + (((i * 31) % 100) / 100 - 0.5) * 0.11,
      speed: dir * (0.34 + band * 0.09 + ((i * 17) % 40) * 0.004),
      size: 0.75 + (i % 4) * 0.38,
      trail: 0.09 + (i % 3) * 0.04,
      hue: i % 5 === 0 ? '33, 196, 93' : i % 4 === 0 ? '135, 107, 255' : i % 2 === 0 ? '0, 217, 255' : '115, 231, 255',
      seed: i * 0.47,
    };
  });

  const inwardSparks = Array.from({ length: 200 }, (_, spk) => ({
    angle: (spk / 200) * Math.PI * 2 + (spk % 7) * 0.19,
    progress: (spk * 0.037) % 1,
    speed: 0.36 + (spk % 6) * 0.08,
    spin: (spk % 2 === 0 ? 1 : -1) * (0.25 + (spk % 4) * 0.08),
    size: 0.85 + (spk % 3) * 0.45,
    hue: spk % 4 === 0 ? '33, 196, 93' : spk % 3 === 0 ? '135, 107, 255' : '0, 217, 255',
  }));

  const modelNodes = Array.from({ length: 18 }, (_, m) => {
    const mRing = m < 5 ? 0.48 : m < 11 ? 0.72 : 0.96;
    const mCount = m < 5 ? 5 : m < 11 ? 6 : 7;
    return {
      angle: (m / mCount) * Math.PI * 2,
      ring: mRing,
      speed: m < 5 ? 0.32 : m < 11 ? -0.24 : 0.18,
      hue: m % 3 === 0 ? '33, 196, 93' : m % 2 === 0 ? '135, 107, 255' : '0, 217, 255',
      seed: m * 0.63,
    };
  });

  const starPts = Array.from({ length: 260 }, (_, s) => ({
    xRatio: ((s * 83 + 19) % 100) / 100,
    yRatio: ((s * 47 + 29) % 100) / 100,
    vx: 0.004 + (s % 4) * 0.002,
    size: 0.55 + (s % 3) * 0.35,
    alpha: 0.15 + (s % 5) * 0.06,
    twinkle: 1.4 + (s % 4) * 0.6,
    seed: s * 0.81,
    hue: s % 4 === 0 ? '135, 107, 255' : '115, 231, 255',
  }));

  const corePulses = [{ age: 0.12 }, { age: 0.62 }];

  return {
    draw(ctx, { width, height, t, dt, activeKey }) {
      const autoMode = activeKey === 'autopilot';
      const rateMult = autoMode ? 1.25 : 1.0;
      const cx = width * 0.66;
      const cy = height * 0.5;
      const maxRad = Math.max(36, Math.min(width * 0.25, height * 0.41));

      for (let s = 0; s < starPts.length; s++) {
        const sp = starPts[s];
        const sx = ((sp.xRatio + t * sp.vx) % 1) * width;
        const sy = sp.yRatio * height + Math.sin(t * 0.85 + sp.seed) * 2.5;
        const tw = 0.55 + 0.45 * Math.sin(t * sp.twinkle + sp.seed);
        ctx.fillStyle = `rgba(${sp.hue}, ${(sp.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, sx, sy, sp.size);
        ctx.fill();
      }

      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxRad * 1.45);
      coreGlow.addColorStop(0, autoMode ? 'rgba(33, 196, 93, 0.34)' : 'rgba(0, 217, 255, 0.32)');
      coreGlow.addColorStop(0.35, 'rgba(135, 107, 255, 0.16)');
      coreGlow.addColorStop(0.75, 'rgba(54, 123, 255, 0.06)');
      coreGlow.addColorStop(1, 'rgba(7, 12, 22, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      safeArc(ctx, cx, cy, maxRad * 1.45);
      ctx.fill();

      const ringSpecs = [
        { r: 0.48, speed: 0.42, dash: [14, 10], color: 'rgba(0, 217, 255, 0.36)', width: 1.3 },
        { r: 0.72, speed: -0.28, dash: [6, 8], color: 'rgba(135, 107, 255, 0.34)', width: 1.1 },
        { r: 0.96, speed: 0.18, dash: [20, 12, 4, 10], color: autoMode ? 'rgba(33, 196, 93, 0.36)' : 'rgba(115, 231, 255, 0.28)', width: 1.1 },
      ];
      for (const rs of ringSpecs) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * rs.speed * rateMult);
        ctx.setLineDash(rs.dash);
        ctx.strokeStyle = rs.color;
        ctx.lineWidth = rs.width;
        ctx.beginPath();
        safeArc(ctx, 0, 0, maxRad * rs.r);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.12);
      ctx.strokeStyle = 'rgba(0, 217, 255, 0.22)';
      ctx.lineWidth = 0.8;
      for (let tk = 0; tk < 48; tk++) {
        const ang = (tk / 48) * Math.PI * 2;
        const rIn = maxRad * 1.03;
        const rOut = maxRad * (tk % 4 === 0 ? 1.1 : 1.06);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
        ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
        ctx.stroke();
      }
      ctx.restore();

      for (let i = 0; i < reactorParticles.length; i++) {
        const rp = reactorParticles[i];
        rp.angle += rp.speed * dt * rateMult;
        const pr = maxRad * rp.radiusFrac;
        const hx = cx + Math.cos(rp.angle) * pr;
        const hy = cy + Math.sin(rp.angle) * pr;
        const tailAngle = rp.angle - Math.sign(rp.speed) * rp.trail;
        const pulse = 0.62 + 0.38 * Math.sin(t * 2.8 + rp.seed);
        ctx.strokeStyle = `rgba(${rp.hue}, ${(0.42 * pulse).toFixed(3)})`;
        ctx.lineWidth = rp.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(tailAngle) * pr, cy + Math.sin(tailAngle) * pr);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.fillStyle = `rgba(${rp.hue}, ${(0.9 * pulse).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, hx, hy, rp.size);
        ctx.fill();
      }

      for (let spk = 0; spk < inwardSparks.length; spk++) {
        const sk = inwardSparks[spk];
        sk.progress += sk.speed * dt * rateMult;
        sk.angle += sk.spin * dt;
        if (sk.progress >= 1) sk.progress -= 1;
        const rHead = maxRad * (1.06 - sk.progress * 0.94);
        const rTail = Math.min(maxRad * 1.08, rHead + 10);
        const sxH = cx + Math.cos(sk.angle) * rHead;
        const syH = cy + Math.sin(sk.angle) * rHead;
        const sAlpha = Math.max(0, Math.sin(sk.progress * Math.PI) * 0.92);
        ctx.strokeStyle = `rgba(${sk.hue}, ${(sAlpha * 0.65).toFixed(3)})`;
        ctx.lineWidth = sk.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(sk.angle - sk.spin * 0.05) * rTail, cy + Math.sin(sk.angle - sk.spin * 0.05) * rTail);
        ctx.lineTo(sxH, syH);
        ctx.stroke();
        ctx.fillStyle = `rgba(${sk.hue}, ${sAlpha.toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, sxH, syH, sk.size);
        ctx.fill();
      }

      for (let m = 0; m < modelNodes.length; m++) {
        const mn = modelNodes[m];
        mn.angle += mn.speed * dt * rateMult;
        const mx = cx + Math.cos(mn.angle) * maxRad * mn.ring;
        const my = cy + Math.sin(mn.angle) * maxRad * mn.ring;
        const mPulse = 0.6 + 0.4 * Math.sin(t * 3.2 + mn.seed);
        ctx.strokeStyle = `rgba(${mn.hue}, ${(0.24 * mPulse).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.fillStyle = `rgba(${mn.hue}, ${(0.95 * mPulse).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, mx, my, 2.3);
        ctx.fill();
      }

      for (let p = 0; p < corePulses.length; p++) {
        corePulses[p].age += dt * 0.42 * rateMult;
        if (corePulses[p].age >= 1) corePulses[p].age = 0;
        const pa = corePulses[p].age;
        ctx.strokeStyle = (autoMode ? 'rgba(33, 196, 93, ' : 'rgba(0, 217, 255, ') + ((1 - pa) * 0.45).toFixed(3) + ')';
        ctx.lineWidth = 1.3 * (1 - pa * 0.4);
        ctx.beginPath();
        safeArc(ctx, cx, cy, maxRad * (0.18 + pa * 0.92));
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.55 * rateMult);
      const hexR = maxRad * 0.22;
      ctx.strokeStyle = autoMode ? 'rgba(33, 196, 93, 0.88)' : 'rgba(0, 217, 255, 0.88)';
      ctx.fillStyle = 'rgba(13, 22, 37, 0.86)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let hIdx = 0; hIdx < 6; hIdx++) {
        const ha = (hIdx / 6) * Math.PI * 2;
        const hx = Math.cos(ha) * hexR;
        const hy = Math.sin(ha) * hexR;
        if (hIdx === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.rotate(-t * 1.1 * rateMult);
      ctx.strokeStyle = 'rgba(135, 107, 255, 0.75)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      safeArc(ctx, 0, 0, hexR * 0.52);
      ctx.stroke();

      ctx.fillStyle = autoMode ? 'rgba(33, 196, 93, 0.98)' : 'rgba(115, 231, 255, 0.98)';
      ctx.beginPath();
      safeArc(ctx, 0, 0, 3.4);
      ctx.fill();
      ctx.restore();
    },
  };
}

// 13. ML Training Dashboard: Gradient Descent Canyon (3D Loss-Valley Wireframe)
export function createTrainingCanyonRenderer(): StitchRenderer {
  const descentPts = Array.from({ length: 820 }, (_, i) => ({
    angle: (i / 820) * Math.PI * 2 + (i % 13) * 0.17,
    radius: 0.08 + (((i * 37) % 1000) / 1000) * 0.92,
    angSpeed: 0.55 + (i % 5) * 0.14,
    dropSpeed: 0.14 + (i % 7) * 0.025,
    size: 0.7 + (i % 4) * 0.34,
    hue: i % 5 === 0 ? '33, 196, 93' : i % 4 === 0 ? '135, 107, 255' : i % 2 === 0 ? '0, 217, 255' : '115, 231, 255',
    seed: i * 0.43,
  }));

  const basinPts = Array.from({ length: 180 }, (_, b) => ({
    angle: (b / 180) * Math.PI * 2,
    radius: 0.018 + (b % 10) * 0.012,
    speed: (b % 2 === 0 ? 1 : -1) * (1.1 + (b % 4) * 0.25),
    size: 0.75 + (b % 3) * 0.32,
    hue: b % 3 === 0 ? '33, 196, 93' : '0, 217, 255',
    seed: b * 0.67,
  }));

  const starPts = Array.from({ length: 280 }, (_, s) => ({
    xRatio: ((s * 83 + 17) % 100) / 100,
    yRatio: ((s * 47 + 29) % 100) / 100,
    vx: 0.004 + (s % 4) * 0.002,
    size: 0.5 + (s % 3) * 0.32,
    alpha: 0.14 + (s % 5) * 0.06,
    twinkle: 1.4 + (s % 4) * 0.6,
    seed: s * 0.81,
    hue: s % 4 === 0 ? '135, 107, 255' : '115, 231, 255',
  }));

  const COLS = 13;
  const ROWS = 9;
  const MIN_U = 0.68;
  const MIN_V = 0.52;

  const canyonHeight = (u: number, v: number, t: number, algo: string) => {
    const du = u - MIN_U;
    const dv = v - MIN_V;
    const bowl = 1 - Math.exp(-(du * du * 1.15 + dv * dv * 1.5) * 6.5);
    const ridgeWave = Math.sin(u * Math.PI * 3 + t * 0.7) * Math.cos(v * Math.PI * 2.5 - t * 0.5) * 0.11 * bowl;
    const steepness = algo === 'xgboost' ? 1.05 : algo === 'gbr' ? 0.92 : algo === 'kmeans' ? 1.15 : 0.85;
    return (bowl * 0.68 + ridgeWave) * steepness;
  };

  return {
    draw(ctx, { width, height, t, dt, activeKey }) {
      const algo = activeKey || 'xgboost';
      const project = (u: number, v: number, zVal: number) => {
        const cx = width * 0.62;
        const cy = height * 0.58;
        const nx = (u - 0.5) * width * 0.72;
        const ny = (v - 0.5) * height * 0.64;
        const yaw = -0.34 + Math.sin(t * 0.16) * 0.08;
        const rx = nx * Math.cos(yaw) - ny * Math.sin(yaw) * 0.42;
        const persp = 1.0 / Math.max(0.55, 1.18 - (v - 0.5) * 0.42);
        return {
          sx: cx + rx * persp,
          sy: cy + ny * 0.4 * persp - zVal * (height * 0.46) * persp + height * 0.12,
          persp,
        };
      };

      for (let s = 0; s < starPts.length; s++) {
        const sp = starPts[s];
        const sx = ((sp.xRatio + t * sp.vx) % 1) * width;
        const sy = sp.yRatio * height + Math.sin(t * 0.85 + sp.seed) * 2.2;
        const tw = 0.55 + 0.45 * Math.sin(t * sp.twinkle + sp.seed);
        ctx.fillStyle = `rgba(${sp.hue}, ${(sp.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, sx, sy, sp.size);
        ctx.fill();
      }

      const minZ = canyonHeight(MIN_U, MIN_V, t, algo);
      const minPt = project(MIN_U, MIN_V, minZ);
      const basinGlow = ctx.createRadialGradient(minPt.sx, minPt.sy, 4, minPt.sx, minPt.sy, Math.max(40, width * 0.3));
      basinGlow.addColorStop(0, algo === 'kmeans' || algo === 'dbscan' ? 'rgba(135, 107, 255, 0.32)' : 'rgba(33, 196, 93, 0.30)');
      basinGlow.addColorStop(0.45, 'rgba(0, 217, 255, 0.14)');
      basinGlow.addColorStop(1, 'rgba(7, 12, 22, 0)');
      ctx.fillStyle = basinGlow;
      ctx.beginPath();
      safeArc(ctx, minPt.sx, minPt.sy, Math.max(40, width * 0.3));
      ctx.fill();

      const grid: { sx: number; sy: number; z: number }[][] = [];
      for (let r = 0; r < ROWS; r++) {
        const rowArr: { sx: number; sy: number; z: number }[] = [];
        const v = r / (ROWS - 1);
        for (let c = 0; c < COLS; c++) {
          const u = c / (COLS - 1);
          const z = canyonHeight(u, v, t, algo);
          const pt = project(u, v, z);
          rowArr.push({ sx: pt.sx, sy: pt.sy, z });
        }
        grid.push(rowArr);
      }

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const p0 = grid[r][c];
          if (c < COLS - 1) {
            const pR = grid[r][c + 1];
            const avgZ = (p0.z + pR.z) * 0.5;
            ctx.strokeStyle = avgZ < 0.22 ? 'rgba(33, 196, 93, 0.34)' : avgZ > 0.48 ? 'rgba(135, 107, 255, 0.26)' : 'rgba(0, 217, 255, 0.24)';
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(p0.sx, p0.sy);
            ctx.lineTo(pR.sx, pR.sy);
            ctx.stroke();
          }
          if (r < ROWS - 1) {
            const pD = grid[r + 1][c];
            const avgZ2 = (p0.z + pD.z) * 0.5;
            ctx.strokeStyle = avgZ2 < 0.22 ? 'rgba(33, 196, 93, 0.28)' : avgZ2 > 0.48 ? 'rgba(135, 107, 255, 0.22)' : 'rgba(115, 231, 255, 0.18)';
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(p0.sx, p0.sy);
            ctx.lineTo(pD.sx, pD.sy);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < descentPts.length; i++) {
        const dp = descentPts[i];
        const slopeAccel = 1.0 + (1.0 - dp.radius) * 0.9;
        dp.angle += dp.angSpeed * slopeAccel * dt;
        dp.radius -= dp.dropSpeed * dt;
        if (dp.radius < 0.03) dp.radius = 0.94 + (i % 7) * 0.015;

        const uHead = Math.max(0.02, Math.min(0.98, MIN_U + Math.cos(dp.angle) * dp.radius * 0.54));
        const vHead = Math.max(0.02, Math.min(0.98, MIN_V + Math.sin(dp.angle) * dp.radius * 0.44));
        const pHead = project(uHead, vHead, canyonHeight(uHead, vHead, t, algo));

        const tailR = Math.min(1.0, dp.radius + 0.038);
        const tailA = dp.angle - dp.angSpeed * slopeAccel * 0.055;
        const uTail = Math.max(0.02, Math.min(0.98, MIN_U + Math.cos(tailA) * tailR * 0.54));
        const vTail = Math.max(0.02, Math.min(0.98, MIN_V + Math.sin(tailA) * tailR * 0.44));
        const pTail = project(uTail, vTail, canyonHeight(uTail, vTail, t, algo));

        const pulse = 0.62 + 0.38 * Math.sin(t * 3 + dp.seed);
        ctx.strokeStyle = `rgba(${dp.hue}, ${(0.44 * pulse).toFixed(3)})`;
        ctx.lineWidth = dp.size * 0.85 * pHead.persp;
        ctx.beginPath();
        ctx.moveTo(pTail.sx, pTail.sy);
        ctx.lineTo(pHead.sx, pHead.sy);
        ctx.stroke();

        ctx.fillStyle = `rgba(${dp.hue}, ${(0.92 * pulse).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, pHead.sx, pHead.sy, dp.size * pHead.persp);
        ctx.fill();
      }

      for (let b = 0; b < basinPts.length; b++) {
        const bp = basinPts[b];
        bp.angle += bp.speed * dt;
        const bu = MIN_U + Math.cos(bp.angle) * bp.radius;
        const bv = MIN_V + Math.sin(bp.angle) * bp.radius * 0.85;
        const bPt = project(bu, bv, canyonHeight(bu, bv, t, algo));
        const bPulse = 0.65 + 0.35 * Math.sin(t * 3.6 + bp.seed);
        ctx.fillStyle = `rgba(${bp.hue}, ${(0.92 * bPulse).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, bPt.sx, bPt.sy, bp.size);
        ctx.fill();
      }

      const lockWave = (t * 0.65) % 1;
      ctx.strokeStyle = `rgba(33, 196, 93, ${((1 - lockWave) * 0.6).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      safeArc(ctx, minPt.sx, minPt.sy, 6 + lockWave * 26);
      ctx.stroke();
      ctx.fillStyle = 'rgba(33, 196, 93, 0.98)';
      ctx.beginPath();
      safeArc(ctx, minPt.sx, minPt.sy, 3.8);
      ctx.fill();
    },
  };
}

// 14. Auto-Pilot ML Hub: Zero-Config Synthesis Vortex
export function createAutoPilotVortexRenderer(): StitchRenderer {
  const spiralPts = Array.from({ length: 780 }, (_, i) => ({
    arm: i % 5,
    progress: ((i * 31) % 1000) / 1000,
    speed: 0.14 + (i % 7) * 0.022,
    jitterR: (((i * 47) % 100) / 100 - 0.5) * 0.12,
    jitterA: (((i * 73) % 100) / 100 - 0.5) * 0.28,
    size: 0.7 + (i % 4) * 0.35,
    hue: i % 5 === 0 ? '33, 196, 93' : i % 4 === 0 ? '135, 107, 255' : i % 2 === 0 ? '0, 217, 255' : '115, 231, 255',
    seed: i * 0.39,
  }));

  const beaconPts = Array.from({ length: 210 }, (_, b) => ({
    angle: (b / 210) * Math.PI * 2 + (b % 9) * 0.15,
    progress: (b * 0.043) % 1,
    speed: 0.22 + (b % 5) * 0.045,
    size: 0.85 + (b % 3) * 0.4,
    hue: b % 4 === 0 ? '0, 217, 255' : '33, 196, 93',
    seed: b * 0.61,
  }));

  const starPts = Array.from({ length: 240 }, (_, s) => ({
    xRatio: ((s * 83 + 17) % 100) / 100,
    yRatio: ((s * 47 + 29) % 100) / 100,
    vx: 0.004 + (s % 4) * 0.002,
    size: 0.5 + (s % 3) * 0.32,
    alpha: 0.14 + (s % 5) * 0.06,
    twinkle: 1.4 + (s % 4) * 0.6,
    seed: s * 0.81,
    hue: s % 4 === 0 ? '135, 107, 255' : '115, 231, 255',
  }));

  const coreWaves = [{ age: 0.15 }, { age: 0.65 }];

  return {
    draw(ctx, { width, height, t, dt, activeKey }) {
      const goal = activeKey || 'churn';
      const cx = width * 0.66;
      const cy = height * 0.5;
      const maxRad = Math.max(36, Math.min(width * 0.27, height * 0.44));

      for (let s = 0; s < starPts.length; s++) {
        const sp = starPts[s];
        const sx = ((sp.xRatio + t * sp.vx) % 1) * width;
        const sy = sp.yRatio * height + Math.sin(t * 0.85 + sp.seed) * 2.2;
        const tw = 0.55 + 0.45 * Math.sin(t * sp.twinkle + sp.seed);
        ctx.fillStyle = `rgba(${sp.hue}, ${(sp.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, sx, sy, sp.size);
        ctx.fill();
      }

      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxRad * 1.4);
      coreGlow.addColorStop(0, goal === 'segments' ? 'rgba(135, 107, 255, 0.34)' : 'rgba(33, 196, 93, 0.32)');
      coreGlow.addColorStop(0.35, 'rgba(0, 217, 255, 0.18)');
      coreGlow.addColorStop(0.75, 'rgba(54, 123, 255, 0.06)');
      coreGlow.addColorStop(1, 'rgba(7, 12, 22, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      safeArc(ctx, cx, cy, maxRad * 1.4);
      ctx.fill();

      const filterRings = [
        { r: 0.42, speed: 0.45, dash: [12, 8], color: 'rgba(33, 196, 93, 0.38)', width: 1.3 },
        { r: 0.7, speed: -0.3, dash: [8, 10], color: 'rgba(0, 217, 255, 0.34)', width: 1.1 },
        { r: 0.98, speed: 0.2, dash: [18, 12, 4, 10], color: 'rgba(135, 107, 255, 0.30)', width: 1.0 },
      ];
      for (const fr of filterRings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * fr.speed);
        ctx.setLineDash(fr.dash);
        ctx.strokeStyle = fr.color;
        ctx.lineWidth = fr.width;
        ctx.beginPath();
        safeArc(ctx, 0, 0, maxRad * fr.r);
        ctx.stroke();
        ctx.restore();
      }

      const twist = goal === 'ltv' ? 3.8 : goal === 'segments' ? 4.4 : 3.4;
      for (let i = 0; i < spiralPts.length; i++) {
        const sp2 = spiralPts[i];
        sp2.progress += sp2.speed * dt;
        if (sp2.progress >= 1) sp2.progress -= 1;
        const rFrac = Math.max(0.06, 1.06 - sp2.progress + sp2.jitterR);
        const ang = (sp2.arm / 5) * Math.PI * 2 + sp2.progress * twist + t * 0.42 + sp2.jitterA;
        const rTailFrac = Math.min(1.12, rFrac + 0.055);
        const angTail = ang - 0.14;
        const hx = cx + Math.cos(ang) * maxRad * rFrac;
        const hy = cy + Math.sin(ang) * maxRad * rFrac;
        const fade = Math.max(0, Math.sin(sp2.progress * Math.PI));
        const pulse = (0.55 + 0.45 * Math.sin(t * 2.8 + sp2.seed)) * Math.max(0.25, fade);
        ctx.strokeStyle = `rgba(${sp2.hue}, ${(0.4 * pulse).toFixed(3)})`;
        ctx.lineWidth = sp2.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angTail) * maxRad * rTailFrac, cy + Math.sin(angTail) * maxRad * rTailFrac);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.fillStyle = `rgba(${sp2.hue}, ${(0.9 * pulse).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, hx, hy, sp2.size);
        ctx.fill();
      }

      for (let b = 0; b < beaconPts.length; b++) {
        const bp = beaconPts[b];
        bp.progress += bp.speed * dt;
        if (bp.progress >= 1) bp.progress -= 1;
        const br = maxRad * (0.12 + bp.progress * 0.96);
        const bAng = bp.angle + t * 0.18;
        ctx.fillStyle = `rgba(${bp.hue}, ${((1 - bp.progress) * 0.92).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, cx + Math.cos(bAng) * br, cy + Math.sin(bAng) * br, bp.size);
        ctx.fill();
      }

      for (let p = 0; p < coreWaves.length; p++) {
        coreWaves[p].age += dt * 0.4;
        if (coreWaves[p].age >= 1) coreWaves[p].age = 0;
        const pa = coreWaves[p].age;
        ctx.strokeStyle = `rgba(33, 196, 93, ${((1 - pa) * 0.5).toFixed(3)})`;
        ctx.lineWidth = 1.35 * (1 - pa * 0.4);
        ctx.beginPath();
        safeArc(ctx, cx, cy, maxRad * (0.12 + pa * 0.92));
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(33, 196, 93, 0.98)';
      ctx.beginPath();
      safeArc(ctx, cx, cy, 4.2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 217, 255, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      safeArc(ctx, cx, cy, 9.5);
      ctx.stroke();
    },
  };
}

// 15. Predictions (Business Mode): Capital Shield Orbital
export function createBusinessShieldRenderer(): StitchRenderer {
  const shieldParticles = Array.from({ length: 680 }, (_, i) => {
    const band = i % 6;
    const baseR = [0.32, 0.45, 0.58, 0.72, 0.88, 1.04][band];
    const dir = band % 2 === 0 ? 1 : -1;
    return {
      angle: (i / 680) * Math.PI * 2 + (i % 11) * 0.13,
      radiusFrac: baseR + (((i * 29) % 100) / 100 - 0.5) * 0.13,
      speed: dir * (0.26 + band * 0.07 + ((i * 19) % 45) * 0.004),
      size: 0.75 + (i % 4) * 0.42,
      hue: i % 5 === 0 ? '33, 196, 93' : i % 7 === 0 ? '135, 107, 255' : i % 2 === 0 ? '0, 217, 255' : '115, 231, 255',
      trail: 0.08 + (i % 3) * 0.045,
      seed: i * 0.53,
    };
  });

  const accountNodes = Array.from({ length: 28 }, (_, n) => ({
    angle: (n / (n < 8 ? 8 : 10)) * Math.PI * 2,
    ring: n < 8 ? 0.42 : n < 18 ? 0.64 : 0.86,
    speed: n < 8 ? 0.24 : n < 18 ? -0.18 : 0.14,
    hue: n % 3 === 0 ? '33, 196, 93' : '0, 217, 255',
    seed: n * 0.71,
  }));

  const starPts = Array.from({ length: 240 }, (_, s) => ({
    xRatio: ((s * 79 + 13) % 100) / 100,
    yRatio: ((s * 43 + 29) % 100) / 100,
    vx: 0.005 + (s % 4) * 0.002,
    size: 0.55 + (s % 3) * 0.35,
    alpha: 0.16 + (s % 5) * 0.07,
    twinkle: 1.4 + (s % 4) * 0.6,
    seed: s * 0.83,
    hue: s % 4 === 0 ? '135, 107, 255' : '115, 231, 255',
  }));

  const shieldPulses = [{ age: 0.15 }, { age: 0.65 }];

  return {
    draw(ctx, { width, height, t, dt }) {
      const cx = width * 0.7;
      const cy = height * 0.42;
      const maxRad = Math.max(36, Math.min(width * 0.28, height * 0.38));

      for (let s = 0; s < starPts.length; s++) {
        const sp = starPts[s];
        const sx = ((sp.xRatio + t * sp.vx) % 1) * width;
        const sy = sp.yRatio * height + Math.sin(t * 0.8 + sp.seed) * 3;
        const tw = 0.55 + 0.45 * Math.sin(t * sp.twinkle + sp.seed);
        ctx.fillStyle = `rgba(${sp.hue}, ${(sp.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, sx, sy, sp.size);
        ctx.fill();
      }

      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxRad * 1.45);
      coreGlow.addColorStop(0, 'rgba(0, 217, 255, 0.28)');
      coreGlow.addColorStop(0.35, 'rgba(33, 196, 93, 0.12)');
      coreGlow.addColorStop(0.7, 'rgba(54, 123, 255, 0.05)');
      coreGlow.addColorStop(1, 'rgba(7, 12, 22, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      safeArc(ctx, cx, cy, maxRad * 1.45);
      ctx.fill();

      const fineRings = [0.38, 0.58, 0.78, 1.0];
      for (let r = 0; r < fineRings.length; r++) {
        ctx.save();
        if (r === 1 || r === 3) ctx.setLineDash([3, 5]);
        ctx.strokeStyle = r === 2 ? 'rgba(33, 196, 93, 0.22)' : 'rgba(0, 217, 255, 0.20)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        safeArc(ctx, cx, cy, maxRad * fineRings[r]);
        ctx.stroke();
        ctx.restore();
      }

      const tickRot = t * 0.12;
      for (let tk = 0; tk < 48; tk++) {
        const ta = (tk / 48) * Math.PI * 2 + tickRot;
        const major = tk % 4 === 0;
        const rIn = maxRad * (major ? 0.94 : 0.97);
        const rOut = maxRad * 1.02;
        ctx.strokeStyle = major ? 'rgba(115, 231, 255, 0.55)' : 'rgba(0, 217, 255, 0.22)';
        ctx.lineWidth = major ? 1.05 : 0.65;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ta) * rIn, cy + Math.sin(ta) * rIn);
        ctx.lineTo(cx + Math.cos(ta) * rOut, cy + Math.sin(ta) * rOut);
        ctx.stroke();
      }

      const shieldLayers = [
        { r: 0.62, speed: 0.34, segs: 3, span: 1.35, color: 'rgba(0, 217, 255, 0.62)', width: 2.2 },
        { r: 0.84, speed: -0.25, segs: 4, span: 0.95, color: 'rgba(33, 196, 93, 0.55)', width: 1.9 },
        { r: 1.05, speed: 0.18, segs: 3, span: 1.1, color: 'rgba(115, 231, 255, 0.45)', width: 1.5 },
      ];
      for (const layer of shieldLayers) {
        const baseA = t * layer.speed;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = layer.width;
        for (let sg = 0; sg < layer.segs; sg++) {
          const aStart = baseA + (sg / layer.segs) * Math.PI * 2;
          ctx.beginPath();
          safeArc(ctx, cx, cy, maxRad * layer.r, aStart, aStart + layer.span);
          ctx.stroke();
        }
        ctx.restore();
      }

      for (let i = 0; i < shieldParticles.length; i++) {
        const sp = shieldParticles[i];
        sp.angle += sp.speed * dt;
        const pr = maxRad * sp.radiusFrac;
        const hx = cx + Math.cos(sp.angle) * pr;
        const hy = cy + Math.sin(sp.angle) * pr;
        const tailAngle = sp.angle - Math.sign(sp.speed) * sp.trail;
        const pulse = 0.62 + 0.38 * Math.sin(t * 2.6 + sp.seed);
        ctx.strokeStyle = `rgba(${sp.hue}, ${(0.42 * pulse).toFixed(3)})`;
        ctx.lineWidth = sp.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(tailAngle) * pr, cy + Math.sin(tailAngle) * pr);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.fillStyle = `rgba(${sp.hue}, ${(0.88 * pulse).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, hx, hy, sp.size);
        ctx.fill();
      }

      for (let n = 0; n < accountNodes.length; n++) {
        const an = accountNodes[n];
        an.angle += an.speed * dt;
        const ax = cx + Math.cos(an.angle) * maxRad * an.ring;
        const ay = cy + Math.sin(an.angle) * maxRad * an.ring;
        const nPulse = 0.6 + 0.4 * Math.sin(t * 3.0 + an.seed);
        ctx.strokeStyle = `rgba(${an.hue}, ${(0.28 * nPulse).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ax, ay);
        ctx.stroke();
        ctx.fillStyle = `rgba(${an.hue}, ${(0.95 * nPulse).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, ax, ay, 2.2);
        ctx.fill();
      }

      for (let p = 0; p < shieldPulses.length; p++) {
        shieldPulses[p].age += dt * 0.38;
        if (shieldPulses[p].age >= 1) shieldPulses[p].age = 0;
        const pa = shieldPulses[p].age;
        ctx.strokeStyle = `rgba(0, 217, 255, ${((1 - pa) * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.25 * (1 - pa * 0.45);
        ctx.beginPath();
        safeArc(ctx, cx, cy, maxRad * (0.2 + pa * 0.92));
        ctx.stroke();
      }

      const hexR = maxRad * 0.22;
      const hexRot = -t * 0.32;
      ctx.beginPath();
      for (let hxIdx = 0; hxIdx < 6; hxIdx++) {
        const ha = hexRot + (hxIdx / 6) * Math.PI * 2;
        const px = cx + Math.cos(ha) * hexR;
        const py = cy + Math.sin(ha) * hexR;
        if (hxIdx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 217, 255, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(115, 231, 255, 0.85)';
      ctx.lineWidth = 1.35;
      ctx.stroke();
      ctx.fillStyle = 'rgba(244, 252, 255, 0.96)';
      ctx.beginPath();
      safeArc(ctx, cx, cy, 3.5 + Math.sin(t * 3.4) * 0.8);
      ctx.fill();
    },
  };
}

// 16. Final Report: Holographic Blueprint Lattice
export function createReportBlueprintRenderer(): StitchRenderer {
  const rot3D = (v: { x: number; y: number; z: number }, rx: number, ry: number, rz: number) => {
    const x1 = v.x * Math.cos(ry) - v.z * Math.sin(ry);
    const z1 = v.x * Math.sin(ry) + v.z * Math.cos(ry);
    const y2 = v.y * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = v.y * Math.sin(rx) + z1 * Math.cos(rx);
    return { x: x1 * Math.cos(rz) - y2 * Math.sin(rz), y: x1 * Math.sin(rz) + y2 * Math.cos(rz), z: z2 };
  };

  const phiG = (1 + Math.sqrt(5)) / 2;
  const baseVerts = [
    [-1, phiG, 0], [1, phiG, 0], [-1, -phiG, 0], [1, -phiG, 0],
    [0, -1, phiG], [0, 1, phiG], [0, -1, -phiG], [0, 1, -phiG],
    [phiG, 0, -1], [phiG, 0, 1], [-phiG, 0, -1], [-phiG, 0, 1],
  ].map((v) => {
    const len = Math.hypot(v[0], v[1], v[2]);
    return { x: v[0] / len, y: v[1] / len, z: v[2] / len };
  });

  const outerEdges: [number, number][] = [];
  for (let i = 0; i < baseVerts.length; i++) {
    for (let j = i + 1; j < baseVerts.length; j++) {
      if (Math.hypot(baseVerts[i].x - baseVerts[j].x, baseVerts[i].y - baseVerts[j].y, baseVerts[i].z - baseVerts[j].z) < 1.15) {
        outerEdges.push([i, j]);
      }
    }
  }

  const innerVerts = [
    { x: 0, y: -1, z: 0 }, { x: 0, y: 1, z: 0 },
    { x: -1, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
    { x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 1 },
  ];
  const innerEdges: [number, number][] = [
    [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2], [0, 1], [2, 3], [4, 5],
  ];

  const docW = 0.56;
  const docH = 0.72;
  const docCorners = [
    { x: -docW, y: -docH, z: 0 },
    { x: docW, y: -docH, z: 0 },
    { x: docW, y: docH, z: 0 },
    { x: -docW, y: docH, z: 0 },
  ];
  const docRows = Array.from({ length: 6 }, (_, r) => {
    const ryPos = -docH * 0.65 + r * (docH * 0.24);
    const rowLen = r === 0 ? docW * 0.75 : docW * (0.45 + ((r * 37) % 45) / 100);
    return {
      a: { x: -docW * 0.72, y: ryPos, z: 0.01 },
      b: { x: -docW * 0.72 + rowLen * 1.4, y: ryPos, z: 0.01 },
      highlight: r % 2 === 0,
    };
  });

  const metricNodes = Array.from({ length: 24 }, (_, m) => {
    const primary = m < 6;
    return {
      ang: (m / (primary ? 6 : 18)) * Math.PI * 2,
      speed: primary ? 0.18 : -0.14 - (m % 4) * 0.03,
      rad: primary ? 1.18 : 1.38 + (m % 3) * 0.14,
      tilt: primary ? 0.36 : -0.48,
      primary,
      hue: primary ? '0, 217, 255' : m % 4 === 0 ? '135, 107, 255' : '115, 231, 255',
      seed: m * 0.61,
    };
  });

  const edgePackets = Array.from({ length: 28 }, (_, ep) => ({
    edgeIdx: ep % outerEdges.length,
    progress: (ep * 0.19) % 1,
    speed: 0.42 + (ep % 5) * 0.11,
    hue: ep % 3 === 0 ? '135, 107, 255' : '0, 217, 255',
  }));

  const orbitSparks = Array.from({ length: 140 }, (_, os) => ({
    ang: (os / 140) * Math.PI * 2,
    rad: 0.85 + ((os * 29) % 75) / 100,
    tiltX: (((os * 43) % 100) / 100 - 0.5) * 1.1,
    tiltZ: (((os * 67) % 100) / 100 - 0.5) * 0.8,
    speed: (os % 2 === 0 ? 1 : -1) * (0.16 + (os % 6) * 0.04),
    size: 0.75 + (os % 3) * 0.42,
    hue: os % 5 === 0 ? '135, 107, 255' : os % 2 === 0 ? '0, 217, 255' : '115, 231, 255',
    seed: os * 0.53,
  }));

  const ambientDust = Array.from({ length: 180 }, (_, ad) => ({
    xRatio: ((ad * 73 + 11) % 100) / 100,
    yRatio: ((ad * 41 + 23) % 100) / 100,
    vy: -0.012 - (ad % 5) * 0.004,
    vx: 0.004 + (ad % 3) * 0.002,
    size: 0.65 + (ad % 3) * 0.4,
    alpha: 0.16 + (ad % 6) * 0.07,
    twinkle: 1.4 + (ad % 5) * 0.55,
    seed: ad * 0.79,
    hue: ad % 4 === 0 ? '135, 107, 255' : '115, 231, 255',
  }));

  return {
    draw(ctx, { width, height, t, dt }) {
      const cx = width * 0.66;
      const cy = height * 0.5;
      const scale = Math.max(30, Math.min(width, height) * 0.34);

      const gridLeft = width * 0.18;
      const gridRight = width * 0.98;
      const gridTop = height * 0.74;
      const gridBottom = height * 0.98;
      for (let gx = 0; gx <= 10; gx++) {
        const u = gx / 10;
        const topX = cx + (u - 0.5) * (gridRight - gridLeft) * 0.52;
        const botX = gridLeft + u * (gridRight - gridLeft);
        ctx.strokeStyle = `rgba(0, 217, 255, ${(0.04 + (1 - Math.abs(u - 0.5) * 2) * 0.08).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(topX, gridTop);
        ctx.lineTo(botX, gridBottom);
        ctx.stroke();
      }
      for (let gy = 0; gy <= 4; gy++) {
        const v = gy / 4;
        const yPos = gridTop + Math.pow(v, 1.35) * (gridBottom - gridTop);
        const span = 0.52 + v * 0.48;
        ctx.strokeStyle = `rgba(0, 217, 255, ${(0.05 + v * 0.08).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(cx - (gridRight - gridLeft) * 0.5 * span, yPos);
        ctx.lineTo(cx + (gridRight - gridLeft) * 0.5 * span, yPos);
        ctx.stroke();
      }

      for (let ad = 0; ad < ambientDust.length; ad++) {
        const dPt = ambientDust[ad];
        const dx = ((dPt.xRatio + t * dPt.vx) % 1) * width;
        const dy = ((((dPt.yRatio + t * dPt.vy) % 1) + 1) % 1) * height;
        const tw = 0.55 + 0.45 * Math.sin(t * dPt.twinkle + dPt.seed);
        ctx.fillStyle = `rgba(${dPt.hue}, ${(dPt.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, dx, dy, dPt.size);
        ctx.fill();
      }

      const glowGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 1.65);
      glowGrad.addColorStop(0, 'rgba(0, 217, 255, 0.22)');
      glowGrad.addColorStop(0.45, 'rgba(54, 123, 255, 0.10)');
      glowGrad.addColorStop(0.75, 'rgba(135, 107, 255, 0.05)');
      glowGrad.addColorStop(1, 'rgba(7, 12, 22, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      safeArc(ctx, cx, cy, scale * 1.65);
      ctx.fill();

      for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
        const rRad = scale * (ringIdx === 0 ? 1.18 : 1.38);
        const rTiltX = ringIdx === 0 ? 0.36 : -0.48;
        const rTiltZ = ringIdx === 0 ? 0.18 : -0.22;
        const rRot = t * (ringIdx === 0 ? 0.18 : -0.14);
        ctx.beginPath();
        for (let st = 0; st <= 60; st++) {
          const a = (st / 60) * Math.PI * 2 + rRot;
          const p3 = rot3D({ x: Math.cos(a) * rRad, y: Math.sin(a) * rRad, z: 0 }, rTiltX, 0, rTiltZ);
          const ps = 3.0 / Math.max(0.5, 3.0 - (p3.z / scale) * 0.45);
          if (st === 0) ctx.moveTo(cx + p3.x * ps, cy + p3.y * ps);
          else ctx.lineTo(cx + p3.x * ps, cy + p3.y * ps);
        }
        ctx.strokeStyle = ringIdx === 0 ? 'rgba(0, 217, 255, 0.24)' : 'rgba(135, 107, 255, 0.18)';
        ctx.lineWidth = ringIdx === 0 ? 1.0 : 0.85;
        ctx.stroke();

        for (let tk = 0; tk < 24; tk++) {
          const ta = (tk / 24) * Math.PI * 2 + rRot;
          const tickLen = tk % 6 === 0 ? 6 : 3;
          const pIn = rot3D({ x: Math.cos(ta) * (rRad - tickLen), y: Math.sin(ta) * (rRad - tickLen), z: 0 }, rTiltX, 0, rTiltZ);
          const pOut = rot3D({ x: Math.cos(ta) * (rRad + 1), y: Math.sin(ta) * (rRad + 1), z: 0 }, rTiltX, 0, rTiltZ);
          ctx.strokeStyle = tk % 6 === 0 ? 'rgba(115, 231, 255, 0.55)' : 'rgba(0, 217, 255, 0.22)';
          ctx.lineWidth = tk % 6 === 0 ? 1.1 : 0.7;
          ctx.beginPath();
          ctx.moveTo(cx + pIn.x, cy + pIn.y);
          ctx.lineTo(cx + pOut.x, cy + pOut.y);
          ctx.stroke();
        }
      }

      for (let os = 0; os < orbitSparks.length; os++) {
        const sp = orbitSparks[os];
        const ang = sp.ang + t * sp.speed;
        const p3 = rot3D({ x: Math.cos(ang) * sp.rad * scale, y: Math.sin(ang) * sp.rad * scale, z: 0 }, sp.tiltX, 0, sp.tiltZ);
        const ps = 2.8 / Math.max(0.5, 2.8 - (p3.z / scale) * 0.5);
        const twS = 0.5 + 0.5 * Math.sin(t * 2.8 + sp.seed);
        const sAlpha = Math.max(0.18, Math.min(0.9, (p3.z / scale + 1.1) * 0.42)) * twS;
        ctx.fillStyle = `rgba(${sp.hue}, ${sAlpha.toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, cx + p3.x * ps, cy + p3.y * ps, sp.size * ps * 0.85);
        ctx.fill();
      }

      const oRx = Math.sin(t * 0.24) * 0.35;
      const oRy = t * 0.28;
      const oProj = baseVerts.map((v) => {
        const r = rot3D(v, oRx, oRy, 0.12);
        const ps = 2.8 / Math.max(0.5, 2.8 - r.z);
        return { sx: cx + r.x * scale * ps, sy: cy + r.y * scale * ps, z: r.z, yNorm: r.y };
      });
      const scanY = Math.sin(t * 1.15) * 1.05;

      for (let e = 0; e < outerEdges.length; e++) {
        const vA = oProj[outerEdges[e][0]];
        const vB = oProj[outerEdges[e][1]];
        const scanBoost = Math.max(0, 1 - Math.abs((vA.yNorm + vB.yNorm) * 0.5 - scanY) * 3.5);
        const baseA = 0.18 + ((vA.z + vB.z) * 0.5 + 1) * 0.22 + scanBoost * 0.42;
        ctx.strokeStyle =
          scanBoost > 0.3
            ? `rgba(200, 248, 255, ${Math.min(0.95, baseA).toFixed(3)})`
            : `rgba(0, 217, 255, ${Math.min(0.85, baseA).toFixed(3)})`;
        ctx.lineWidth = 0.85 + scanBoost * 0.9;
        ctx.beginPath();
        ctx.moveTo(vA.sx, vA.sy);
        ctx.lineTo(vB.sx, vB.sy);
        ctx.stroke();
      }

      for (let ep = 0; ep < edgePackets.length; ep++) {
        const pkt = edgePackets[ep];
        pkt.progress = (pkt.progress + pkt.speed * dt) % 1;
        const [ea, eb] = outerEdges[pkt.edgeIdx];
        ctx.fillStyle = `rgba(${pkt.hue}, 0.95)`;
        ctx.beginPath();
        safeArc(
          ctx,
          oProj[ea].sx + (oProj[eb].sx - oProj[ea].sx) * pkt.progress,
          oProj[ea].sy + (oProj[eb].sy - oProj[ea].sy) * pkt.progress,
          2.0
        );
        ctx.fill();
      }

      for (let ov = 0; ov < oProj.length; ov++) {
        const op = oProj[ov];
        const sBoost = Math.max(0, 1 - Math.abs(op.yNorm - scanY) * 3.2);
        const vAlpha = Math.max(0.3, Math.min(0.98, (op.z + 1.1) * 0.42 + sBoost * 0.4));
        ctx.fillStyle = `rgba(220, 250, 255, ${vAlpha.toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, op.sx, op.sy, 2.1 + sBoost * 1.4);
        ctx.fill();
      }

      const dRx = -0.22 + Math.sin(t * 0.45) * 0.12;
      const dRy = Math.sin(t * 0.35) * 0.42;
      const dProj = docCorners.map((c) => {
        const r = rot3D(c, dRx, dRy, 0);
        const ps = 2.8 / Math.max(0.5, 2.8 - r.z);
        return { sx: cx + r.x * scale * 0.78 * ps, sy: cy + r.y * scale * 0.78 * ps };
      });
      ctx.beginPath();
      ctx.moveTo(dProj[0].sx, dProj[0].sy);
      ctx.lineTo(dProj[1].sx, dProj[1].sy);
      ctx.lineTo(dProj[2].sx, dProj[2].sy);
      ctx.lineTo(dProj[3].sx, dProj[3].sy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 217, 255, 0.08)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(115, 231, 255, 0.72)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      for (let dr = 0; dr < docRows.length; dr++) {
        const row = docRows[dr];
        const ra = rot3D(row.a, dRx, dRy, 0);
        const rb = rot3D(row.b, dRx, dRy, 0);
        const psa = 2.8 / Math.max(0.5, 2.8 - ra.z);
        const psb = 2.8 / Math.max(0.5, 2.8 - rb.z);
        const pulseBar = 0.45 + 0.45 * Math.sin(t * 2.5 - dr * 0.7);
        ctx.strokeStyle = row.highlight
          ? `rgba(0, 217, 255, ${pulseBar.toFixed(3)})`
          : `rgba(135, 107, 255, ${(pulseBar * 0.85).toFixed(3)})`;
        ctx.lineWidth = row.highlight ? 1.8 : 1.3;
        ctx.beginPath();
        ctx.moveTo(cx + ra.x * scale * 0.78 * psa, cy + ra.y * scale * 0.78 * psa);
        ctx.lineTo(cx + rb.x * scale * 0.78 * psb, cy + rb.y * scale * 0.78 * psb);
        ctx.stroke();
      }

      const iProj = innerVerts.map((v) => {
        const r = rot3D(v, -oRx * 1.4, -t * 0.55, 0.25);
        const ps = 2.8 / Math.max(0.5, 2.8 - r.z);
        return { sx: cx + r.x * scale * 0.36 * ps, sy: cy + r.y * scale * 0.36 * ps };
      });
      ctx.strokeStyle = 'rgba(135, 107, 255, 0.48)';
      ctx.lineWidth = 0.9;
      for (const [ia, ib] of innerEdges) {
        ctx.beginPath();
        ctx.moveTo(iProj[ia].sx, iProj[ia].sy);
        ctx.lineTo(iProj[ib].sx, iProj[ib].sy);
        ctx.stroke();
      }

      for (let m = 0; m < metricNodes.length; m++) {
        const mn = metricNodes[m];
        const ma = mn.ang + t * mn.speed;
        const mp = rot3D(
          { x: Math.cos(ma) * mn.rad * scale, y: Math.sin(ma) * mn.rad * scale, z: 0 },
          mn.tilt,
          0,
          mn.primary ? 0.18 : -0.22
        );
        const mps = 3.0 / Math.max(0.5, 3.0 - (mp.z / scale) * 0.45);
        const mx = cx + mp.x * mps;
        const my = cy + mp.y * mps;
        if (mn.primary) {
          ctx.strokeStyle = `rgba(0, 217, 255, ${(0.25 + 0.35 * Math.sin(t * 3 + mn.seed)).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(mx, my);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(115, 231, 255, 0.65)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          safeArc(ctx, mx, my, 5.2);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${mn.hue}, 0.92)`;
        ctx.beginPath();
        safeArc(ctx, mx, my, mn.primary ? 2.6 : 1.7);
        ctx.fill();
      }
    },
  };
}

// 17. Projects Hero: Multi-Pipeline Constellation & Orbital Registry Core
export function createProjectsConstellationRenderer(): StitchRenderer {
  const vortexPts: {
    ring: number;
    baseRad: number;
    angle: number;
    tiltY: number;
    rotAngle: number;
    speed: number;
    size: number;
    tone: 'white' | 'ice' | 'blue' | 'cyan';
  }[] = [];
  for (let rIdx = 0; rIdx < 6; rIdx++) {
    const ringRadius = 38 + rIdx * 16.5;
    const count = 85 + rIdx * 10;
    const tiltY = 0.46 + (rIdx % 3) * 0.14;
    const rotAngle = (rIdx - 2.5) * 0.28;
    for (let pIdx = 0; pIdx < count; pIdx++) {
      vortexPts.push({
        ring: rIdx,
        baseRad: ringRadius + Math.sin(rIdx * 17 + pIdx * 9) * 4.2,
        angle: (pIdx / count) * Math.PI * 2 + rIdx * 0.42,
        tiltY,
        rotAngle,
        speed: (0.18 + (6 - rIdx) * 0.045) * (rIdx % 2 === 0 ? 1 : -1),
        size: pIdx % 11 === 0 ? 2.1 : 1.05 + (pIdx % 3) * 0.35,
        tone: pIdx % 11 === 0 ? 'white' : rIdx % 3 === 0 ? 'ice' : pIdx % 4 === 0 ? 'blue' : 'cyan',
      });
    }
  }

  const corePlasma = Array.from({ length: 280 }, (_, cp) => {
    const u1 = (cp * 0.6180339) % 1;
    const u2 = (cp * 0.381966) % 1;
    return {
      ang: u1 * Math.PI * 2,
      rad: 10 + Math.sqrt(u2) * 38,
      speed: 0.45 + u2 * 0.85,
      size: 0.75 + (cp % 3) * 0.45,
      tone: (cp % 3 === 0 ? 'ice' : 'cyan') as 'ice' | 'cyan',
    };
  });

  const starPts = Array.from({ length: 380 }, (_, sp) => ({
    rx: (sp * 0.6180339) % 1,
    ry: (sp * 0.7548776) % 1,
    r: 0.55 + (sp % 4) * 0.32,
    phase: sp * 0.37,
    tone: (sp % 4 === 0 ? 'ice' : sp % 3 === 0 ? 'blue' : 'cyan') as 'ice' | 'blue' | 'cyan',
  }));

  const netNodes = Array.from({ length: 120 }, (_, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 120);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    return {
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.cos(phi),
      z: Math.sin(phi) * Math.sin(theta),
      tone: (i % 4 === 0 ? 'ice' : i % 3 === 0 ? 'blue' : 'cyan') as 'ice' | 'blue' | 'cyan',
    };
  });

  return {
    draw(ctx, { width, height, t }) {
      const cx = width * 0.68;
      const cy = height * 0.5;
      const scale = Math.max(0.65, Math.min(width / 460, height / 210, 1.35));

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let si = 0; si < starPts.length; si++) {
        const st = starPts[si];
        const sa = 0.16 + 0.44 * (0.5 + 0.5 * Math.sin(t * 2.1 + st.phase));
        ctx.fillStyle =
          st.tone === 'ice'
            ? `rgba(115, 231, 255, ${sa.toFixed(2)})`
            : st.tone === 'blue'
              ? `rgba(54, 123, 255, ${sa.toFixed(2)})`
              : `rgba(0, 217, 255, ${sa.toFixed(2)})`;
        ctx.beginPath();
        safeArc(ctx, st.rx * width, st.ry * height, st.r);
        ctx.fill();
      }

      for (let ray = 0; ray < 32; ray++) {
        const rAng = (ray / 32) * Math.PI * 2 + t * 0.08;
        const rayLen = (125 + Math.sin(ray * 3.1 + t * 0.9) * 34) * scale;
        const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(rAng) * rayLen, cy + Math.sin(rAng) * rayLen);
        grad.addColorStop(0, 'rgba(115, 231, 255, 0.24)');
        grad.addColorStop(0.35, 'rgba(0, 217, 255, 0.10)');
        grad.addColorStop(1, 'rgba(54, 123, 255, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5 + (ray % 3) * 0.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rAng) * 14 * scale, cy + Math.sin(rAng) * 14 * scale);
        ctx.lineTo(cx + Math.cos(rAng) * rayLen, cy + Math.sin(rAng) * rayLen);
        ctx.stroke();
      }

      const corona = ctx.createRadialGradient(cx, cy, 8 * scale, cx, cy, 118 * scale);
      corona.addColorStop(0, 'rgba(115, 231, 255, 0.62)');
      corona.addColorStop(0.24, 'rgba(0, 217, 255, 0.34)');
      corona.addColorStop(0.58, 'rgba(54, 123, 255, 0.11)');
      corona.addColorStop(1, 'rgba(3, 6, 13, 0)');
      ctx.fillStyle = corona;
      ctx.beginPath();
      safeArc(ctx, cx, cy, 118 * scale);
      ctx.fill();

      for (let vi = 0; vi < vortexPts.length; vi++) {
        const vp = vortexPts[vi];
        const a = vp.angle + t * vp.speed;
        const lx = Math.cos(a) * vp.baseRad * scale;
        const ly = Math.sin(a) * vp.baseRad * vp.tiltY * scale;
        const cosR = Math.cos(vp.rotAngle);
        const sinR = Math.sin(vp.rotAngle);
        const alpha = Math.max(0.18, Math.min(0.95, 0.85 - vp.ring * 0.08));
        ctx.fillStyle =
          vp.tone === 'white'
            ? `rgba(244, 246, 252, ${alpha.toFixed(2)})`
            : vp.tone === 'ice'
              ? `rgba(115, 231, 255, ${alpha.toFixed(2)})`
              : vp.tone === 'blue'
                ? `rgba(54, 123, 255, ${alpha.toFixed(2)})`
                : `rgba(0, 217, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        safeArc(ctx, cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR, vp.size);
        ctx.fill();
      }

      for (let cpi = 0; cpi < corePlasma.length; cpi++) {
        const cp = corePlasma[cpi];
        const ca = cp.ang + t * cp.speed;
        ctx.fillStyle = cp.tone === 'ice' ? 'rgba(191, 234, 255, 0.72)' : 'rgba(0, 217, 255, 0.72)';
        ctx.beginPath();
        safeArc(ctx, cx + Math.cos(ca) * cp.rad * scale, cy + Math.sin(ca) * cp.rad * 0.86 * scale, cp.size);
        ctx.fill();
      }

      const proj = netNodes.map((p) => {
        const rx = p.x * Math.cos(t * 0.3) - p.z * Math.sin(t * 0.3);
        const rz = p.x * Math.sin(t * 0.3) + p.z * Math.cos(t * 0.3);
        const persp = 2.6 / Math.max(0.5, 2.6 - rz);
        return { sx: cx + rx * 90 * scale * persp, sy: cy + p.y * 82 * scale * persp, rz, tone: p.tone };
      });
      for (let a = 0; a < proj.length; a++) {
        if (proj[a].rz < -0.15) continue;
        for (let b = a + 1; b < Math.min(a + 14, proj.length); b++) {
          if (proj[b].rz < -0.15) continue;
          const dx = proj[a].sx - proj[b].sx;
          const dy = proj[a].sy - proj[b].sy;
          if (dx * dx + dy * dy < 1450 * scale * scale) {
            ctx.strokeStyle = 'rgba(115, 231, 255, 0.24)';
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(proj[a].sx, proj[a].sy);
            ctx.lineTo(proj[b].sx, proj[b].sy);
            ctx.stroke();
          }
        }
      }
      for (const pt of proj) {
        const alpha = Math.max(0.25, Math.min(0.95, (pt.rz + 1.2) * 0.45));
        ctx.fillStyle =
          pt.tone === 'ice'
            ? `rgba(115, 231, 255, ${alpha.toFixed(2)})`
            : pt.tone === 'blue'
              ? `rgba(54, 123, 255, ${alpha.toFixed(2)})`
              : `rgba(0, 217, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        safeArc(ctx, pt.sx, pt.sy, 1.85);
        ctx.fill();
      }
      ctx.restore();
    },
  };
}

// 18. Login: Interactive 3D Neural Gateway & Multi-Layer Orbital Constellation
export function createAuthGatewayRenderer(): StitchRenderer {
  const rand = createSeededRand(9001);
  const pickColor = () => {
    const r = rand();
    if (r < 0.54) return 'rgba(0, 217, 255,';
    if (r < 0.8) return 'rgba(115, 231, 255,';
    if (r < 0.93) return 'rgba(54, 123, 255,';
    return 'rgba(135, 107, 255,';
  };

  const PARTICLE_COUNT = 2000;
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    let role: 'core' | 'ringA' | 'ringB' | 'spiral' | 'dust' = 'dust';
    if (i < 680) role = 'core';
    else if (i < 1000) role = 'ringA';
    else if (i < 1280) role = 'ringB';
    else if (i < 1640) role = 'spiral';

    return {
      role,
      theta: rand() * Math.PI * 2,
      phi: Math.acos(rand() * 2 - 1),
      arm: i % 5,
      radius:
        role === 'core'
          ? 125 + (rand() - 0.5) * 44
          : role === 'ringA'
            ? 220 + (rand() - 0.5) * 28
            : role === 'ringB'
              ? 275 + (rand() - 0.5) * 34
              : 110 + rand() * 310,
      progress: rand(),
      xFrac: rand(),
      yFrac: rand(),
      vx: (rand() - 0.5) * 0.014,
      vy: (rand() - 0.5) * 0.014,
      speed:
        role === 'ringA'
          ? 0.2 + rand() * 0.22
          : role === 'ringB'
            ? -(0.16 + rand() * 0.19)
            : role === 'spiral'
              ? 0.15 + rand() * 0.18
              : 0.1 + rand() * 0.18,
      size: role === 'dust' ? 0.65 + rand() * 1.45 : role === 'spiral' ? 0.9 + rand() * 1.7 : 0.95 + rand() * 1.85,
      alpha: role === 'dust' ? 0.2 + rand() * 0.48 : 0.36 + rand() * 0.58,
      twinklePhase: rand() * Math.PI * 2,
      color: pickColor(),
    };
  });

  const pulseWaves = [{ phase: 0.0 }, { phase: 0.5 }];
  const mouse = { x: 0.3, y: 0.5 };

  return {
    draw(ctx, { width, height, t, dt, pointer }) {
      const lerp = Math.min(1, dt * 4.5);
      mouse.x += ((pointer.active ? pointer.normX : 0.3) - mouse.x) * lerp;
      mouse.y += ((pointer.active ? pointer.normY : 0.5) - mouse.y) * lerp;

      const cx = width >= 1024 ? width * 0.3 : width * 0.5;
      const cy = height * 0.48;
      const parallaxX = (mouse.x - 0.5) * 34;
      const parallaxY = (mouse.y - 0.5) * 26;
      const centerX = cx + parallaxX;
      const centerY = cy + parallaxY;

      const coreGlow = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, 290);
      coreGlow.addColorStop(0, 'rgba(0, 217, 255, 0.16)');
      coreGlow.addColorStop(0.38, 'rgba(54, 123, 255, 0.07)');
      coreGlow.addColorStop(1, 'rgba(3, 6, 13, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      safeArc(ctx, centerX, centerY, 290);
      ctx.fill();

      for (let w = 0; w < pulseWaves.length; w++) {
        const waveProg = (t * 0.22 + pulseWaves[w].phase) % 1;
        const waveR = 90 + waveProg * 280;
        ctx.strokeStyle = `rgba(0, 217, 255, ${((1 - waveProg) * 0.16).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        safeArc(ctx, centerX, centerY, waveR);
        ctx.stroke();
      }

      const rotY = t * 0.3 + (mouse.x - 0.5) * 0.4;
      const rotX = 0.42 + Math.sin(t * 0.22) * 0.16 + (mouse.y - 0.5) * 0.28;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projectedNodes: { x: number; y: number }[] = [];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.role === 'dust') {
          p.xFrac = (p.xFrac + p.vx * dt + 1) % 1;
          p.yFrac = (p.yFrac + p.vy * dt + 1) % 1;
          const sx = p.xFrac * width + parallaxX * 0.25;
          const sy = p.yFrac * height + parallaxY * 0.25;
          const twinkle = 0.55 + 0.45 * Math.sin(t * 2.8 + p.twinklePhase);
          ctx.fillStyle = `${p.color}${(p.alpha * twinkle).toFixed(3)})`;
          ctx.beginPath();
          safeArc(ctx, sx, sy, p.size);
          ctx.fill();
          continue;
        }

        p.theta += p.speed * dt;
        let x3 = 0;
        let y3 = 0;
        let z3 = 0;

        if (p.role === 'ringA') {
          const r = p.radius + Math.sin(p.theta * 4 + t * 2.2) * 14;
          const rx0 = r * Math.cos(p.theta);
          const rz0 = r * Math.sin(p.theta);
          const ry0 = Math.sin(p.theta * 2 - t) * 20;
          x3 = rx0;
          y3 = ry0 * Math.cos(0.38) - rz0 * Math.sin(0.38);
          z3 = ry0 * Math.sin(0.38) + rz0 * Math.cos(0.38);
        } else if (p.role === 'ringB') {
          const r = p.radius + Math.cos(p.theta * 3 - t * 1.9) * 16;
          const rx0 = r * Math.cos(p.theta);
          const rz0 = r * Math.sin(p.theta);
          const ry0 = Math.cos(p.theta * 2 + t) * 22;
          x3 = rx0 * Math.cos(-0.48) - ry0 * Math.sin(-0.48);
          y3 = rx0 * Math.sin(-0.48) + ry0 * Math.cos(-0.48);
          z3 = rz0;
        } else if (p.role === 'spiral') {
          p.progress = (p.progress + 0.14 * dt) % 1;
          const spiralR = 420 * (1 - p.progress) + 75;
          const spiralAngle = p.arm * ((Math.PI * 2) / 5) + p.progress * Math.PI * 2.6 + t * 0.45;
          x3 = spiralR * Math.cos(spiralAngle);
          z3 = spiralR * Math.sin(spiralAngle);
          y3 = Math.sin(p.progress * Math.PI * 3 + t * 1.5) * 48 * (1 - p.progress * 0.5);
        } else {
          const r = p.radius * (1 + 0.055 * Math.sin(t * 2.1 + p.phi * 4));
          const sinPhi = Math.sin(p.phi);
          x3 = r * sinPhi * Math.cos(p.theta);
          y3 = r * Math.cos(p.phi);
          z3 = r * sinPhi * Math.sin(p.theta);
        }

        const rx = x3 * cosY - z3 * sinY;
        const rz = x3 * sinY + z3 * cosY;
        const ry = y3 * cosX - rz * sinX;
        const rz2 = y3 * sinX + rz * cosX;
        const perspective = 640 / Math.max(80, 640 + rz2);
        if (perspective <= 0.1) continue;
        const sx = centerX + rx * perspective;
        const sy = centerY + ry * perspective;
        if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue;

        const depthAlpha = Math.max(0.14, Math.min(1, (rz2 + 340) / 600));
        const twinkle = 0.7 + 0.3 * Math.sin(t * 2.6 + p.twinklePhase);
        ctx.fillStyle = `${p.color}${Math.min(0.96, p.alpha * depthAlpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, sx, sy, p.size * perspective);
        ctx.fill();

        if (p.role === 'core' && i % 16 === 0 && rz2 > -50 && projectedNodes.length < 36) {
          projectedNodes.push({ x: sx, y: sy });
        }
      }

      ctx.lineWidth = 0.75;
      for (let a = 0; a < projectedNodes.length; a++) {
        for (let b = a + 1; b < projectedNodes.length; b++) {
          const dx = projectedNodes[a].x - projectedNodes[b].x;
          const dy = projectedNodes[a].y - projectedNodes[b].y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 7600) {
            ctx.strokeStyle = `rgba(0, 217, 255, ${((1 - distSq / 7600) * 0.25).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(projectedNodes[a].x, projectedNodes[a].y);
            ctx.lineTo(projectedNodes[b].x, projectedNodes[b].y);
            ctx.stroke();
          }
        }
      }
    },
  };
}
