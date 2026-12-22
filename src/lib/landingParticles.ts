export interface StoryStage {
  a?: number;
  b?: number;
  bs?: [number, number];
  k: string;
  t: string;
  d: string;
  m?: number;
  mb?: number;
  hide?: boolean;
}

export const TAU = 6.283185307179586;
export const Z0 = -33;
export const TILT = -0.28;
export const CA = Math.cos(TILT);
export const SA = Math.sin(TILT);
export const CZ = -34.5;
export const CY = 0.55;
export const ZX = [-10.5, -3.5, 3.5, 10.5] as const;
export const BC: [number, number, number] = [0, 0.3, CZ];
export const BS = 1.45;
export const BYAW = -1.3;
export const BPIT = 0.22;
const bcy = Math.cos(BYAW);
const bsy = Math.sin(BYAW);
const bcp = Math.cos(BPIT);
const bsp = Math.sin(BPIT);

export const H8 = [2.2, 1.4, 3.0, 1.9, 2.6, 1.1, 2.4, 1.7];
export const SER = [0.3, 0.5, 0.4, 0.9, 0.8, 1.2, 1, 1.5, 1.4, 1.9, 1.7, 2.3];

export const BD = 0.16;
export const LL = 1 + BD;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const windowFade = (a: number, b: number, c: number, d: number, x: number) =>
  smooth(a, b, x) * (1 - smooth(c, d, x));

