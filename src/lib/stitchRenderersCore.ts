export interface RendererPointer {
  x: number;
  y: number;
  normX: number;
  normY: number;
  active: boolean;
}

export interface RendererContext {
  width: number;
  height: number;
  t: number;
  dt: number;
  pointer: RendererPointer;
  activeKey: string;
  boost: number;
  anchorRect?: { left: number; top: number; width: number; height: number } | null;
  occludeRect?: { left: number; top: number; width: number; height: number } | null;
}

export interface StitchRenderer {
  draw: (ctx: CanvasRenderingContext2D, rc: RendererContext) => void;
}

export function safeRadius(r: number): number {
  return r > 0.25 ? r : 0.25;
}

export function safeArc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  startAngle = 0,
  endAngle = Math.PI * 2,
  counterclockwise?: boolean
): void {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(r) || r <= 0) return;
  ctx.arc(x, y, Math.max(0.25, r), startAngle, endAngle, counterclockwise);
}

export function safeEllipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rotation = 0,
  startAngle = 0,
  endAngle = Math.PI * 2
): void {
  if (!Number.isFinite(x) || !Number.isFinite(y) || rx <= 0 || ry <= 0) return;
  ctx.ellipse(x, y, Math.max(0.25, rx), Math.max(0.25, ry), rotation, startAngle, endAngle);
}

