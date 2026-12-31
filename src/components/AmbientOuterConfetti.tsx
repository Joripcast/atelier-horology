import { useLayoutEffect, useRef } from 'react';

export interface AmbientOuterConfettiProps {
  /** Monotonic animation time in seconds (e.g. countdown elapsed + hold elapsed). */
  elapsedSec: number;
  /** Countdown progress 0..1 (1 during finale), used to escalate confetti density toward climax. */
  progress: number;
  /** Clock scale percentage (30..95) used to keep confetti outside the circle perimeter. */
  clockScale: number;
  offsetX: number;
  offsetY: number;
  accentColor: string;
  isFinale: boolean;
}

interface OuterConfettiPiece {
  baseX: number;
  baseY: number;
  fallSpeed: number;
  swayFreq: number;
  swayAmp: number;
  tumbleFreq: number;
  spinSpeed: number;
  phase: number;
  width: number;
  height: number;
  depth: number;
  colorIndex: number;
  shape: 'ribbon' | 'diamond' | 'ember';
}

const FOIL_COLORS = [
  '#F59E0B',
  '#FDE68A',
  '#38BDF8',
  '#F43F5E',
  '#10B981',
  '#E2E8F0',
] as const;

const OUTER_CONFETTI_COUNT = 160;

const OUTER_PIECES: OuterConfettiPiece[] = Array.from(
  { length: OUTER_CONFETTI_COUNT },
  (_, i) => {
    const depth = 0.45 + ((i * 37) % 55) / 100; // 0.45..1.0 parallax depth
    return {
      baseX: ((i * 0.6180339887) % 1) * 1.04 - 0.02,
      baseY: ((i * 0.3819660113) % 1),
      fallSpeed: (0.018 + (i % 7) * 0.0045) * depth, // slow graceful drift
      swayFreq: 0.45 + (i % 5) * 0.16,
      swayAmp: (0.014 + (i % 4) * 0.007) * depth,
      tumbleFreq: 1.4 + (i % 6) * 0.45,
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.6 + (i % 5) * 0.28),
      phase: i * 1.37,
      width: (5.5 + (i % 4) * 2.2) * (0.7 + depth * 0.45),
      height: (9 + (i % 5) * 2.8) * (0.7 + depth * 0.45),
      depth,
      colorIndex: i % FOIL_COLORS.length,
      shape: i % 6 === 0 ? 'ember' : i % 3 === 0 ? 'diamond' : 'ribbon',
    };
  },
);

/**
 * Full-viewport slow-drifting 3D metallic confetti rendered outside the countdown circle
 * on a single DPR-aware Canvas 2D layer.
 */
export function AmbientOuterConfetti({
  elapsedSec,
  progress,
  clockScale,
  offsetX,
  offsetY,
  accentColor,
  isFinale,
}: AmbientOuterConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const minDim = Math.min(width, height);
    const circleDiameter = minDim * (clockScale / 100);
    const circleRadius = circleDiameter * 0.5;
    const centerX = width * 0.5 + (offsetX / 100) * circleDiameter;
    const centerY = height * 0.5 + (offsetY / 100) * circleDiameter;

    const clampedProgress = Math.min(1, Math.max(0, progress));
    const ramp = Math.pow(clampedProgress, 1.25);
    const activeCount = isFinale
      ? OUTER_CONFETTI_COUNT
      : Math.round(14 + ramp * 106);
    const speedFactor = isFinale ? 1.1 : 0.78;
    const t = elapsedSec * speedFactor;

    for (let i = 0; i < activeCount; i++) {
      const p = OUTER_PIECES[i];
      const yNorm = (p.baseY + t * p.fallSpeed) % 1.12 - 0.06;
      const xNorm = p.baseX + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;

      const px = xNorm * width;
      const py = yNorm * height;

      // Keep outer confetti strictly outside the circle with a soft feather zone
      const dist = Math.hypot(px - centerX, py - centerY);
      const feather = 26;
      if (dist < circleRadius + 4) continue;
      const edgeMask = dist < circleRadius + feather ? (dist - circleRadius - 4) / (feather - 4) : 1;

      const tilt = Math.cos(t * p.tumbleFreq + p.phase);
      const absTilt = Math.abs(tilt);
      const isGlint = absTilt > 0.88 && p.shape !== 'ember';
      const spin = t * p.spinSpeed + p.phase;
      const color = i % 7 === 0 ? accentColor : FOIL_COLORS[p.colorIndex];

      const baseAlpha = (isFinale ? 0.85 : 0.62) * (0.45 + p.depth * 0.55) * edgeMask;
      if (baseAlpha <= 0.02) continue;

      ctx.save();
      ctx.translate(px, py);

      if (p.shape === 'ember') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = baseAlpha * 0.75;
        const r = p.width * 0.75;
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.2);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.rotate(spin);
        ctx.scale(1, Math.max(0.18, absTilt));
        ctx.globalAlpha = baseAlpha;
        ctx.fillStyle = isGlint ? '#FFFFFF' : color;

        if (p.shape === 'diamond') {
          const hw = p.width * 0.55;
          const hh = p.height * 0.55;
          ctx.beginPath();
          ctx.moveTo(0, -hh);
          ctx.lineTo(hw, 0);
          ctx.lineTo(0, hh);
          ctx.lineTo(-hw, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        }
      }

      ctx.restore();
    }
  }, [elapsedSec, progress, clockScale, offsetX, offsetY, accentColor, isFinale]);

  return (
    <div
      data-testid="outer-confetti-layer"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