export const mulberry = (seed: number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const remapG = (G: number): [number, number] => {
  const o = G * LL;
  if (o < 0.65) return [o, -1];
  if (o < 0.65 + BD) return [0.65, (o - 0.65) / BD];
  return [o - BD, -1];
};

export const toGlobal = (o: number) => (o <= 0.65 ? o / LL : (o + BD) / LL);

const P2: StoryStage[] = [
  {
    a: 0,
    b: 0.08,
    k: 'DATAMIND',
    t: 'YOUR DATA.\nYOUR INTELLIGENCE.',
    d: 'Transform raw datasets into meaningful insights with your personal AI data scientist.',
    m: 0,
  },
  {
    a: 0.11,
    b: 0.29,
    k: '01 · THE DATA UNIVERSE',
    t: 'ENTER THE WORLD OF DATA.',
    d: 'Every dataset is a universe of rows, columns and hidden patterns.',
    m: 0.2,
  },
  {
    a: 0.33,
    b: 0.445,
    k: '02 · RAW DATA',
    t: 'EVERY INSIGHT STARTS WITH RAW DATA.',
    d: 'A sample customer table with seven columns. Illustrative demo data.',
    m: 0.39,
  },
  {
    a: 0.465,
    b: 0.595,
    k: '03 · DATA QUALITY',
    t: 'DATA QUALITY ISSUES IDENTIFIED.',
    d: 'Missing values, duplicate records, inconsistent formats and outliers are flagged. Demo values.',
    m: 0.53,
  },
  {
    a: 0.62,
    b: 0.77,
    k: '04 · CLEANING',
    t: 'TURN CHAOS INTO CLARITY.',
    d: 'Cells are filled, duplicates removed and every value aligned into one consistent structure.',
    m: 0.69,
  },
  {
    a: 0.81,
    b: 0.95,
    k: '05 · ANALYSIS',
    t: 'FIND THE PATTERN.',
    d: 'Charts emerge from the cleaned data. Sample values, for illustration only.',
    m: 0.88,
  },
].map((s) => ({
  ...s,
  a: (s.a ?? 0) * 0.55,
  b: (s.b ?? 0) * 0.55,
  m: (s.m ?? 0) * 0.55,
}));

export const STAGES: StoryStage[] = [
  ...P2,
  {
    a: 0.565,
    b: 0.645,
    k: '06 · THE INTELLIGENCE CORE',
    t: 'NOW, LET INTELLIGENCE TAKE OVER.',
    d: 'From understanding your data to discovering what it can tell you next.',
    m: 0.6,
  },
  {
    bs: [0.03, 0.52],
    k: '07 · NEURAL INTELLIGENCE',
    t: 'HUMAN NEURAL\nINTELLIGENCE',
    d: 'Inspired by the interconnected architecture of human intelligence.',
    mb: 0.28,
  },
  {
    bs: [0.6, 0.97],
    k: '07 · NEURAL INTELLIGENCE',
    t: 'FROM DATA TO\nINTELLIGENCE',
    d: 'Transforming information into meaningful intelligence.',
    mb: 0.8,
  },
  {
    a: 0.665,
    b: 0.755,
    k: '08 · MACHINE LEARNING',
    t: 'LEARN FROM EVERY PATTERN.',
    d: 'Machine learning turns historical data into predictive possibilities.',
    m: 0.7,
  },
  {
    a: 0.775,
    b: 0.86,
    k: '09 · PREDICTION',
    t: 'FROM DATA TO DECISIONS.',
    d: 'Discover what your data can predict.',
    m: 0.81,
  },
  {
    a: 0.87,
    b: 0.93,
    k: '10 · AI ASSISTANT',
    t: 'ASK. EXPLORE. UNDERSTAND.',
    d: 'Your data deserves more than dashboards. Give it a conversation.',
    m: 0.9,
  },
  {
    a: 0.935,
    b: 0.978,
    k: '11 · THE PRODUCT',
    t: '',
    d: '',
    hide: true,
    m: 0.955,
  },
  {
    a: 0.985,
    b: 1.01,
    k: 'GET STARTED',
    t: 'YOUR DATA.\nYOUR INTELLIGENCE.',
    d: 'Start transforming your datasets into meaningful insights with DataMind.',
    m: 1,
  },
];

export const STAGE_ANCHORS = STAGES.map((s) =>
  s.bs ? (0.65 + BD * (s.mb ?? 0)) / LL : toGlobal(s.m ?? 0),
);
export const LAST_STAGE = STAGES.length - 1;

export type Keyframe = [number, [number, number, number], [number, number, number]];

export const KF: Keyframe[] = [
  [0, [0, 0, 6.8], [0, 0.2, 0]],
  [0.055, [0, 0.3, 4.2], [0, 0, -8]],
  [0.165, [0, 0, -20], [0, 0, -33]],
  [0.2475, [0.5, 0.15, -26.2], [0, 0, -33]],
  [0.33, [-0.2, 0.1, -26.5], [0, 0, -33]],
  [0.429, [0, 0, -26], [0, 0, -33]],
  [0.5225, [0, 0.4, -20.5], [0, 0.4, -34]],
  [0.55, [0, 0.5, -16], [0, 0.8, -36]],
  [0.6, [1.6, 0.7, -24], [0, 0.3, -34.5]],
  [0.65, [-2.2, 0.5, -27.5], [0, 0.2, -34.5]],
  [0.67, [-9.5, 0.4, -26], [-10.5, -0.2, -34.5]],
  [0.682, [-9.5, 0.4, -26], [-10.5, -0.2, -34.5]],
  [0.697, [-3, 0.4, -26], [-3.5, -0.2, -34.5]],
  [0.708, [-3, 0.4, -26], [-3.5, -0.2, -34.5]],
  [0.722, [4, 0.4, -26], [3.5, -0.2, -34.5]],
  [0.733, [4, 0.4, -26], [3.5, -0.2, -34.5]],
  [0.746, [10, 0.5, -26], [10.5, -0.2, -34.5]],
  [0.757, [10, 0.5, -26], [10.5, -0.2, -34.5]],
  [0.785, [0, 0.8, -20], [0, 0, -34.5]],
  [0.83, [0, 0.8, -20], [0, 0, -34.5]],
  [0.86, [2, 0.6, -22], [1.8, 0, -34.5]],
  [0.885, [0, 0.4, -23], [0, 0.2, -34.5]],
  [0.93, [0, 0.4, -23], [0, 0.2, -34.5]],
  [0.96, [0, 0.5, -19], [0, 0.2, -40]],
  [0.975, [0, 0.5, -19], [0, 0.2, -40]],
  [0.99, [0, 0.4, -21], [0, 0.9, -34.5]],
  [1, [0, 0.4, -21], [0, 0.9, -34.5]],
];

export const BK: Keyframe[] = [
  [0, [-2.2, 0.5, -27.5], [0, 0.2, -34.5]],
  [0.4, [-1.8, 1.1, -27], [0, 0.3, -34.5]],
  [0.75, [1.2, 1, -26.6], [0, 0.3, -34.5]],
  [1, [2.4, 0.8, -26.8], [0, 0.3, -34.5]],
];

export const KF2: Keyframe[] = KF.map((k) => (k[0] === 0.65 ? [0.65, BK[3][1], BK[3][2]] : k));

export function cellXYZ(c: number, r: number, o: number[], dx: number, dy: number, dz: number) {
  const x = -3 + c + dx;
  o[0] = x * CA + dz * SA;
  o[1] = 2 - r * 0.17 + dy;
  o[2] = -x * SA + dz * CA + Z0;
}

export const bxf = (x: number, y: number, z: number, o: number[]) => {
  const sx = x * BS;
  const sy = y * BS;
  const sz = z * BS;
  const x1 = sx * bcy + sz * bsy;
  const z1 = -sx * bsy + sz * bcy;
  o[0] = BC[0] + x1;
  o[1] = BC[1] + sy * bcp - z1 * bsp;
  o[2] = BC[2] + sy * bsp + z1 * bcp;
};

export const bfield = (ex: number, ey: number, ez: number) =>
  Math.sin(8 * ex + 3 * Math.sin(5 * ey + 2 * ez)) +
  Math.sin(8 * ey + 3 * Math.sin(5 * ez + 2 * ex)) +
  Math.sin(8 * ez + 3 * Math.sin(5 * ex + 2 * ey));

export const bsurf = (h: number, a: number, c: number, o: number[]) => {
  const s = Math.sqrt(Math.max(0, 1 - c * c));
  const ex = s * Math.cos(a);
  const ey = c;
  const ez = s * Math.sin(a);
  const k = 1 - 0.2 * smooth(-0.2, -1.75, 1.75 * ez);
  let X = h * 0.66 * k + 0.7 * k * ex;
  let Y = 0.12 + ey * (1 + 0.08 * smooth(0, 1, ez));
  const Z = 1.75 * ez;
  const t = Math.exp(-Math.pow((Z - 0.1) / 0.7, 2)) * Math.max(0, -ey - 0.05);
  Y -= 0.38 * t;
  X += h * 0.2 * t;
  const G = Math.exp(-Math.pow((ey + 0.05) / 0.09, 2)) * Math.exp(-Math.pow((Z - 0.4) / 0.8, 2));
  X -= h * 0.09 * G * Math.abs(ex);
  const D =
    0.09 * Math.sin(10 * ex + 4 * Math.sin(7 * ey + 2.1 * ez)) * Math.sin(9 * ez + 3 * Math.cos(6 * ex)) +
    0.045 * Math.sin(16 * ey + 6 * Math.sin(8 * ez + ex));
  o[0] = X + ex * D * 0.8;
  o[1] = Y + ey * D;
  o[2] = Z + ez * D * 1.1;
};

export interface ParticleBuffers {
  N: number;
  R5: Float32Array;
  TY: Uint8Array;
  BF: Float32Array;
  DZ: Float32Array;
  DZE: Float32Array;
  DF: Float32Array;
  DW: Float32Array;
  DD: Float32Array;
  shapes: Float32Array[];
  aR: Float32Array;
  aT: Float32Array;
  aP: Float32Array;
  aG: Float32Array;
  aQ: Float32Array;
  aK: Float32Array;
  aZ: Float32Array;
}

export function buildParticleBuffers(mobile: boolean): ParticleBuffers {
  const N = mobile ? 8000 : (navigator.hardwareConcurrency || 8) <= 4 ? 12000 : 18000;
  const rnd = mulberry(20260101);
  const R5 = new Float32Array(N * 5);
  for (let i = 0; i < N * 5; i++) R5[i] = rnd();

  const ROWS = 24;
  const COLS = 7;
  const MC: [number, number][] = [
    [3, 1], [3, 4], [6, 2], [8, 5], [9, 0], [13, 3], [14, 6],
    [15, 1], [16, 4], [19, 2], [20, 5], [21, 0], [22, 3], [7, 4],
  ];
  const OC: [number, number][] = [
    [2, 2], [5, 3], [8, 3], [10, 2], [13, 2], [14, 3], [18, 3], [19, 3], [21, 3], [23, 2],
  ];
  const FC: [number, number][] = [
    [1, 4], [5, 1], [7, 6], [9, 4], [12, 5], [15, 6], [17, 0], [18, 5], [20, 1], [22, 6],
  ];
  const DR = [4, 11, 17];
  const bad = new Set([...MC, ...OC, ...FC].map(([r, c]) => r * 8 + c));
  const NC: [number, number][] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!bad.has(r * 8 + c)) NC.push([r, c]);
    }
  }

  const TY = new Uint8Array(N);
  const CR = new Uint8Array(N);
  const CC = new Uint8Array(N);
  {
    let n = 0;
    const put = (t: number, r: number, c: number, k: number) => {
      for (let j = 0; j < k && n < N; j++) {
        TY[n] = t;
        CR[n] = r;
        CC[n] = c;
        n++;
      }
    };
    MC.forEach(([r, c]) => put(1, r, c, 36));
    DR.forEach((r) => {
      for (let c = 0; c < COLS; c++) put(2, r, c, 22);
    });
    OC.forEach(([r, c]) => put(3, r, c, 22));
    FC.forEach(([r, c]) => put(4, r, c, 22));
    for (; n < N; n++) {
      const q = NC[(R5[n * 5 + 4] * NC.length) | 0];
      TY[n] = 0;
      CR[n] = q[0];
      CC[n] = q[1];
    }
  }

  const lv = (v: number) => (((v * 3) | 0) / 3 - 0.33) * 0.05;
  const rs0 = (r: number) => Math.sin(r * 12.9) * 0.28;
  const NODE: [number, number][] = [];
  const EDG: [number, number][] = [];
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU;
    NODE.push([Math.cos(a) * 1.4, 2.5 + Math.sin(a) * 0.85]);
  }
  for (let k = 0; k < 9; k++) EDG.push([k, (k + 1) % 9], [k, (k + 3) % 9]);
  const ser = (x: number) => {
    const t = ((x + 1.6) / 3.6) * 11;
    const i = Math.min(10, t | 0);
    const f = t - i;
    return -1.1 + (SER[i] + (SER[i + 1] - SER[i]) * f) * 0.8;
  };

  type ShapeFn = (
    i: number,
    o: number[],
    u: number,
    v: number,
    w: number,
    p4: number,
    p5: number,
  ) => void;

  const SH: ShapeFn[] = [
    (_i, o, u, v, w) => {
      o[0] = (u - 0.5) * 18;
      o[1] = (v - 0.5) * 12;
      o[2] = (w - 0.5) * 10 - 2;
    },
    (_i, o, u, v, w) => {
      const uu = 2 * u - 1;
      const a = v * TAU;
      const s = Math.sqrt(Math.max(0, 1 - uu * uu));
      const r = 2.1 + (w - 0.5) * 0.1;
      o[0] = r * s * Math.cos(a);
      o[1] = r * uu;
      o[2] = r * s * Math.sin(a);
    },
    (_i, o, u, v, w, p4) => {
      const H = 2.4 + (v - 0.5) * 0.12;
      let s: number;
      if (p4 < 0.55) {
        s = u * 4;
        o[2] = 3.5 - ((w * 60) | 0) * 0.78;
      } else {
        s = (((u * 32) | 0) / 32) * 4;
        o[2] = 3.5 - w * 46.8;
      }
      const sd = s | 0;
      const t = s - sd;
      if (sd === 0) {
        o[0] = -H + 2 * H * t;
        o[1] = H;
      } else if (sd === 1) {
        o[0] = H;
        o[1] = H - 2 * H * t;
      } else if (sd === 2) {
        o[0] = H - 2 * H * t;
        o[1] = -H;
      } else {
        o[0] = -H;
        o[1] = -H + 2 * H * t;
      }
    },
    (i, o, u, v, w, p4, p5) => {
      const t = TY[i];
      const r = CR[i];
      const c = CC[i];
      if (t === 0) {
        const ch = p4 < 0.12 ? 2.2 : 0.14;
        cellXYZ(
          c,
          r,
          o,
          (u - 0.5) * 0.7 + rs0(r) + (w - 0.5) * ch,
          lv(v) + (p5 - 0.5) * ch * 0.8,
          (v - 0.5) * (0.5 + (p4 < 0.12 ? 2.5 : 0)),
        );
      } else if (t === 1) {
        const s = u * 4;
        let x: number;
        let y: number;
        if (s < 1) {
          x = -0.4 + 0.8 * s;
          y = 0.08;
        } else if (s < 2) {
          x = 0.4;
          y = 0.08 - 0.16 * (s - 1);
        } else if (s < 3) {
          x = 0.4 - 0.8 * (s - 2);
          y = -0.08;
        } else {
          x = -0.4;
          y = -0.08 + 0.16 * (s - 3);
        }
        cellXYZ(c, r, o, x, y, (w - 0.5) * 0.06);
      } else if (t === 2) {
        cellXYZ(c, r, o, (u - 0.5) * 0.7 + rs0(r) + 0.06, lv(v) + 0.04, 0.38);
      } else if (t === 3) {
        cellXYZ(c, r, o, (u - 0.5) * 0.5, lv(v) + 0.5 + (v - 0.5) * 0.3, 1.8 + w * 0.6);
      } else {
        cellXYZ(c, r, o, (p5 > 0.5 ? 0.3 : -0.3) + (u - 0.5) * 0.5, (v - 0.5) * 0.2, (w - 0.5) * 0.2);
      }
    },
    (i, o, u, v, w) => {
      const t = TY[i];
      const r = CR[i];
      const c = CC[i];
      if (t === 2) {
        o[0] = 7 + u * 2.2;
        o[1] = 2 - r * 0.17 + lv(v);
        o[2] = Z0 + (w - 0.5) * 0.6;
      } else {
        cellXYZ(c, r, o, (u - 0.5) * 0.7, lv(v), 0);
      }
    },
    (i, o, u, v, w, p4, p5) => {
      const q = i % 100;
      o[2] = Z0 + (w - 0.5) * 0.12;
      if (q < 30) {
        const k = (p4 * 8) | 0;
        o[0] = -6.4 + k * 0.52 + u * 0.38;
        o[1] = -1.7 + v * H8[k] * 0.9;
        o[2] = Z0 + (w - 0.5) * 0.35;
      } else if (q < 48) {
        o[0] = -1.6 + u * 3.6;
        o[1] = p5 < 0.25 ? -1.7 + v * (ser(o[0]) + 1.7) : ser(o[0]) + (v - 0.5) * 0.05;
      } else if (q < 70) {
        o[0] = 2.5 + u * 3.6;
        const g = 2.2 * Math.exp(-Math.pow((o[0] - 4.3) / 0.8, 2) / 2);
        o[1] = p5 < 0.5 ? -1.7 + g + (v - 0.5) * 0.05 : -1.7 + v * g;
      } else if (q < 92) {
        if (p5 < 0.4) {
          const n = NODE[(p4 * 9) | 0];
          o[0] = n[0] + (u - 0.5) * 0.25;
          o[1] = n[1] + (v - 0.5) * 0.25;
          o[2] = Z0 + (w - 0.5) * 0.25;
        } else {
          const e = EDG[(p4 * 18) | 0];
          const a = NODE[e[0]];
          const b = NODE[e[1]];
          o[0] = a[0] + (b[0] - a[0]) * u;
          o[1] = a[1] + (b[1] - a[1]) * u + (v - 0.5) * 0.04;
        }
      } else {
        const uu = 2 * u - 1;
        const a = v * TAU;
        const s = Math.sqrt(Math.max(0, 1 - uu * uu));
        o[0] = 0.55 * s * Math.cos(a);
        o[1] = 0.55 + 0.55 * uu;
        o[2] = Z0 - 1.5 + 0.55 * s * Math.sin(a);
      }
    },
  ];

  const NS = mulberry(99);
  const NNODE = mobile ? 120 : 240;
  const NP: [number, number, number][] = [];
  for (let k = 0; k < NNODE; k++) {
    const u = NS();
    const v = NS();
    const w = NS();
    const r = 2.6 * (0.3 + 0.7 * Math.cbrt(u));
    const a = v * TAU;
    const c = 2 * w - 1;
    const s = Math.sqrt(Math.max(0, 1 - c * c));
    NP.push([
      r * s * Math.cos(a) * (1 + 0.18 * Math.sin(c * 5 + a)),
      r * c * (1 + 0.12 * Math.cos(a * 3)),
      r * s * Math.sin(a) * (1 + 0.18 * Math.cos(c * 4)),
    ]);
  }
  const NE: [number, number][] = [];
  {
    const seen = new Set<number>();
    for (let a = 0; a < NNODE; a++) {
      const d = NP.map((q, b) => [
        (q[0] - NP[a][0]) ** 2 + (q[1] - NP[a][1]) ** 2 + (q[2] - NP[a][2]) ** 2,
        b,
      ]).sort((x, y) => x[0] - y[0]);
      for (let j = 1; j <= 2; j++) {
        const b = d[j][1];
        const key = a < b ? a * 1000 + b : b * 1000 + a;
        if (!seen.has(key)) {
          seen.add(key);
          NE.push([a, b]);
        }
      }
    }
  }

  const nnShape =
    (cx: number, cy: number, cz: number, sc: number, st: boolean): ShapeFn =>
    (_i, o, u, v, w, p4, p5) => {
      if (p5 < 0.18) {
        const n = NP[(p4 * NNODE) | 0];
        o[0] = n[0] + (u - 0.5) * 0.22;
        o[1] = n[1] + (v - 0.5) * 0.22;
        o[2] = n[2] + (w - 0.5) * 0.22;
      } else if (p5 < (st ? 0.84 : 1.01)) {
        const e = NE[(p4 * NE.length) | 0];
        const a = NP[e[0]];
        const b = NP[e[1]];
        const bow = Math.sin(Math.PI * u) * 0.18 * (v - 0.5);
        o[0] = a[0] + (b[0] - a[0]) * u + bow;
        o[1] = a[1] + (b[1] - a[1]) * u + bow * 0.6;
        o[2] = a[2] + (b[2] - a[2]) * u + (w - 0.5) * 0.03;
      } else {
        const aa = v * TAU;
        const cc = 2 * w - 1;
        const ss = Math.sqrt(Math.max(0, 1 - cc * cc));
        const r = 3 + u * 8;
        o[0] = r * ss * Math.cos(aa);
        o[1] = r * cc;
        o[2] = r * ss * Math.sin(aa);
      }
      o[0] = cx + o[0] * sc;
      o[1] = cy + o[1] * sc;
      o[2] = cz + o[2] * sc;
    };

  const nn6 = nnShape(0, CY, CZ, 1, true);
  const nn8 = nnShape(0, CY, CZ, 0.75, false);
  const nn10 = nnShape(-4.6, 0.3, CZ, 0.8, false);
  const nn11 = nnShape(0, 0.3, CZ - 6, 0.9, true);
  const nn12 = nnShape(0, 0.9, CZ - 2.5, 0.4, false);

  const LYN = [4, 6, 6, 3];
  const lyp = (x0: number, L: number, j: number): [number, number] => [
    x0 - 1.8 + L * 1.2,
    (j - (LYN[L] - 1) / 2) * 0.55,
  ];
  const sph = (c: [number, number, number], r: number, u: number, v: number, w: number, o: number[]) => {
    const a = v * TAU;
    const cc = 2 * w - 1;
    const ss = Math.sqrt(Math.max(0, 1 - cc * cc));
    o[0] = c[0] + r * ss * Math.cos(a);
    o[1] = c[1] + r * cc;
    o[2] = c[2] + r * ss * Math.sin(a);
  };

  SH.push(
    nn6,
    (i, o, u, v, w, p4, p5) => {
      const q = i % 100;
      const z = (q / 25) | 0;
      const x0 = ZX[z];
      if (z === 0) {
        const k = (p4 * 4) | 0;
        o[0] = x0 + (k - 1.5) * 0.95 + (u - 0.5) * 0.5;
        o[1] = -1.5 + (((v * 14) | 0) / 14) * 3.1 + (w - 0.5) * 0.04;
        o[2] = CZ + (p5 - 0.5) * 0.15;
      } else if (z === 1) {
        if (u < 0.5) {
          const L = (p4 * 4) | 0;
          const n = lyp(x0, L, (p5 * LYN[L]) | 0);
          o[0] = n[0] + (v - 0.5) * 0.14;
          o[1] = n[1] + (w - 0.5) * 0.14;
          o[2] = CZ + (u - 0.2) * 0.3;
        } else {
          const l = (p4 * 3) | 0;
          const a = lyp(x0, l, (v * LYN[l]) | 0);
          const b = lyp(x0, l + 1, (w * LYN[l + 1]) | 0);
          o[0] = a[0] + (b[0] - a[0]) * p5;
          o[1] = a[1] + (b[1] - a[1]) * p5;
          o[2] = CZ + (u - 0.5) * 0.1;
        }
      } else if (z === 2) {
        if (p4 > 0.93) {
          if (p4 < 0.965) {
            o[0] = x0 - 1.7 + u * 3.4;
            o[1] = -1.5;
          } else {
            o[0] = x0 - 1.7;
            o[1] = -1.5 + u * 3.4;
          }
          o[2] = CZ;
        } else if (p4 > 0.9) {
          o[0] = x0 - 1.7 + u * 3.4;
          o[1] = -1.5 + u * 3.4;
          o[2] = CZ;
        } else {
          const ax = u * 3.2;
          const er = p5 > 0.82 ? (v - 0.5) * 1.2 + (v > 0.5 ? 0.55 : -0.55) : (v - 0.5) * 0.5;
          o[0] = x0 - 1.6 + ax;
          o[1] = Math.max(-1.5, Math.min(1.9, -1.5 + ax + er));
          o[2] = CZ + (w - 0.5) * 0.2;
        }
      } else {
        const c: [number, number, number, number] =
          q < 88 ? [x0, 0.1, CZ + 1.2, 1.15] : q < 94 ? [x0 - 2.4, 0.9, CZ - 2.2, 0.65] : [x0 + 2.4, -0.6, CZ - 3, 0.65];
        sph([c[0], c[1], c[2]], c[3] * (p5 < 0.7 ? 1 : 0.4 + 0.6 * u), u, v, w, o);
      }
    },
    (i, o, u, v, w, p4, p5) => {
      const q = i % 100;
      if (q < 45) {
        const col = (p4 * 6) | 0;
        o[0] = -8.8 + col * 0.75 + (u - 0.5) * 0.5;
        o[1] = -1.6 + ((v * 20) | 0) * 0.16 + (w - 0.5) * 0.03;
        o[2] = CZ + (p5 - 0.5) * 0.1;
      } else if (q < 75) {
        nn8(i, o, u, v, w, p4, p5);
      } else {
        o[0] = (u - 0.5) * 0.5;
        o[1] = CY + (v - 0.5) * 0.5;
        o[2] = CZ + (w - 0.5) * 0.5;
      }
    },
    (i, o, u, v, w, p4, p5) => {
      const q = i % 100;
      if (q < 45) {
        const col = (p4 * 6) | 0;
        if (col < 4) {
          sph([0, CY, CZ], 1.3 * Math.cbrt(u), u, v, w, o);
        } else {
          o[0] = -8.8 + col * 0.75 + (u - 0.5) * 0.5;
          o[1] = -1.6 + ((v * 20) | 0) * 0.16 + (w - 0.5) * 0.03;
          o[2] = CZ + (p5 - 0.5) * 0.1;
        }
      } else if (q < 75) {
        nn8(i, o, u, v, w, p4, p5);
      } else if (q < 85) {
        o[0] = 2 + u * 3.6;
        o[1] = -1.4 + (v - 0.5) * 0.1;
        o[2] = CZ + (w - 0.5) * 0.1;
      } else if (q < 92) {
        if (p5 < 0.5) {
          o[0] = 3.8 + (u - 0.5) * 0.06;
          o[1] = -1.6 + v * 3.4;
          o[2] = CZ;
        } else {
          sph([3.8, 0.3, CZ], 0.14, u, v, w, o);
        }
      } else {
        const a = v * TAU;
        const r = p5 < 0.5 ? 0.7 : 1.2;
        o[0] = 3.8 + Math.cos(a) * r;
        o[1] = 0.3 + Math.sin(a) * r;
        o[2] = CZ + (w - 0.5) * 0.05;
      }
    },
    (i, o, u, v, w, p4, p5) => {
      if (i % 100 < 80) nn10(i, o, u, v, w, p4, p5);
      else {
        o[0] = -2.6 + u * 5.2;
        o[1] = 0.3 + (v - 0.5) * 0.35 * (1 - 1.2 * Math.abs(u - 0.5));
        o[2] = CZ + (w - 0.5) * 0.35;
      }
    },
    nn11,
    (i, o, u, v, w, p4, p5) => {
      if (p5 < 0.1) nn12(i, o, u, v, w, p4, p5);
      else {
        const uu = 2 * u - 1;
        const a = v * TAU;
        const sn = Math.sqrt(Math.max(0, 1 - uu * uu));
        const r = 2.5 + (w - 0.5) * 0.1;
        o[0] = r * sn * Math.cos(a);
        o[1] = 0.9 + r * uu;
        o[2] = CZ + r * sn * Math.sin(a);
      }
    },
  );

  // Wordmark shape S[13]
  const wordPts: [number, number][] = [];
  let wordCanvasW = 1000;
  try {
    const F = 200;
    const sp = F * 0.22;
    const chars = [...'DATAMIND'];
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    if (ctx) {
      const ft = `700 ${F}px "Space Grotesk", system-ui, Arial, sans-serif`;
      ctx.font = ft;
      const ws = chars.map((ch) => ctx.measureText(ch).width);
      const tot = ws.reduce((a, b) => a + b, 0) + sp * 7;
      const W = Math.ceil(tot) + 60;
      const H = Math.ceil(F * 1.4);
      c.width = W;
      c.height = H;
      wordCanvasW = W;
      ctx.font = ft;
      ctx.fillStyle = '#F4F6FC';
      ctx.textBaseline = 'middle';
      let cx = 30;
      chars.forEach((ch, k) => {
        ctx.fillText(ch, cx, H / 2);
        cx += ws[k] + sp;
      });
      const d = ctx.getImageData(0, 0, W, H).data;
      for (let y = 0; y < H; y += 3) {
        for (let X = 0; X < W; X += 3) {
          if (d[(y * W + X) * 4 + 3] > 128) wordPts.push([X - W / 2, H / 2 - y]);
        }
      }
    }
  } catch {
    // Fallback sphere if canvas readback fails
  }
  const wordW = mobile ? 4.6 : 6.4;
  SH.push((i, o, u, v, w) => {
    if (wordPts.length > 200) {
      const k = wordPts[(Math.imul(i, 2654435761) >>> 0) % wordPts.length];
      const sc = wordW / wordCanvasW;
      o[0] = k[0] * sc + (u - 0.5) * 0.03;
      o[1] = k[1] * sc + (v - 0.5) * 0.03;
      o[2] = (w - 0.5) * 0.2;
    } else {
      const uu = 2 * u - 1;
      const a = v * TAU;
      const sn = Math.sqrt(Math.max(0, 1 - uu * uu));
      o[0] = 2.1 * sn * Math.cos(a);
      o[1] = 2.1 * uu;
      o[2] = 2.1 * sn * Math.sin(a);
    }
  });

  // Procedural human brain S[14]
  const BF = new Float32Array(N);
  const hh = (i: number, k: number) => {
    let x = Math.imul(i * 7 + k * 131 + 1, 2654435761);
    x ^= x >>> 15;
    x = Math.imul(x, 2246822519);
    x ^= x >>> 13;
    return (x >>> 0) / 4294967296;
  };
  const BR = mulberry(5);
  const BP: [number, number, number, number][] = [];
  const tb = [0, 0, 0];
  for (let m = 0; m < 900; m++) {
    const h = m % 2 ? 1 : -1;
    bsurf(h, BR() * TAU, BR() * 2 - 1, tb);
    BP.push([tb[0], tb[1], tb[2], h]);
  }
  const BH = [BP.filter((p) => p[3] < 0), BP.filter((p) => p[3] > 0)];
  const FIB: [[number, number, number, number], [number, number, number, number], [number, number, number]][] = [];
  for (let f = 0; f < 220; f++) {
    const cal = f % 4 === 0;
    const A = BP[(f * 37) % BP.length];
    const pool = cal ? BH[A[3] < 0 ? 1 : 0] : BH[A[3] < 0 ? 0 : 1];
    const B = pool[(f * 53 + 11) % pool.length];
    FIB.push([A, B, [(A[0] + B[0]) * 0.2, (A[1] + B[1]) * 0.2 + (cal ? 0.35 : 0.6), (A[2] + B[2]) * 0.2]]);
  }

  SH.push((i, o, u, v, w, p4, p5) => {
    const q = i % 100;
    let X: number;
    let Y: number;
    let Z: number;
    if (q < 66) {
      if (p5 < 0.84) {
        const line = u < 0.75;
        let a = v * TAU;
        let c = 2 * w - 1;
        if (line) {
          for (let k = 0; k < 10; k++) {
            const sn = Math.sqrt(Math.max(0, 1 - c * c));
            if (Math.abs(bfield(sn * Math.cos(a), c, sn * Math.sin(a))) < 0.42) break;
            a = hh(i, 2 * k) * TAU;
            c = hh(i, 2 * k + 1) * 2 - 1;
          }
        }
        bsurf(p4 < 0.5 ? -1 : 1, a, c, o);
        BF[i] = line ? 0.08 : -0.04;
        const n = (u - 0.5) * 0.03;
        X = o[0] + n;
        Y = o[1] + n;
        Z = o[2] + n;
      } else if (p5 < 0.96) {
        let c = 2 * w - 1;
        for (let k = 0; k < 6 && Math.sin(34 * (-0.95 + 0.34 * c)) < 0.1; k++) c = hh(i, k) * 2 - 1;
        BF[i] = 0.08;
        const s = Math.sqrt(Math.max(0, 1 - c * c));
        const a = v * TAU;
        X = 0.85 * s * Math.cos(a);
        Y = -0.95 + 0.34 * c + 0.03 * Math.sin(34 * c);
        Z = -1.25 + 0.55 * s * Math.sin(a);
      } else {
        const a = v * TAU;
        X = 0.2 * Math.cos(a);
        Y = -0.9 - u * 0.9;
        Z = -0.5 + 0.2 * Math.sin(a);
      }
    } else if (q < 70) {
      const h = p4 < 0.5 ? -1 : 1;
      bsurf(h, v * TAU, 2 * w - 1, o);
      const r = Math.cbrt(u);
      X = h * 0.66 + (o[0] - h * 0.66) * r;
      Y = 0.12 + (o[1] - 0.12) * r;
      Z = o[2] * r;
    } else if (q < 88) {
      const F = FIB[((p4 * NE.length) | 0) % 220];
      const m = 1 - u;
      X = m * m * F[0][0] + 2 * m * u * F[2][0] + u * u * F[1][0] + (v - 0.5) * 0.02;
      Y = m * m * F[0][1] + 2 * m * u * F[2][1] + u * u * F[1][1] + (w - 0.5) * 0.02;
      Z = m * m * F[0][2] + 2 * m * u * F[2][2] + u * u * F[1][2];
    } else {
      const aa = v * TAU;
      const cc = 2 * w - 1;
      const ss = Math.sqrt(Math.max(0, 1 - cc * cc));
      const d = 8.2 - u * 5.7;
      let dz = d * ss * Math.sin(aa);
      if (dz > 0) dz *= -0.6;
      o[0] = BC[0] + d * ss * Math.cos(aa);
      o[1] = BC[1] + d * cc;
      o[2] = BC[2] + dz;
      return;
    }
    bxf(X, Y, Z, o);
  });

  const o3 = [0, 0, 0];
  const shapes = SH.map((g) => {
    const a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      g(i, o3, R5[i * 5], R5[i * 5 + 1], R5[i * 5 + 2], R5[i * 5 + 3], R5[i * 5 + 4]);
      a[i * 3] = o3[0];
      a[i * 3 + 1] = o3[1];
      a[i * 3 + 2] = o3[2];
    }
    return a;
  });

  const ZS = [0.655, 0.668, 0.694, 0.719];
  const ZE = [0.675, 0.697, 0.722, 0.746];
  const DZ = new Float32Array(N);
  const DZE = new Float32Array(N);
  const DF = new Float32Array(N);
  const DW = new Float32Array(N);
  const DD = new Float32Array(N);

  const wordShape = shapes[13];
  for (let i = 0; i < N; i++) {
    const q = i % 100;
    DZ[i] = ZS[(q / 25) | 0];
    DZE[i] = ZE[(q / 25) | 0];
    DF[i] = q >= 75 ? 0.5 : 0;
    const x = wordShape[i * 3];
    const y = wordShape[i * 3 + 1];
    DW[i] = Math.min(1, Math.max(0, x / wordW + 0.5)) * 0.5;
    DD[i] = Math.min(1, Math.hypot(x, y) / (wordW * 0.55)) * 0.5;
  }

  const aR = new Float32Array(N);
  const aT = new Float32Array(N);
  const aP = new Float32Array(N);
  const aG = new Float32Array(N);
  const aQ = new Float32Array(N);
  const aK = new Float32Array(N);
  const aZ = new Float32Array(N);
  const brainShape = shapes[14];
  const bf = [0, 0, 0];
  bxf(0, 0, 1, bf);
  const fv = [bf[0] - BC[0], bf[1] - BC[1], bf[2] - BC[2]];
  const fl = Math.hypot(fv[0], fv[1], fv[2]) || 1;

  for (let i = 0; i < N; i++) {
    const q = i % 100;
    const p4 = R5[i * 5 + 3];
    const p5 = R5[i * 5 + 4];
    const e = (p4 * NE.length) | 0;
    aR[i] = p4;
    aT[i] = TY[i];
    aP[i] = R5[i * 5];
    aG[i] = Math.abs(Math.sin((e % 220) * 12.9898) * 43758.5453) % 1;
    aQ[i] = q / 100;
    aK[i] = q >= 88 ? 3 : q >= 75 ? 2 : q >= 50 && q < 75 && p5 > 0.82 && p4 < 0.9 ? 1 : q < 45 && ((p4 * 6) | 0) < 4 ? 4 : 0;
    const d =
      ((brainShape[i * 3] - BC[0]) * fv[0] +
        (brainShape[i * 3 + 1] - BC[1]) * fv[1] +
        (brainShape[i * 3 + 2] - BC[2]) * fv[2]) /
      fl;
    aZ[i] = clamp01(0.5 + d / (3.8 * BS));
  }

  return { N, R5, TY, BF, DZ, DZE, DF, DW, DD, shapes, aR, aT, aP, aG, aQ, aK, aZ };
}

