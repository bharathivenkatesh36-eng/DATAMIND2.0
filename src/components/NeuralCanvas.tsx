import { useEffect, useRef } from 'react';
import {
  createAmbientNeuralRenderer,
  createCleaningBlackHoleRenderer,
  createDropzoneTunnelRenderer,
  createHealthPillarsRenderer,
  createHealthVortexRenderer,
  createIngestionFunnelRenderer,
  createIngestionGridRenderer,
  createOverviewSphereRenderer,
  type StitchRenderer,
} from '../lib/stitchRenderersCore';
import {
  createAuthGatewayRenderer,
  createAutoPilotVortexRenderer,
  createBrainNetworkRenderer,
  createBusinessShieldRenderer,
  createMlReactorRenderer,
  createPredictionConeRenderer,
  createProjectsConstellationRenderer,
  createRadarLockRenderer,
  createReportBlueprintRenderer,
  createTrainingCanyonRenderer,
} from '../lib/stitchRenderersAdvanced';

export type NeuralCanvasVariant =
  | 'overview-sphere'
  | 'ingestion-grid'
  | 'ingestion-funnel'
  | 'dropzone-tunnel'
  | 'health-pillars'
  | 'health-vortex'
  | 'cleaning-blackhole'
  | 'brain-network'
  | 'radar-lock'
  | 'prediction-cone'
  | 'ml-reactor'
  | 'training-canyon'
  | 'autopilot-vortex'
  | 'business-shield'
  | 'report-blueprint'
  | 'projects-constellation'
  | 'auth-gateway'
  | 'ambient-neural'
  // Backward-compatible aliases
  | 'auth'
  | 'ambient'
  | 'hero'
  | 'vortex'
  | 'brain'
  | 'pillars'
  | 'constellation'
  | 'wave';

interface NeuralCanvasProps {
  variant?: NeuralCanvasVariant;
  className?: string;
  activeKey?: string;
  boost?: number;
  anchorSelector?: string;
  occludeSelector?: string;
}

function resolveRenderer(variant: NeuralCanvasVariant): StitchRenderer {
  switch (variant) {
    case 'overview-sphere':
    case 'hero':
      return createOverviewSphereRenderer();
    case 'ingestion-grid':
      return createIngestionGridRenderer();
    case 'ingestion-funnel':
      return createIngestionFunnelRenderer();
    case 'dropzone-tunnel':
      return createDropzoneTunnelRenderer();
    case 'health-pillars':
    case 'pillars':
      return createHealthPillarsRenderer();
    case 'health-vortex':
      return createHealthVortexRenderer();
    case 'cleaning-blackhole':
    case 'vortex':
      return createCleaningBlackHoleRenderer();
    case 'brain-network':
    case 'brain':
      return createBrainNetworkRenderer();
    case 'radar-lock':
      return createRadarLockRenderer();
    case 'prediction-cone':
    case 'wave':
      return createPredictionConeRenderer();
    case 'ml-reactor':
      return createMlReactorRenderer();
    case 'training-canyon':
      return createTrainingCanyonRenderer();
    case 'autopilot-vortex':
      return createAutoPilotVortexRenderer();
    case 'business-shield':
      return createBusinessShieldRenderer();
    case 'report-blueprint':
      return createReportBlueprintRenderer();
    case 'projects-constellation':
    case 'constellation':
      return createProjectsConstellationRenderer();
    case 'auth-gateway':
    case 'auth':
      return createAuthGatewayRenderer();
    case 'ambient-neural':
    case 'ambient':
    default:
      return createAmbientNeuralRenderer();
  }
}

export function NeuralCanvas({
  variant = 'overview-sphere',
  className = '',
  activeKey = '',
  boost = 1,
  anchorSelector,
  occludeSelector,
}: NeuralCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeKeyRef = useRef(activeKey);
  const boostRef = useRef(boost);
  const anchorSelectorRef = useRef(anchorSelector);
  const occludeSelectorRef = useRef(occludeSelector);

  activeKeyRef.current = activeKey;
  boostRef.current = boost;
  anchorSelectorRef.current = anchorSelector;
  occludeSelectorRef.current = occludeSelector;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderer = resolveRenderer(variant);
    const isFullscreen =
      variant === 'auth-gateway' ||
      variant === 'auth' ||
      variant === 'ambient-neural' ||
      variant === 'ambient' ||
      variant === 'ingestion-grid' ||
      variant === 'health-pillars';

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let destroyed = false;
    let lastNow: number | null = null;
    let time = 0;

    const pointer = {
      x: 0,
      y: 0,
      normX: variant === 'auth-gateway' || variant === 'auth' ? 0.3 : 0.72,
      normY: 0.5,
      active: false,
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = isFullscreen ? window.innerWidth || 1280 : Math.max(120, parent?.clientWidth || 460);
      height = isFullscreen ? window.innerHeight || 800 : Math.max(120, parent?.clientHeight || 240);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getRelativeRect = (selector?: string) => {
      if (!selector) return null;
      const stage = canvas.parentElement;
      if (!stage) return null;
      const target = stage.querySelector(selector);
      if (!target) return null;
      const sRect = stage.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      return {
        left: tRect.left - sRect.left,
        top: tRect.top - sRect.top,
        width: tRect.width,
        height: tRect.height,
      };
    };

    const renderFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      renderer.draw(ctx, {
        width,
        height,
        t: time,
        dt,
        pointer,
        activeKey: activeKeyRef.current,
        boost: boostRef.current,
        anchorRect: getRelativeRect(anchorSelectorRef.current),
        occludeRect: getRelativeRect(occludeSelectorRef.current),
      });
    };

    const animate = (now: number) => {
      if (destroyed) return;
      if (lastNow === null) {
        lastNow = now;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      time += dt;
      renderFrame(dt);
      rafId = window.requestAnimationFrame(animate);
    };

    const onMove = (e: MouseEvent) => {
      if (isFullscreen) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.normX = e.clientX / Math.max(1, window.innerWidth);
        pointer.normY = e.clientY / Math.max(1, window.innerHeight);
        pointer.active = true;
      } else {
        const rect = canvas.getBoundingClientRect();
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom &&
          rect.width > 0 &&
          rect.height > 0
        ) {
          pointer.x = e.clientX - rect.left;
          pointer.y = e.clientY - rect.top;
          pointer.normX = pointer.x / rect.width;
          pointer.normY = pointer.y / rect.height;
          pointer.active = true;
        } else {
          pointer.active = false;
        }
      }
    };

    const onLeave = () => {
      pointer.active = false;
    };

    resize();
    renderFrame(0.016);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas.parentElement || canvas);
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [variant]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
