import { useEffect, useRef, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';

const ROUTE_LABELS: Record<string, string> = {
  landing: 'DataMind Experience',
  login: 'Neural Gateway',
  overview: 'Intelligence Overview',
  projects: 'Projects Workspace',
  ingestion: 'Upload Data',
  'data-health': 'Data Health',
  'ai-cleaning': 'AI Cleaning',
  'analysis-goal': 'Analysis Goal',
  'goal-dashboard': 'Goal Analytics',
  insights: 'Insights',
  'ml-lab': 'ML Laboratory',
  'autopilot-hub': 'Auto-Pilot Hub',
  'ml-training': 'ML Training',
  predictions: 'Predictions',
  'predictions-business': 'Predictions (Business)',
  'final-report': 'Final Report',
};

/**
 * Brief, sleek Stitch-style neural synaptic transition sweep whenever switching routes.
 * Plays automatically (~520ms) and stays non-blocking so navigation feels fluid and alive.
 */
export function NeuralTransitionOverlay() {
  const { route } = useWorkspace();
  const prevRouteRef = useRef(route);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (prevRouteRef.current === route) return;
    const fromLabel = ROUTE_LABELS[prevRouteRef.current] ?? 'Workspace';
    const toLabel = ROUTE_LABELS[route] ?? 'Workspace';
    prevRouteRef.current = route;

    setLabel(`${fromLabel}  →  ${toLabel}`);
    setActive(true);

    const timer = window.setTimeout(() => {
      setActive(false);
    }, 520);

    return () => window.clearTimeout(timer);
  }, [route]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nodes: { layer: number; x: number; y: number; z: number; seed: number; violet: boolean }[] = [];
    for (let l = 0; l < 5; l++) {
      for (let n = 0; n < 12; n++) {
        const ang = (n / 12) * Math.PI * 2 + l * 0.45;
        const rad = 0.22 + (n % 3) * 0.2;
        nodes.push({
          layer: l,
          x: Math.cos(ang) * rad,
          y: Math.sin(ang) * rad,
          z: l / 4,
          seed: (l * 17 + n) * 0.37,
          violet: (l + n) % 4 === 0,
        });
      }
    }

    let start: number | null = null;
    let rafId = 0;
    const draw = (now: number) => {
      if (start === null) start = now;
      const progress = Math.max(0, Math.min(1, (now - start) / 520));
      ctx.clearRect(0, 0, w, h);
      const fade = Math.max(
        0,
        Math.min(1, progress < 0.25 ? progress / 0.25 : 1 - (progress - 0.25) / 0.75),
      );
      const cx = w * 0.5;
      const cy = h * 0.5;
      const scale = Math.min(w, h) * (0.52 + progress * 0.45);
      const activeLayer = progress * 4;

      const proj = nodes.map((nd) => {
        const persp = 1.6 / Math.max(0.35, 1.6 - (nd.z - progress * 0.65) * 0.9);
        const rx = nd.x * Math.cos(progress * 1.4 + nd.layer * 0.3) - nd.y * Math.sin(progress * 1.4 + nd.layer * 0.3);
        const ry = nd.x * Math.sin(progress * 1.4 + nd.layer * 0.3) + nd.y * Math.cos(progress * 1.4 + nd.layer * 0.3);
        return {
          sx: cx + rx * scale * persp,
          sy: cy + ry * scale * persp,
          layer: nd.layer,
          violet: nd.violet,
          glow: Math.max(0, Math.max(0.18, 1 - Math.abs(nd.layer - activeLayer) * 0.42) * fade),
        };
      });

      ctx.lineWidth = 0.9;
      for (let i = 0; i < proj.length; i++) {
        for (let j = i + 1; j < proj.length; j++) {
          if (Math.abs(proj[i].layer - proj[j].layer) !== 1) continue;
          const dx = proj[i].sx - proj[j].sx;
          const dy = proj[i].sy - proj[j].sy;
          if (dx * dx + dy * dy < 30000) {
            ctx.strokeStyle = `rgba(0, 217, 255, ${(0.28 * proj[i].glow).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(proj[i].sx, proj[i].sy);
            ctx.lineTo(proj[j].sx, proj[j].sy);
            ctx.stroke();
          }
        }
      }
      for (let k = 0; k < proj.length; k++) {
        const p = proj[k];
        const radius = Math.max(0.5, 2.2 + 2.5 * p.glow);
        ctx.fillStyle = p.violet
          ? `rgba(135, 107, 255, ${(0.85 * p.glow).toFixed(3)})`
          : `rgba(0, 217, 255, ${(0.85 * p.glow).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      if (progress < 1) rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none flex flex-col justify-between bg-void-bg/45"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="relative z-10 h-[2px] w-full bg-gradient-to-r from-neural-blue via-electric-cyan to-neural-violet animate-progress" />
      <div className="relative z-10 flex justify-center pb-8">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-electric-cyan/40 bg-midnight-bg/90 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ice-blue shadow-[0_0_24px_rgba(0,217,255,0.28)]">
          <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}