export const brainState = (b: number): [number, number, number, number] =>
  b < 0.42 ? [6, 14, smooth(0, 0.42, b), 0] : [14, 14, 0, 0];

export const stateAt = (g: number): [number, number, number, number] => {
  if (g < 0.55) {
    const p = g / 0.55;
    if (p < 0.1) return [1, 2, smooth(0, 1, p / 0.1), 0];
    if (p < 0.3) return [2, 2, 0, 0];
    if (p < 0.45) return [2, 3, smooth(0, 1, (p - 0.3) / 0.15), 0];
    if (p < 0.6) return [3, 3, 0, 0];
    if (p < 0.78) return [3, 4, smooth(0, 1, (p - 0.6) / 0.18), 0];
    if (p < 0.95) return [4, 5, smooth(0, 1, (p - 0.78) / 0.17), 0];
    return [5, 5, 0, 0];
  }
  if (g < 0.6) return [5, 6, smooth(0.55, 0.6, g), 0];
  if (g < 0.65) return [6, 6, 0, 0];
  if (g < 0.655) return [14, 14, 0, 0];
  if (g < 0.745) return [14, 7, g, 1];
  if (g < 0.76) return [7, 7, 0, 0];
  if (g < 0.785) return [7, 8, smooth(0.76, 0.785, g), 0];
  if (g < 0.805) return [8, 8, 0, 0];
  if (g < 0.845) return [8, 9, smooth(0.805, 0.845, g), 2];
  if (g < 0.86) return [9, 9, 0, 0];
  if (g < 0.9) return [9, 10, smooth(0.86, 0.9, g), 0];
  if (g < 0.93) return [10, 10, 0, 0];
  if (g < 0.955) return [10, 11, smooth(0.93, 0.955, g), 0];
  if (g < 0.97) return [11, 11, 0, 0];
  if (g < 0.985) return [11, 12, smooth(0.97, 0.985, g), 0];
  return [12, 12, 0, 0];
};