export function createSeededRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// 1. Intelligence Overview: 3-Shell Fibonacci Sphere + Great-Circle Collision Streams + Galaxy Cloud
export function createOverviewSphereRenderer(): StitchRenderer {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const spherePts: {
    x: number;
    y: number;
    z: number;
    shell: number;
    dir: number;
    tilt: number;
    seed: number;
    hue: 'cyan' | 'ice';
  }[] = [];

  const outerCount = 420;
  for (let i = 0; i < outerCount; i++) {
    const y = 1 - (i / (outerCount - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    spherePts.push({
      x: Math.cos(theta) * rad,
      y,
      z: Math.sin(theta) * rad,
      shell: 1.0,
      dir: 1,
      tilt: 0,
      seed: (i * 0.6180339) % 1,
      hue: i % 2 === 0 ? 'cyan' : 'ice',
    });
  }

  const midCount = 260;
  for (let m = 0; m < midCount; m++) {
    const ym = 1 - (m / (midCount - 1)) * 2;
    const radm = Math.sqrt(Math.max(0, 1 - ym * ym));
    const thetam = goldenAngle * m * 1.29;
    spherePts.push({
      x: Math.cos(thetam) * radm,
      y: ym,
      z: Math.sin(thetam) * radm,
      shell: 0.76,
      dir: -1.25,
      tilt: 0.35,
      seed: (m * 0.4712) % 1,
      hue: m % 3 === 0 ? 'ice' : 'cyan',
    });
  }

  const coreCount = 160;
  for (let c = 0; c < coreCount; c++) {
    const yc = 1 - (c / (coreCount - 1)) * 2;
    const radc = Math.sqrt(Math.max(0, 1 - yc * yc));
    const thetac = goldenAngle * c * 1.61;
    spherePts.push({
      x: Math.cos(thetac) * radc,
      y: yc,
      z: Math.sin(thetac) * radc,
      shell: 0.5,
      dir: 1.75,
      tilt: -0.42,
      seed: (c * 0.3819) % 1,
      hue: c % 4 === 0 ? 'cyan' : 'ice',
    });
  }

  const streamPts = Array.from({ length: 240 }, (_, k) => {
    const band = k % 4;
    const dir = band % 2 === 0 ? 1 : -1;
    return {
      angle: (k / 240) * Math.PI * 2,
      tiltX: band === 0 ? 0.58 : band === 1 ? -0.58 : band === 2 ? 0.92 : -0.25,
      tiltZ: band === 0 ? 0.28 : band === 1 ? -0.28 : band === 2 ? -0.64 : 0.72,
      rad: 0.94 - (k % 4) * 0.055,
      dir,
      speed: 0.65 + (k % 5) * 0.11,
      hue: (dir === 1 ? 'cyan' : 'ice') as 'cyan' | 'ice',
      seed: k * 0.43,
    };
  });

  const galaxyCloud = Array.from({ length: 600 }, (_, g) => {
    const u1 = (g * 0.6180339887) % 1;
    const u2 = (g * 0.3819660113) % 1;
    const u3 = (g * 0.7548776662) % 1;
    return {
      ang: u1 * Math.PI * 2,
      dist: 1.08 + Math.pow(u2, 1.28) * 3.8,
      ellipY: 0.52 + u3 * 0.68,
      speed: (0.045 + u3 * 0.095) * (g % 3 === 0 ? -1 : 1),
      r: 0.7 + (g % 5) * 0.38,
      phase: g * 0.53,
      hue: (g % 3 === 0 ? 'ice' : 'cyan') as 'cyan' | 'ice',
      alphaBase: 0.2 + u3 * 0.58,
    };
  });

  const projected: {
    sx: number;
    sy: number;
    z: number;
    persp: number;
    pulse: number;
    hue: 'cyan' | 'ice';
    kind: 'shell' | 'stream';
  }[] = new Array(spherePts.length + streamPts.length);
  for (let p = 0; p < projected.length; p++) {
    projected[p] = { sx: 0, sy: 0, z: 0, persp: 1, pulse: 0, hue: 'cyan', kind: 'shell' };
  }

  return {
    draw(ctx, { width, height, t, pointer }) {
      const cx = width > 768 ? width * 0.74 : width * 0.78;
      const cy = height * 0.48;
      const baseRadius = Math.max(24, Math.min(height * 0.39, width * 0.19));

      const nebulaGlow = ctx.createRadialGradient(cx, cy, baseRadius * 0.06, cx, cy, baseRadius * 3.4);
      nebulaGlow.addColorStop(0, 'rgba(191, 234, 255, 0.32)');
      nebulaGlow.addColorStop(0.18, 'rgba(0, 217, 255, 0.24)');
      nebulaGlow.addColorStop(0.45, 'rgba(54, 123, 255, 0.08)');
      nebulaGlow.addColorStop(1, 'rgba(3, 6, 13, 0)');
      ctx.fillStyle = nebulaGlow;
      ctx.fillRect(0, 0, width, height);

      const pillarOffsets = [-1.85, -1.55, 1.55, 1.85];
      for (let pIdx = 0; pIdx < pillarOffsets.length; pIdx++) {
        const px = cx + pillarOffsets[pIdx] * baseRadius;
        const pGrad = ctx.createLinearGradient(px, 0, px, height);
        pGrad.addColorStop(0, 'rgba(0, 217, 255, 0)');
        pGrad.addColorStop(0.45, 'rgba(115, 231, 255, 0.06)');
        pGrad.addColorStop(1, 'rgba(0, 217, 255, 0.14)');
        ctx.strokeStyle = pGrad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, 12);
        ctx.lineTo(px, Math.max(12, height - 12));
        ctx.stroke();
      }

      const floorY = cy + baseRadius * 1.02;
      const ringScales = [0.72, 1.06, 1.42];
      for (let rIdx = 0; rIdx < ringScales.length; rIdx++) {
        const rxFloor = baseRadius * ringScales[rIdx];
        const ryFloor = rxFloor * 0.17;
        ctx.strokeStyle =
          rIdx === 0
            ? 'rgba(115, 231, 255, 0.30)'
            : `rgba(0, 217, 255, ${(0.2 - rIdx * 0.05).toFixed(2)})`;
        ctx.lineWidth = rIdx === 0 ? 1.25 : 0.85;
        ctx.beginPath();
        safeEllipse(ctx, cx, floorY, rxFloor, ryFloor);
        ctx.stroke();
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let g = 0; g < galaxyCloud.length; g++) {
        const gp = galaxyCloud[g];
        const curAng = gp.ang + t * gp.speed;
        const gx = cx + Math.cos(curAng) * baseRadius * gp.dist + Math.sin(t * 0.35 + gp.phase) * 8;
        const gy = cy + Math.sin(curAng) * baseRadius * gp.dist * gp.ellipY + Math.cos(t * 0.28 + gp.phase) * 6;
        if (gx < -10 || gx > width + 10 || gy < -10 || gy > height + 10) continue;
        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.9 + gp.phase);
        const gAlpha = gp.alphaBase * twinkle;
        const gSize = gp.r * 2;
        ctx.fillStyle =
          gp.hue === 'cyan'
            ? `rgba(0, 217, 255, ${gAlpha.toFixed(3)})`
            : `rgba(115, 231, 255, ${gAlpha.toFixed(3)})`;
        ctx.fillRect(gx - gp.r, gy - gp.r, gSize, gSize);
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(0, 217, 255, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      safeArc(ctx, cx, cy, baseRadius * 1.03);
      ctx.stroke();

      const ptrOffsetX = pointer.active ? (pointer.normX - 0.5) * 0.55 : 0;
      const ptrOffsetY = pointer.active ? (pointer.normY - 0.5) * 0.45 : 0;
      let pIdx = 0;

      for (let i = 0; i < spherePts.length; i++) {
        const sp = spherePts[i];
        const rotY = t * 0.28 * sp.dir + ptrOffsetX;
        const rotX = 0.22 + sp.tilt + ptrOffsetY;
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);

        const x1 = sp.x * cosY - sp.z * sinY;
        const z1 = sp.x * sinY + sp.z * cosY;
        const y2 = sp.y * cosX - z1 * sinX;
        const z2 = sp.y * sinX + z1 * cosX;

        const rScale = baseRadius * sp.shell;
        const persp = 3.1 / Math.max(0.5, 3.1 - z2 * sp.shell);
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 - sp.seed * 6.283 + sp.x * 2.4);
        const slot = projected[pIdx++];
        slot.sx = cx + x1 * rScale * persp;
        slot.sy = cy + y2 * rScale * persp;
        slot.z = z2 * sp.shell;
        slot.persp = persp;
        slot.pulse = pulse;
        slot.hue = sp.hue;
        slot.kind = 'shell';
      }

      for (let k = 0; k < streamPts.length; k++) {
        const rp = streamPts[k];
        const a = rp.angle + t * rp.speed * rp.dir;
        const rx = Math.cos(a) * rp.rad;
        const rz = Math.sin(a) * rp.rad;
        const cy1 = -rz * Math.sin(rp.tiltX + ptrOffsetY);
        const cz1 = rz * Math.cos(rp.tiltX + ptrOffsetY);
        const cx2 = rx * Math.cos(rp.tiltZ + ptrOffsetX) - cy1 * Math.sin(rp.tiltZ + ptrOffsetX);
        const cy2 = rx * Math.sin(rp.tiltZ + ptrOffsetX) + cy1 * Math.cos(rp.tiltZ + ptrOffsetX);
        const pPersp = 3.1 / Math.max(0.5, 3.1 - cz1);
        const rPulse = 0.5 + 0.5 * Math.sin(t * 4.2 + rp.seed);
        const slot = projected[pIdx++];
        slot.sx = cx + cx2 * baseRadius * pPersp;
        slot.sy = cy + cy2 * baseRadius * pPersp;
        slot.z = cz1;
        slot.persp = pPersp;
        slot.pulse = rPulse;
        slot.hue = rp.hue;
        slot.kind = 'stream';
      }

      projected.sort((a, b) => a.z - b.z);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const coreFlare = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius * 0.42);
      coreFlare.addColorStop(0, 'rgba(244, 246, 252, 0.92)');
      coreFlare.addColorStop(0.22, 'rgba(115, 231, 255, 0.55)');
      coreFlare.addColorStop(0.55, 'rgba(0, 217, 255, 0.16)');
      coreFlare.addColorStop(1, 'rgba(0, 217, 255, 0)');
      ctx.fillStyle = coreFlare;
      ctx.beginPath();
      safeArc(ctx, cx, cy, baseRadius * 0.42);
      ctx.fill();

      for (let i = 0; i < projected.length; i++) {
        const aPt = projected[i];
        if (aPt.z < -0.15) continue;
        if (i % 18 === 0) {
          ctx.strokeStyle = 'rgba(115, 231, 255, 0.14)';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(aPt.sx, aPt.sy);
          ctx.stroke();
        }
        const limit = Math.min(i + 7, projected.length);
        for (let j = i + 1; j < limit; j++) {
          const bPt = projected[j];
          const ddx = aPt.sx - bPt.sx;
          const ddy = aPt.sy - bPt.sy;
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 < 850) {
            const isCollision = aPt.kind !== bPt.kind;
            ctx.strokeStyle = isCollision
              ? `rgba(115, 231, 255, ${(0.48 * (1 - d2 / 850)).toFixed(3)})`
              : `rgba(0, 217, 255, ${(0.16 * (1 - d2 / 850)).toFixed(3)})`;
            ctx.lineWidth = isCollision ? 1.15 : 0.65;
            ctx.beginPath();
            ctx.moveTo(aPt.sx, aPt.sy);
            ctx.lineTo(bPt.sx, bPt.sy);
            ctx.stroke();

            if (isCollision && d2 < 210) {
              ctx.fillStyle = 'rgba(244, 246, 252, 0.88)';
              ctx.fillRect((aPt.sx + bPt.sx) * 0.5 - 2, (aPt.sy + bPt.sy) * 0.5 - 2, 4, 4);
            }
          }
        }
      }

      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const depthAlpha = Math.max(0.18, Math.min(0.98, (pt.z + 1.1) * 0.46));
        const alpha = depthAlpha * (0.55 + pt.pulse * 0.45);
        const size = ((pt.kind === 'stream' ? 1.1 : 0.85) + pt.pulse * 1.05) * pt.persp;
        ctx.fillStyle =
          pt.hue === 'cyan'
            ? `rgba(0, 217, 255, ${alpha.toFixed(3)})`
            : `rgba(191, 234, 255, ${alpha.toFixed(3)})`;
        if (size < 1.9) {
          ctx.fillRect(pt.sx - size, pt.sy - size, size * 2, size * 2);
        } else {
          ctx.beginPath();
          safeArc(ctx, pt.sx, pt.sy, size);
          ctx.fill();
        }
      }
      ctx.restore();
    },
  };
}

// 2. Data Ingestion BG: Isometric Data Sheet + Telemetry Circuit Pulses + Colliding 3D Isometric Cubes
export function createIngestionGridRenderer(): StitchRenderer {
  const isoToScreen = (gx: number, gy: number, ox: number, oy: number, tileW: number, tileH: number) => ({
    x: ox + (gx - gy) * (tileW * 0.5),
    y: oy + (gx + gy) * (tileH * 0.5),
  });

  const drawIsoCube = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    s: number,
    alpha: number,
    tone: 'ice' | 'cyan'
  ) => {
    const hw = s * 0.866;
    const hh = s * 0.5;
    const topFill =
      tone === 'ice'
        ? `rgba(115, 231, 255, ${(alpha * 0.24).toFixed(3)})`
        : `rgba(0, 217, 255, ${(alpha * 0.2).toFixed(3)})`;
    const leftFill = `rgba(13, 45, 78, ${(alpha * 0.48).toFixed(3)})`;
    const rightFill = `rgba(54, 123, 255, ${(alpha * 0.28).toFixed(3)})`;
    const edgeStroke =
      tone === 'ice'
        ? `rgba(115, 231, 255, ${Math.min(0.95, alpha * 0.92).toFixed(3)})`
        : `rgba(0, 217, 255, ${Math.min(0.92, alpha * 0.86).toFixed(3)})`;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = edgeStroke;

    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + hw, cy - hh);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx - hw, cy - hh);
    ctx.closePath();
    ctx.fillStyle = topFill;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - hw, cy - hh);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + s);
    ctx.lineTo(cx - hw, cy + hh);
    ctx.closePath();
    ctx.fillStyle = leftFill;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + hw, cy - hh);
    ctx.lineTo(cx + hw, cy + hh);
    ctx.lineTo(cx, cy + s);
    ctx.closePath();
    ctx.fillStyle = rightFill;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const nodes = Array.from({ length: 64 }, (_, i) => ({
    bx: ((i * 173.3 + 29) % 100) / 100,
    by: ((i * 317.7 + 11) % 100) / 100,
    z: 0.35 + ((i * 37) % 65) / 100,
    vx: Math.sin(i * 1.9) * 0.0045,
    vy: Math.cos(i * 2.4) * 0.0045,
    r: 1.0 + (i % 3) * 0.55,
    tone: (i % 4 === 0 ? 'ice' : i % 3 === 0 ? 'blue' : 'cyan') as 'ice' | 'blue' | 'cyan',
  }));

  const clusters = [
    { gx: 2.2, gy: 1.6 },
    { gx: 4.5, gy: 3.1 },
    { gx: 6.8, gy: 2.2 },
    { gx: 3.4, gy: 5.0 },
    { gx: 6.0, gy: 4.8 },
  ];

  const cubes = Array.from({ length: 42 }, (_, i) => {
    const cl = clusters[i % clusters.length];
    const angle = (i * 2.39996) % (Math.PI * 2);
    const spread = 0.25 + (i % 5) * 0.28;
    return {
      targetGx: cl.gx + Math.cos(angle) * spread * 0.7,
      targetGy: cl.gy + Math.sin(angle) * spread * 0.7,
      startGx: cl.gx + Math.cos(angle + 0.9) * (2.6 + (i % 4) * 0.8),
      startGy: cl.gy + Math.sin(angle + 0.9) * (2.6 + (i % 4) * 0.8),
      lift: 14 + (i % 6) * 11,
      size: 7 + (i % 4) * 2.6,
      phase: (i * 0.17) % 1,
      speed: 0.075 + (i % 5) * 0.014,
      tone: (i % 3 === 0 ? 'ice' : 'cyan') as 'ice' | 'cyan',
    };
  });

  const streams = Array.from({ length: 14 }, (_, i) => ({
    axis: (i % 2 === 0 ? 'x' : 'y') as 'x' | 'y',
    lane: (i % 7) + 0.5,
    offset: (i * 0.21) % 1,
    speed: 0.18 + (i % 4) * 0.05,
  }));

  return {
    draw(ctx, { width, height, t, pointer }) {
      const pxNorm = pointer.normX - 0.5;
      const pyNorm = pointer.normY - 0.5;
      const ox = width * 0.52 + pxNorm * 14;
      const oy = height * 0.1 + pyNorm * 10;
      const tileW = Math.max(96, width * 0.088);
      const tileH = tileW * 0.5;
      const gridCols = 8;
      const gridRows = 8;

      ctx.save();
      for (let gx = 0; gx < gridCols; gx++) {
        for (let gy = 0; gy < gridRows; gy++) {
          const p0 = isoToScreen(gx + 0.08, gy + 0.08, ox, oy, tileW, tileH);
          const p1 = isoToScreen(gx + 0.92, gy + 0.08, ox, oy, tileW, tileH);
          const p2 = isoToScreen(gx + 0.92, gy + 0.92, ox, oy, tileW, tileH);
          const p3 = isoToScreen(gx + 0.08, gy + 0.92, ox, oy, tileW, tileH);
          const distCenter = Math.hypot(gx - 3.8, gy - 3.4);
          const tileAlpha = Math.max(0.03, 0.24 - distCenter * 0.032);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.closePath();
          ctx.fillStyle = `rgba(11, 20, 36, ${(tileAlpha * 1.4).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(0, 217, 255, ${(tileAlpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      ctx.lineWidth = 1;
      for (let g = 0; g <= gridCols; g++) {
        const a = isoToScreen(g, 0, ox, oy, tileW, tileH);
        const b = isoToScreen(g, gridRows, ox, oy, tileW, tileH);
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, 'rgba(0, 217, 255, 0)');
        grad.addColorStop(0.5, 'rgba(0, 217, 255, 0.22)');
        grad.addColorStop(1, 'rgba(54, 123, 255, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (let g = 0; g <= gridRows; g++) {
        const a = isoToScreen(0, g, ox, oy, tileW, tileH);
        const b = isoToScreen(gridCols, g, ox, oy, tileW, tileH);
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, 'rgba(115, 231, 255, 0)');
        grad.addColorStop(0.5, 'rgba(115, 231, 255, 0.18)');
        grad.addColorStop(1, 'rgba(0, 217, 255, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (let i = 0; i < streams.length; i++) {
        const st = streams[i];
        const prog = (st.offset + t * st.speed) % 1;
        const gx = st.axis === 'x' ? prog * gridCols : st.lane;
        const gy = st.axis === 'y' ? prog * gridRows : st.lane;
        const head = isoToScreen(gx, gy, ox, oy, tileW, tileH);
        const tail = isoToScreen(
          st.axis === 'x' ? Math.max(0, gx - 0.9) : gx,
          st.axis === 'y' ? Math.max(0, gy - 0.9) : gy,
          ox,
          oy,
          tileW,
          tileH
        );
        const sg = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
        sg.addColorStop(0, 'rgba(0, 217, 255, 0)');
        sg.addColorStop(1, 'rgba(115, 231, 255, 0.72)');
        ctx.strokeStyle = sg;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();
        ctx.fillStyle = 'rgba(115, 231, 255, 0.9)';
        ctx.beginPath();
        safeArc(ctx, head.x, head.y, 1.8);
        ctx.fill();
      }
      ctx.restore();

      const projected = nodes.map((n) => {
        let sx = (((n.bx + n.vx * t) % 1) + 1) % 1 * width + pxNorm * 22 * n.z;
        let sy = (((n.by + n.vy * t) % 1) + 1) % 1 * height + pyNorm * 22 * n.z;
        const dxp = pointer.x - sx;
        const dyp = pointer.y - sy;
        const distP = Math.sqrt(dxp * dxp + dyp * dyp);
        const boost = pointer.active && distP < 210 ? 1 - distP / 210 : 0;
        if (boost > 0) {
          sx += dxp * boost * 0.12;
          sy += dyp * boost * 0.12;
        }
        return { sx, sy, z: n.z, r: n.r + boost * 1.1, tone: n.tone, boost };
      });

      for (let a = 0; a < projected.length; a++) {
        for (let b = a + 1; b < projected.length; b++) {
          const dx = projected[a].sx - projected[b].sx;
          const dy = projected[a].sy - projected[b].sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < 20000) {
            const prox = 1 - Math.sqrt(d2) / 142;
            const boostEdge = Math.max(projected[a].boost, projected[b].boost);
            const alpha = prox * (0.12 + boostEdge * 0.22);
            ctx.strokeStyle =
              boostEdge > 0.2
                ? `rgba(115, 231, 255, ${alpha.toFixed(3)})`
                : `rgba(0, 217, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.65 + boostEdge * 0.5;
            ctx.beginPath();
            ctx.moveTo(projected[a].sx, projected[a].sy);
            ctx.lineTo(projected[b].sx, projected[b].sy);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const alpha = Math.min(0.92, 0.24 + pt.z * 0.36 + pt.boost * 0.4);
        ctx.fillStyle =
          pt.tone === 'ice'
            ? `rgba(115, 231, 255, ${alpha.toFixed(2)})`
            : pt.tone === 'blue'
              ? `rgba(54, 123, 255, ${alpha.toFixed(2)})`
              : `rgba(0, 217, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        safeArc(ctx, pt.sx, pt.sy, pt.r);
        ctx.fill();
      }

      const cubeDraws = cubes.map((cb) => {
        const cycle = (cb.phase + t * cb.speed) % 1;
        const ease = 1 - Math.pow(1 - Math.min(1, cycle * 1.25), 3);
        const gx = cb.startGx + (cb.targetGx - cb.startGx) * ease;
        const gy = cb.startGy + (cb.targetGy - cb.startGy) * ease;
        const pos = isoToScreen(gx, gy, ox, oy, tileW, tileH);
        const hoverY = (1 - ease) * cb.lift + Math.sin(t * 1.6 + cb.phase * 12) * 3.5;
        const dxp = pointer.x - pos.x;
        const dyp = pointer.y - (pos.y - hoverY);
        const distP = Math.sqrt(dxp * dxp + dyp * dyp);
        const boost = pointer.active && distP < 180 ? 1 - distP / 180 : 0;
        const alpha =
          cycle > 0.86
            ? Math.max(0, (1 - (cycle - 0.86) / 0.14) * 0.82)
            : Math.min(0.88, 0.35 + ease * 0.45 + boost * 0.25);
        return {
          x: pos.x - dxp * boost * 0.05,
          y: pos.y - hoverY - dyp * boost * 0.05,
          baseY: pos.y,
          size: cb.size + boost * 2.2,
          alpha,
          tone: cb.tone,
          impact: cycle > 0.72 && cycle < 0.88 ? (cycle - 0.72) / 0.16 : -1,
        };
      });

      cubeDraws.sort((a, b) => a.baseY - b.baseY);
      for (let i = 0; i < cubeDraws.length; i++) {
        const cd = cubeDraws[i];
        if (cd.impact >= 0) {
          ctx.save();
          ctx.strokeStyle = `rgba(115, 231, 255, ${((1 - cd.impact) * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          safeEllipse(
            ctx,
            cd.x,
            cd.baseY,
            cd.size * (1 + cd.impact * 1.4),
            cd.size * 0.52 * (1 + cd.impact * 1.4)
          );
          ctx.stroke();
          ctx.restore();
        }
        drawIsoCube(ctx, cd.x, cd.y, cd.size, cd.alpha, cd.tone);
      }
    },
  };
}

// 3. Data Ingestion Hero: Hyper-Stream Data Funnel & Schema Singularity
export function createIngestionFunnelRenderer(): StitchRenderer {
  const pts = Array.from({ length: 240 }, (_, i) => {
    const y = 1 - (i / 239) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = Math.PI * (3 - Math.sqrt(5)) * i;
    return {
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
      c: i % 6 === 0 ? '#21C45D' : i % 5 === 0 ? '#876BFF' : i % 3 === 0 ? '#73E7FF' : '#00D9FF',
    };
  });

  const funnelPts = Array.from({ length: 820 }, (_, i) => {
    const u1 = (i * 0.6180339) % 1;
    const u2 = (i * 0.381966) % 1;
    return {
      lane: i % 6,
      progress: u1,
      speed: 0.14 + u2 * 0.22,
      radialOffset: (u2 - 0.5) * 2.1,
      swirlPhase: (i * 0.7548) % (Math.PI * 2),
      size: 0.8 + (i % 4) * 0.42,
      hue: i % 9 === 0 ? '#21C45D' : i % 5 === 0 ? '#876BFF' : i % 3 === 0 ? '#73E7FF' : '#00D9FF',
    };
  });

  const starPts = Array.from({ length: 340 }, (_, i) => ({
    rx: (i * 0.6180339) % 1,
    ry: (i * 0.7548776) % 1,
    r: 0.55 + (i % 4) * 0.32,
    phase: i * 0.41,
    hue: i % 3 === 0 ? '#73E7FF' : '#00D9FF',
  }));

  let rotY = 0;
  let rotX = 0.25;

  return {
    draw(ctx, { width, height, t, dt, pointer }) {
      const cx = width * 0.84;
      const cy = height * 0.52;
      const rad = Math.max(24, Math.min(width, height) * 0.44);
      const targetRY = pointer.active ? (pointer.normX - 0.5) * 0.65 : 0;
      const targetRX = pointer.active ? 0.25 + (pointer.normY - 0.5) * 0.45 : 0.25;
      rotY += (0.3 + targetRY) * dt;
      rotX += (targetRX - rotX) * Math.min(1, dt * 3);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const aura = ctx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad * 2.8);
      aura.addColorStop(0, 'rgba(115, 231, 255, 0.34)');
      aura.addColorStop(0.28, 'rgba(0, 217, 255, 0.16)');
      aura.addColorStop(0.62, 'rgba(135, 107, 255, 0.07)');
      aura.addColorStop(1, 'rgba(3, 6, 13, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < starPts.length; i++) {
        const st = starPts[i];
        const tw = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.8 + st.phase));
        ctx.fillStyle = st.hue;
        ctx.globalAlpha = tw;
        ctx.beginPath();
        safeArc(ctx, st.rx * width, st.ry * height, st.r);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const ringR = rad * (1.28 + rIdx * 0.34);
        ctx.strokeStyle = rIdx === 1 ? 'rgba(135, 107, 255, 0.24)' : 'rgba(0, 217, 255, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        safeEllipse(ctx, cx, cy, ringR * 0.58, ringR, -0.22 + rIdx * 0.18);
        ctx.stroke();
      }

      const startX = width * 0.46;
      for (let i = 0; i < funnelPts.length; i++) {
        const fp = funnelPts[i];
        const p = (fp.progress + t * fp.speed) % 1;
        const x = startX + (cx - startX) * Math.pow(p, 0.85);
        const spread = (1 - p) * height * 0.56 + rad * 0.12;
        const swirl = fp.swirlPhase + p * Math.PI * 3.4 - t * 1.4;
        const y = cy + Math.sin(swirl + fp.lane) * spread * 0.52 + fp.radialOffset * (1 - p) * 24;
        const alpha = Math.sin(p * Math.PI) * 0.82;
        ctx.fillStyle = fp.hue;
        ctx.globalAlpha = Math.max(0.08, alpha);
        ctx.beginPath();
        safeArc(ctx, x, y, fp.size * (0.65 + p * 0.7));
        ctx.fill();
      }

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const projected = pts.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        const scale = 2.4 / Math.max(0.5, 2.4 - z2 * 0.6);
        return { sx: cx + x1 * rad * scale, sy: cy + y2 * rad * scale, z: z2, c: p.c, s: scale };
      });

      ctx.globalAlpha = 1;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        if (a.z < -0.15) continue;
        const limit = Math.min(i + 14, projected.length);
        for (let j = i + 1; j < limit; j++) {
          const b = projected[j];
          if (b.z < -0.15) continue;
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < 1100) {
            ctx.strokeStyle = `rgba(0, 217, 255, ${((1 - d2 / 1100) * 0.24).toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0.18, Math.min(0.95, (p.z + 1.1) * 0.45));
        ctx.beginPath();
        safeArc(ctx, p.sx, p.sy, 1.35 * p.s);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    },
  };
}

// 4. Data Ingestion Dropzone: Black-Hole Gravitational Center with hover/drag boost
export function createDropzoneTunnelRenderer(): StitchRenderer {
  const stream = Array.from({ length: 96 }, (_, i) => ({
    angle: (i / 96) * Math.PI * 2 * 4,
    dist: 0.14 + ((i * 0.6180339) % 0.86),
    speed: 0.14 + (i % 5) * 0.042,
    size: 1.0 + (i % 3) * 0.65,
    color: i % 5 === 0 ? '#876BFF' : i % 3 === 0 ? '#73E7FF' : i % 2 === 0 ? '#00D9FF' : '#367BFF',
  }));

  return {
    draw(ctx, { width, height, t, dt, boost }) {
      const tunnelBoost = Math.max(1, boost || 1);
      const cx = width * 0.5;
      const cy = height * 0.34;
      const maxR = Math.max(80, Math.max(width, height) * 0.62);

      // A. Warped Spatial Distortion Lines (gravitational lensing grid)
      ctx.save();
      const gridLines = 10;
      for (let i = -gridLines; i <= gridLines; i++) {
        const baseY = cy + i * (height * 0.085);
        ctx.beginPath();
        for (let s = 0; s <= 32; s++) {
          const px = (s / 32) * width;
          const dx = px - cx;
          const dy = baseY - cy;
          const d = Math.hypot(dx, dy);
          const pull = Math.exp(-d / (maxR * 0.34)) * 34;
          const wx = px - (dx / Math.max(24, d)) * pull * 0.55;
          const wy = baseY - (dy / Math.max(24, d)) * pull;
          if (s === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.strokeStyle = Math.abs(i) <= 2 ? 'rgba(0, 217, 255, 0.14)' : 'rgba(54, 123, 255, 0.08)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Radial spacetime distortion rays
      for (let rIdx = 0; rIdx < 16; rIdx++) {
        const baseAng = (rIdx / 16) * Math.PI * 2 + t * 0.06 * tunnelBoost;
        ctx.beginPath();
        for (let seg = 1; seg <= 14; seg++) {
          const frac = seg / 14;
          const rad = 36 + frac * maxR;
          const swirl = baseAng + (1 - frac) * 0.95;
          const rx = cx + Math.cos(swirl) * rad;
          const ry = cy + Math.sin(swirl) * rad * 0.68;
          if (seg === 1) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.strokeStyle = rIdx % 2 === 0 ? 'rgba(0, 217, 255, 0.12)' : 'rgba(135, 107, 255, 0.08)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // B. Swirling Dark Energy Ribbons & Accretion Disk
      for (let arm = 0; arm < 5; arm++) {
        const armOffset = (arm / 5) * Math.PI * 2 + t * 0.42 * tunnelBoost;
        ctx.beginPath();
        for (let step = 0; step <= 28; step++) {
          const u = step / 28;
          const rad = 32 + u * (maxR * 0.68);
          const ang = armOffset - u * 2.85;
          const sx = cx + Math.cos(ang) * rad;
          const sy = cy + Math.sin(ang) * rad * 0.66;
          if (step === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        const grad = ctx.createRadialGradient(cx, cy, 28, cx, cy, maxR * 0.65);
        grad.addColorStop(0, 'rgba(115, 231, 255, 0.42)');
        grad.addColorStop(0.45, 'rgba(54, 123, 255, 0.18)');
        grad.addColorStop(1, 'rgba(3, 6, 13, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // C. Luminous Event Horizon Ring & Singularity Void
      const horizonGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 88);
      horizonGrad.addColorStop(0, 'rgba(2, 4, 10, 0.96)');
      horizonGrad.addColorStop(0.42, 'rgba(2, 4, 10, 0.92)');
      horizonGrad.addColorStop(0.56, 'rgba(0, 217, 255, 0.46)');
      horizonGrad.addColorStop(0.72, 'rgba(135, 107, 255, 0.22)');
      horizonGrad.addColorStop(1, 'rgba(3, 6, 13, 0)');
      ctx.fillStyle = horizonGrad;
      ctx.beginPath();
      safeArc(ctx, cx, cy, 88);
      ctx.fill();
      ctx.restore();

      // D. Gravitational Infall Particles spiraling into Event Horizon
      for (let i = 0; i < stream.length; i++) {
        const p = stream[i];
        p.dist -= p.speed * dt * tunnelBoost * (1.55 - p.dist * 0.7);
        p.angle += (0.28 + (1 - p.dist) * 0.85) * dt * tunnelBoost;
        if (p.dist < 0.07) {
          p.dist = 1;
          p.angle = (i * 2.39996 + t) % (Math.PI * 2);
        }
        const r = p.dist * maxR;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r * 0.68;
        const prevR = Math.min(maxR, (p.dist + 0.035) * maxR);
        const px = cx + Math.cos(p.angle - 0.08) * prevR;
        const py = cy + Math.sin(p.angle - 0.08) * prevR * 0.68;

        const alpha = Math.max(0, Math.sin(p.dist * Math.PI) * 0.78);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = Math.max(0.08, alpha * 0.68);
        ctx.lineWidth = p.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0.1, alpha);
        ctx.beginPath();
        safeArc(ctx, x, y, p.size * (0.55 + (1 - p.dist) * 0.65));
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}

// 5. Data Health BG: Isometric Telemetry Matrix + 34 Vertical Data-Pillar Stacks + Bokeh
export function createHealthPillarsRenderer(): StitchRenderer {
  const pillars = Array.from({ length: 34 }, (_, p) => ({
    gx: ((p * 1.73) % 9) + 0.5,
    gy: ((p * 2.41) % 7) + 0.5,
    h: 24 + (p % 5) * 18,
    w: 8 + (p % 3) * 4,
    phase: p * 0.45,
    tone: (p % 4 === 0 ? 'ice' : p % 3 === 0 ? 'blue' : 'cyan') as 'ice' | 'blue' | 'cyan',
  }));

  const bokeh = Array.from({ length: 56 }, (_, b) => ({
    x: ((b * 137.5) % 100) / 100,
    y: ((b * 293.3) % 100) / 100,
    r: 1.0 + (b % 4) * 0.85,
    vy: -0.008 - (b % 3) * 0.004,
    alpha: 0.14 + (b % 5) * 0.07,
  }));

  return {
    draw(ctx, { width, height, t }) {
      const ox = width * 0.58;
      const oy = height * 0.18;
      const tw = Math.max(88, width * 0.078);
      const th = tw * 0.46;

      ctx.save();
      ctx.lineWidth = 0.85;
      for (let i = 0; i <= 9; i++) {
        ctx.strokeStyle = 'rgba(0, 217, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(ox + i * tw * 0.5, oy + i * th * 0.5);
        ctx.lineTo(ox + (i - 7) * tw * 0.5, oy + (i + 7) * th * 0.5);
        ctx.stroke();
      }
      for (let j = 0; j <= 7; j++) {
        ctx.strokeStyle = 'rgba(54, 123, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(ox - j * tw * 0.5, oy + j * th * 0.5);
        ctx.lineTo(ox + (9 - j) * tw * 0.5, oy + (9 + j) * th * 0.5);
        ctx.stroke();
      }

      for (let k = 0; k < pillars.length; k++) {
        const pl = pillars[k];
        const sx = ox + (pl.gx - pl.gy) * tw * 0.5;
        const sy = oy + (pl.gx + pl.gy) * th * 0.5;
        const pulse = 0.55 + 0.45 * Math.sin(t * 1.4 + pl.phase);
        const hNow = pl.h * (0.85 + pulse * 0.25);
        const grad = ctx.createLinearGradient(sx, sy - hNow, sx, sy);
        grad.addColorStop(
          0,
          pl.tone === 'ice'
            ? `rgba(115, 231, 255, ${(0.34 * pulse).toFixed(3)})`
            : `rgba(0, 217, 255, ${(0.28 * pulse).toFixed(3)})`
        );
        grad.addColorStop(1, 'rgba(13, 22, 37, 0.04)');
        ctx.fillStyle = grad;
        ctx.fillRect(sx - pl.w * 0.5, sy - hNow, pl.w, hNow);
        ctx.strokeStyle = `rgba(0, 217, 255, ${(0.22 * pulse).toFixed(3)})`;
        ctx.strokeRect(sx - pl.w * 0.5, sy - hNow, pl.w, hNow);
      }

      for (let d = 0; d < bokeh.length; d++) {
        const bk = bokeh[d];
        const by = (((bk.y + bk.vy * t) % 1) + 1) % 1;
        ctx.fillStyle = `rgba(115, 231, 255, ${bk.alpha.toFixed(2)})`;
        ctx.beginPath();
        safeArc(ctx, bk.x * width, by * height, bk.r);
        ctx.fill();
      }
      ctx.restore();
    },
  };
}

// 6. Data Health Hero: Black-Hole-Inspired Celestial Vortex around Score Readout
export function createHealthVortexRenderer(): StitchRenderer {
  const bgStars = Array.from({ length: 480 }, (_, i) => ({
    x: (i * 0.6180339887) % 1,
    y: (i * 0.3819660113) % 1,
    r: i % 13 === 0 ? 1.85 : i % 4 === 0 ? 1.2 : 0.75,
    phase: (i * 0.41) % (Math.PI * 2),
    speed: 1.05 + (i % 5) * 0.42,
    tone: (i % 5 === 0 ? 'cyan' : i % 3 === 0 ? 'ice' : 'white') as 'cyan' | 'ice' | 'white',
  }));

  const vortexCount = 5600;
  const vortexParticles = Array.from({ length: vortexCount }, (_, o) => {
    const arm = o % 7;
    const frac = o / vortexCount;
    const isInnerShell = o % 5 < 2;
    const rNorm = isInnerShell
      ? 0.18 + Math.pow((o % 53) / 53, 0.78) * 0.42
      : 0.25 + Math.pow(frac, 0.68) * 1.08;
    const spiralTwist = arm * ((Math.PI * 2) / 7) + rNorm * 5.9 + (((o * 0.193) % 1) - 0.5) * 0.56;
    const tilt = o % 4 === 0 ? 0.38 : o % 4 === 1 ? -0.3 : o % 4 === 2 ? 0.22 : -0.44;
    const yaw = o % 3 === 0 ? 0.14 : o % 3 === 1 ? -0.18 : 0.05;
    return {
      baseAngle: spiralTwist,
      rNorm,
      tilt,
      yaw,
      speed: (0.4 + (1.3 - Math.min(1.18, rNorm)) * 0.74) * (o % 17 === 0 ? 1.32 : 1),
      size: o % 16 === 0 ? 2.45 : o % 4 === 0 ? 1.65 : 1.1,
      phase: (o * 0.23) % (Math.PI * 2),
      tone: (o % 11 === 0
        ? 'starlight'
        : o % 7 === 0
          ? 'violet'
          : o % 4 === 0
            ? 'blue'
            : o % 2 === 0
              ? 'cyan'
              : 'ice') as 'starlight' | 'violet' | 'blue' | 'cyan' | 'ice',
    };
  });

  return {
    draw(ctx, { width, height, t, pointer, anchorRect, occludeRect }) {
      const pxShift = pointer.active ? (pointer.normX - 0.5) * 10 : 0;
      const pyShift = pointer.active ? (pointer.normY - 0.5) * 7 : 0;
      const cx = (anchorRect ? anchorRect.left + anchorRect.width * 0.5 : width * 0.48) + pxShift;
      const cy = (anchorRect ? anchorRect.top + anchorRect.height * 0.5 : height * 0.5) + pyShift;
      const clearRx = anchorRect ? Math.max(48, anchorRect.width * 0.54) : 104;
      const clearRy = anchorRect ? Math.max(32, anchorRect.height * 0.5) : 54;
      const vortexR = Math.max(width * 0.56, height * 1.1);

      const aura = ctx.createRadialGradient(cx, cy, 16, cx, cy, vortexR * 0.9);
      aura.addColorStop(0, 'rgba(0, 217, 255, 0.36)');
      aura.addColorStop(0.22, 'rgba(115, 231, 255, 0.22)');
      aura.addColorStop(0.45, 'rgba(54, 123, 255, 0.15)');
      aura.addColorStop(0.72, 'rgba(135, 107, 255, 0.09)');
      aura.addColorStop(1, 'rgba(3, 6, 13, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      const iBox = occludeRect
        ? {
            left: occludeRect.left,
            top: occludeRect.top,
            right: occludeRect.left + occludeRect.width,
            bottom: occludeRect.top + occludeRect.height,
          }
        : null;

      const getOcclusion = (px: number, py: number) => {
        const nx = (px - cx) / clearRx;
        const ny = (py - cy) / clearRy;
        const nd = Math.sqrt(nx * nx + ny * ny);
        if (nd < 0.72) return 0;
        const scoreVis = Math.min(1, (nd - 0.72) / 0.44);
        if (!iBox) return scoreVis;
        const dx = Math.max(iBox.left - px, 0, px - iBox.right);
        const dy = Math.max(iBox.top - py, 0, py - iBox.bottom);
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist === 0) return 0;
        const cardVis = dist < 16 ? dist / 16 : 1;
        return Math.min(scoreVis, cardVis);
      };

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < bgStars.length; i++) {
        const st = bgStars[i];
        const sx = st.x * width;
        const sy = st.y * height;
        const vis = getOcclusion(sx, sy);
        if (vis <= 0.02) continue;
        const twinkle = 0.48 + 0.52 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
        const alpha = twinkle * vis * 0.92;
        if (i % 13 === 0) {
          ctx.fillStyle =
            st.tone === 'cyan'
              ? `rgba(0, 217, 255, ${(alpha * 0.24).toFixed(3)})`
              : `rgba(115, 231, 255, ${(alpha * 0.22).toFixed(3)})`;
          ctx.beginPath();
          safeArc(ctx, sx, sy, st.r * 2.9);
          ctx.fill();
        }
        ctx.fillStyle =
          st.tone === 'cyan'
            ? `rgba(0, 217, 255, ${alpha.toFixed(3)})`
            : st.tone === 'ice'
              ? `rgba(115, 231, 255, ${alpha.toFixed(3)})`
              : `rgba(244, 246, 252, ${(alpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, sx, sy, st.r);
        ctx.fill();
      }

      for (let o = 0; o < vortexParticles.length; o++) {
        const vp = vortexParticles[o];
        const ang = vp.baseAngle + t * vp.speed;
        const rad = vp.rNorm * vortexR;
        const x0 = Math.cos(ang) * rad;
        const z0 = Math.sin(ang) * rad;
        const tiltNow = vp.tilt + (pointer.active ? (pointer.normY - 0.5) * 0.24 : 0);
        const y1 = z0 * Math.sin(tiltNow);
        const z1 = z0 * Math.cos(tiltNow);
        const yawNow = vp.yaw + (pointer.active ? (pointer.normX - 0.5) * 0.2 : 0);
        const x2 = x0 * Math.cos(yawNow) - y1 * Math.sin(yawNow);
        const y2 = x0 * Math.sin(yawNow) + y1 * Math.cos(yawNow);
        const persp = 540 / Math.max(80, 540 - z1);
        const px = cx + x2 * persp;
        const py = cy + y2 * 0.54 * persp;
        if (px < -12 || px > width + 12 || py < -12 || py > height + 12) continue;
        const visV = getOcclusion(px, py);
        if (visV <= 0.02) continue;

        const depthAlpha = Math.max(0.32, Math.min(1, (z1 / Math.max(1, vortexR) + 1.15) * 0.58));
        const pulseV = 0.7 + 0.3 * Math.sin(t * 2.6 + vp.phase);
        const alphaV = Math.min(1, depthAlpha * pulseV * visV * (1.15 - Math.min(0.42, vp.rNorm * 0.32)));
        const rDraw = vp.size * persp;

        if (o % 14 === 0) {
          ctx.fillStyle =
            vp.tone === 'violet'
              ? `rgba(135, 107, 255, ${(alphaV * 0.24).toFixed(3)})`
              : vp.tone === 'starlight'
                ? `rgba(244, 246, 252, ${(alphaV * 0.2).toFixed(3)})`
                : `rgba(0, 217, 255, ${(alphaV * 0.24).toFixed(3)})`;
          const hr = rDraw * 2.8;
          ctx.fillRect(px - hr, py - hr, hr * 2, hr * 2);
        }
        ctx.fillStyle =
          vp.tone === 'starlight'
            ? `rgba(244, 246, 252, ${(alphaV * 0.92).toFixed(3)})`
            : vp.tone === 'violet'
              ? `rgba(135, 107, 255, ${alphaV.toFixed(3)})`
              : vp.tone === 'blue'
                ? `rgba(54, 123, 255, ${alphaV.toFixed(3)})`
                : vp.tone === 'ice'
                  ? `rgba(115, 231, 255, ${alphaV.toFixed(3)})`
                  : `rgba(0, 217, 255, ${alphaV.toFixed(3)})`;
        if (rDraw < 2.15) {
          ctx.fillRect(px - rDraw, py - rDraw, rDraw * 2, rDraw * 2);
        } else {
          ctx.beginPath();
          safeArc(ctx, px, py, rDraw);
          ctx.fill();
        }
      }
      ctx.restore();
    },
  };
}

// 7. AI Cleaning Hero: 18 Concentric Tilted Black-Hole Orbital Rings + Accretion Star-Dust
export function createCleaningBlackHoleRenderer(): StitchRenderer {
  const ringSpecs = [
    { rFrac: 0.18, count: 60, speed: 0.9, size: 1.25, alpha: 0.95, tilt: 0.8, hue: 'white-cyan' },
    { rFrac: 0.21, count: 68, speed: 0.82, size: 1.4, alpha: 0.98, tilt: 0.79, hue: 'ice' },
    { rFrac: 0.25, count: 78, speed: 0.74, size: 1.5, alpha: 0.98, tilt: 0.78, hue: 'cyan' },
    { rFrac: 0.29, count: 86, speed: 0.66, size: 1.45, alpha: 0.95, tilt: 0.77, hue: 'white-cyan' },
    { rFrac: 0.33, count: 94, speed: 0.59, size: 1.45, alpha: 0.94, tilt: 0.76, hue: 'cyan' },
    { rFrac: 0.38, count: 102, speed: 0.52, size: 1.4, alpha: 0.92, tilt: 0.75, hue: 'ice' },
    { rFrac: 0.43, count: 108, speed: 0.46, size: 1.38, alpha: 0.9, tilt: 0.74, hue: 'cyan' },
    { rFrac: 0.48, count: 114, speed: 0.4, size: 1.35, alpha: 0.86, tilt: 0.73, hue: 'violet' },
    { rFrac: 0.54, count: 120, speed: 0.35, size: 1.3, alpha: 0.82, tilt: 0.72, hue: 'cyan' },
    { rFrac: 0.6, count: 126, speed: 0.3, size: 1.25, alpha: 0.78, tilt: 0.71, hue: 'ice' },
    { rFrac: 0.66, count: 132, speed: 0.26, size: 1.22, alpha: 0.72, tilt: 0.7, hue: 'cyan' },
    { rFrac: 0.73, count: 136, speed: 0.22, size: 1.18, alpha: 0.66, tilt: 0.69, hue: 'blue' },
    { rFrac: 0.8, count: 140, speed: 0.19, size: 1.15, alpha: 0.6, tilt: 0.68, hue: 'ice' },
    { rFrac: 0.88, count: 144, speed: 0.16, size: 1.1, alpha: 0.52, tilt: 0.67, hue: 'cyan' },
    { rFrac: 0.96, count: 148, speed: 0.13, size: 1.05, alpha: 0.46, tilt: 0.66, hue: 'violet' },
    { rFrac: 1.05, count: 152, speed: 0.11, size: 1.0, alpha: 0.38, tilt: 0.65, hue: 'ice' },
    { rFrac: 1.14, count: 156, speed: 0.09, size: 0.95, alpha: 0.3, tilt: 0.64, hue: 'cyan' },
    { rFrac: 1.24, count: 160, speed: 0.07, size: 0.9, alpha: 0.24, tilt: 0.63, hue: 'ice' },
  ];

  const rings = ringSpecs.map((spec, r) => ({
    spec,
    pts: Array.from({ length: spec.count }, (_, p) => ({
      ang: (p / spec.count) * Math.PI * 2 + r * 0.37 + Math.sin(p * 3.17 + r) * 0.045,
      rMult: 1 + Math.sin(p * 12.9898 + r * 78.233) * 0.065,
      phase: (p * 0.6180339 + r * 0.23) % 1,
      bright: p % 4 === 0 ? 1.55 : p % 2 === 0 ? 1.1 : 0.78,
      halo: p % 6 === 0,
    })),
  }));

  const accretionDust = Array.from({ length: 880 }, (_, ad) => {
    const u = (ad * 0.6180339887) % 1;
    const rFrac = 0.17 + Math.pow(u, 0.72) * 1.15;
    return {
      rFrac,
      ang: (ad * 2.3999632) % (Math.PI * 2),
      speed: 0.1 + (1.2 - Math.min(1.1, rFrac)) * 0.72,
      size: 0.65 + (ad % 5) * 0.3,
      alpha: 0.42 + Math.max(0, 1.1 - rFrac) * 0.52,
      hue: ad % 7 === 0 ? 'violet' : ad % 3 === 0 ? 'white-cyan' : ad % 2 === 0 ? 'cyan' : 'ice',
      phase: (ad * 0.381966) % 1,
    };
  });

  let smoothShiftX = 0;
  let smoothShiftY = 0;

  return {
    draw(ctx, { width, height, t, dt, pointer }) {
      const targetX = pointer.active ? (pointer.normX - 0.5) * 14 : 0;
      const targetY = pointer.active ? (pointer.normY - 0.5) * 8 : 0;
      const lerp = Math.min(1, dt * 5);
      smoothShiftX += (targetX - smoothShiftX) * lerp;
      smoothShiftY += (targetY - smoothShiftY) * lerp;

      const cx = (width > 640 ? width * 0.88 : width * 0.84) + smoothShiftX;
      const cy = height * 0.22 + smoothShiftY;
      const maxR = Math.max(40, Math.min(height * 1.05, width * 0.38));

      const glowGrad = ctx.createRadialGradient(cx, cy, maxR * 0.11, cx, cy, maxR * 1.3);
      glowGrad.addColorStop(0, 'rgba(3, 6, 13, 1)');
      glowGrad.addColorStop(0.15, 'rgba(0, 217, 255, 0.36)');
      glowGrad.addColorStop(0.32, 'rgba(115, 231, 255, 0.18)');
      glowGrad.addColorStop(0.55, 'rgba(135, 107, 255, 0.09)');
      glowGrad.addColorStop(0.8, 'rgba(0, 217, 255, 0.04)');
      glowGrad.addColorStop(1, 'rgba(3, 6, 13, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      safeArc(ctx, cx, cy, maxR * 1.3);
      ctx.fill();

      const cosR = Math.cos(-0.18);
      const sinR = Math.sin(-0.18);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let dIdx = 0; dIdx < accretionDust.length; dIdx++) {
        const dp = accretionDust[dIdx];
        const da = dp.ang + t * dp.speed;
        const dr = maxR * dp.rFrac;
        const dex = Math.cos(da) * dr;
        const dey = Math.sin(da) * dr * 0.7;
        const dsx = cx + dex * cosR - dey * sinR;
        const dsy = cy + dex * sinR + dey * cosR;
        const dTwinkle = 0.65 + 0.35 * Math.sin(t * 3 + dp.phase * 6.283);
        const dAlpha = Math.min(0.98, dp.alpha * dTwinkle);
        ctx.fillStyle =
          dp.hue === 'violet'
            ? `rgba(135, 107, 255, ${dAlpha.toFixed(3)})`
            : dp.hue === 'white-cyan'
              ? `rgba(225, 252, 255, ${dAlpha.toFixed(3)})`
              : dp.hue === 'ice'
                ? `rgba(155, 240, 255, ${dAlpha.toFixed(3)})`
                : `rgba(0, 217, 255, ${dAlpha.toFixed(3)})`;
        ctx.beginPath();
        safeArc(ctx, dsx, dsy, dp.size);
        ctx.fill();
      }

      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        const { spec: sp, pts } = rings[rIdx];
        const baseRad = maxR * sp.rFrac;
        for (let pIdx = 0; pIdx < pts.length; pIdx++) {
          const pt = pts[pIdx];
          const a = pt.ang + t * sp.speed;
          const ex = Math.cos(a) * baseRad * pt.rMult;
          const ey = Math.sin(a) * baseRad * pt.rMult * sp.tilt;
          const sx = cx + ex * cosR - ey * sinR;
          const sy = cy + ex * sinR + ey * cosR;
          const depth = 0.72 + 0.28 * Math.sin(a);
          const twinkle = 0.75 + 0.25 * Math.sin(t * 2.8 + pt.phase * 6.283);
          const alpha = Math.min(1, sp.alpha * depth * twinkle);
          const rad = sp.size * pt.bright * (0.85 + 0.24 * depth);

          if (pt.halo) {
            ctx.fillStyle = `rgba(0, 217, 255, ${(alpha * 0.28).toFixed(3)})`;
            ctx.beginPath();
            safeArc(ctx, sx, sy, rad * 3.2);
            ctx.fill();
          }
          ctx.fillStyle =
            sp.hue === 'white-cyan'
              ? `rgba(225, 252, 255, ${alpha.toFixed(3)})`
              : sp.hue === 'ice'
                ? `rgba(115, 231, 255, ${alpha.toFixed(3)})`
                : sp.hue === 'violet'
                  ? `rgba(135, 107, 255, ${alpha.toFixed(3)})`
                  : sp.hue === 'blue'
                    ? `rgba(54, 123, 255, ${alpha.toFixed(3)})`
                    : `rgba(0, 217, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          safeArc(ctx, sx, sy, rad);
          ctx.fill();
        }
      }
      ctx.restore();

      const coreR = maxR * 0.145;
      const coreGrad = ctx.createRadialGradient(cx, cy, coreR * 0.42, cx, cy, coreR * 1.45);
      coreGrad.addColorStop(0, 'rgba(3, 6, 13, 1)');
      coreGrad.addColorStop(0.68, 'rgba(3, 6, 13, 0.98)');
      coreGrad.addColorStop(0.84, 'rgba(0, 217, 255, 0.58)');
      coreGrad.addColorStop(0.92, 'rgba(180, 248, 255, 0.34)');
      coreGrad.addColorStop(1, 'rgba(0, 217, 255, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      safeArc(ctx, cx, cy, coreR * 1.45);
      ctx.fill();
    },
  };
}

// 8. Ambient Full-Viewport 3D Neural Starfield & Interconnected Nodes
export function createAmbientNeuralRenderer(): StitchRenderer {
  const bgNodes = Array.from({ length: 78 }, (_, bi) => ({
    x: ((bi * 137.5) % 100) / 100,
    y: ((bi * 293.3 + 19) % 100) / 100,
    z: 0.25 + ((bi * 43) % 75) / 100,
    vx: Math.sin(bi * 1.7) * 0.0045,
    vy: Math.cos(bi * 2.3) * 0.0045,
    r: 0.9 + (bi % 3) * 0.55,
    tone: (bi % 4 === 0 ? 'ice' : bi % 3 === 0 ? 'blue' : 'cyan') as 'ice' | 'blue' | 'cyan',
  }));

  return {
    draw(ctx, { width, height, t }) {
      const projected = bgNodes.map((n) => ({
        sx: ((((n.x + n.vx * t) % 1) + 1) % 1) * width,
        sy: ((((n.y + n.vy * t) % 1) + 1) % 1) * height,
        z: n.z,
        r: n.r,
        tone: n.tone,
      }));
      for (let a = 0; a < projected.length; a++) {
        for (let b = a + 1; b < projected.length; b++) {
          const dx = projected[a].sx - projected[b].sx;
          const dy = projected[a].sy - projected[b].sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < 19000) {
            const la = (1 - Math.sqrt(d2) / 138) * 0.14;
            ctx.strokeStyle = `rgba(0, 217, 255, ${la.toFixed(3)})`;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(projected[a].sx, projected[a].sy);
            ctx.lineTo(projected[b].sx, projected[b].sy);
            ctx.stroke();
          }
        }
      }
      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const alpha = 0.22 + pt.z * 0.36;
        ctx.fillStyle =
          pt.tone === 'ice'
            ? `rgba(115, 231, 255, ${alpha.toFixed(2)})`
            : pt.tone === 'blue'
              ? `rgba(54, 123, 255, ${alpha.toFixed(2)})`
              : `rgba(0, 217, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        safeArc(ctx, pt.sx, pt.sy, pt.r);
        ctx.fill();
      }
    },
  };
}
