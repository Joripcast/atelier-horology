import { useLayoutEffect, useRef } from 'react';
import celebrationAnthemUrl from '../assets/audio/celebration-anthem.mp3';
import {
  CELEBRATION_HOLD_DURATION_MS,
  type MidnightCountdownState,
  type YearDigitRoll,
} from '../core/clockMath';
import {
  playCelebrationChime,
  playCountdownSwoosh,
  playCountdownTick,
  startCelebrationAnthem,
  stopCelebrationAnthem,
} from '../core/countdownAudio';
import type { ClockPalette } from '../core/types';
import { Globe3DSilhouette } from './Globe3DSilhouette';

export interface MidnightMechanicalDrumProps {
  countdown: MidnightCountdownState;
  palette: ClockPalette;
  accentColor: string;
  sponsorLogo?: string | null;
}

const CONFETTI_COLORS = [
  '#F59E0B',
  '#F43F5E',
  '#38BDF8',
  '#10B981',
  '#A78BFA',
  '#FB7185',
] as const;

const CONFETTI_ITEMS = Array.from({ length: 72 }, (_, i) => ({
  id: i,
  angleDeg: (i * 137.5) % 360,
  baseRadius: 16 + ((i * 19) % 30),
  speed: 0.75 + (i % 6) * 0.25,
  spin: (i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 110),
  width: i % 3 === 0 ? 12 : 7,
  height: i % 2 === 0 ? 18 : 10,
  colorIndex: i % CONFETTI_COLORS.length,
}));

const FIREWORK_BURSTS = [
  { id: 0, cx: 0.18, cy: 0.24, offset: 0.0, rays: 16, colorIndex: 0 },
  { id: 1, cx: 0.82, cy: 0.22, offset: 0.08, rays: 18, colorIndex: 1 },
  { id: 2, cx: 0.15, cy: 0.7, offset: 0.16, rays: 16, colorIndex: 2 },
  { id: 3, cx: 0.85, cy: 0.68, offset: 0.24, rays: 18, colorIndex: 3 },
  { id: 4, cx: 0.5, cy: 0.14, offset: 0.32, rays: 20, colorIndex: 4 },
  { id: 5, cx: 0.32, cy: 0.4, offset: 0.4, rays: 14, colorIndex: 5 },
  { id: 6, cx: 0.68, cy: 0.42, offset: 0.48, rays: 14, colorIndex: 0 },
  { id: 7, cx: 0.28, cy: 0.82, offset: 0.56, rays: 14, colorIndex: 1 },
  { id: 8, cx: 0.72, cy: 0.82, offset: 0.64, rays: 14, colorIndex: 2 },
  { id: 9, cx: 0.5, cy: 0.86, offset: 0.72, rays: 18, colorIndex: 4 },
  { id: 10, cx: 0.24, cy: 0.54, offset: 0.8, rays: 14, colorIndex: 3 },
  { id: 11, cx: 0.76, cy: 0.54, offset: 0.86, rays: 14, colorIndex: 5 },
  { id: 12, cx: 0.38, cy: 0.2, offset: 0.91, rays: 16, colorIndex: 1 },
  { id: 13, cx: 0.62, cy: 0.2, offset: 0.96, rays: 16, colorIndex: 2 },
] as const;

const PRECOMPUTED_BURST_RAYS = FIREWORK_BURSTS.map((burst) =>
  Array.from({ length: burst.rays }, (_, idx) => {
    const rad = (idx * 2 * Math.PI) / burst.rays;
    const innerRad = rad + 0.21;
    return {
      cos: Math.cos(rad),
      sin: Math.sin(rad),
      innerCos: Math.cos(innerRad),
      innerSin: Math.sin(innerRad),
    };
  }),
);

interface GlassFlipDigitProps {
  digit: YearDigitRoll;
  accentColor: string;
  isHighlighted?: boolean;
  sizeVariant: 'hero' | 'year';
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(255, 255, 255, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface BeveledGlassTextProps {
  text: string;
  accentColor: string;
  isHighlighted?: boolean;
  bevelScale: 'hero' | 'year' | 'word';
}

/**
 * Composited glassmorphic text with 100%-filled frosted body,
 * top-left chamfered highlight bevel, bottom-right 3D thickness edge,
 * and front specular catchlight via CSS ::before/::after (zero internal stroke seams,
 * single clean DOM text node).
 */
function BeveledGlassText({
  text,
  accentColor,
  isHighlighted = false,
  bevelScale,
}: BeveledGlassTextProps) {
  const isHero = bevelScale === 'hero';
  const topLeftOffset = isHero ? '-1.5px -1.5px 0px' : '-1px -1px 0px';
  const extrusionColor = isHighlighted ? hexToRgba(accentColor, 0.5) : 'rgba(6, 10, 18, 0.68)';

  const frostedBodyGradient = isHighlighted
    ? `linear-gradient(155deg, rgba(255,255,255,0.96) 0%, ${hexToRgba(accentColor, 0.74)} 34%, ${hexToRgba(accentColor, 0.6)} 64%, rgba(255,255,255,0.9) 100%)`
    : 'linear-gradient(155deg, rgba(255,255,255,0.94) 0%, rgba(226,238,255,0.64) 32%, rgba(202,222,248,0.54) 60%, rgba(240,247,255,0.86) 100%)';

  const bevelAndShadowFilter = isHero
    ? `drop-shadow(${topLeftOffset} rgba(255,255,255,0.88)) drop-shadow(1.5px 2px 0px ${extrusionColor}) drop-shadow(3px 4.5px 0px rgba(4,7,14,0.58)) drop-shadow(5px 7px 0px rgba(2,4,10,0.42)) drop-shadow(0 24px 40px ${isHighlighted ? hexToRgba(accentColor, 0.45) : 'rgba(0,0,0,0.7)'})`
    : `drop-shadow(${topLeftOffset} rgba(255,255,255,0.88)) drop-shadow(1px 1.5px 0px ${extrusionColor}) drop-shadow(2.5px 3.5px 0px rgba(4,7,14,0.52)) drop-shadow(0 14px 26px ${isHighlighted ? hexToRgba(accentColor, 0.4) : 'rgba(0,0,0,0.62)'})`;

  return (
    <span
      data-text={text}
      className="beveled-glass-glyph"
      style={{
        backgroundImage: frostedBodyGradient,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        filter: bevelAndShadowFilter,
      }}
    >
      {text}
    </span>
  );
}

/**
 * Box-free filled glassmorphic 3D-mechanical flipping digit with physical chamfered bevel.
 */
function GlassFlipDigit({
  digit,
  accentColor,
  isHighlighted = false,
  sizeVariant,
}: GlassFlipDigitProps) {
  const isHero = sizeVariant === 'hero';
  const p = Math.min(1, Math.max(0, digit.rollProgress));

  const fontSize = isHero ? '92cqh' : '34cqh';

  const easedFlip = p < 0.5 ? 0.5 * Math.pow(p * 2, 2.2) : 1 - 0.5 * Math.pow((1 - p) * 2, 2.2);
  const showingNext = easedFlip >= 0.5;
  const activeChar = showingNext ? digit.next : digit.current;
  const flipAngle =
    p === 0 ? 0 : easedFlip < 0.5 ? -(easedFlip / 0.5) * 86 : (1 - (easedFlip - 0.5) / 0.5) * 86;
  const flipOpacity =
    p === 0
      ? 1
      : easedFlip < 0.5
        ? Math.max(0.2, 1 - easedFlip * 1.5)
        : Math.min(1, 0.2 + (easedFlip - 0.5) * 1.5);

  const activeHighlight = isHighlighted || showingNext;

  const zPop = isHero ? 16 + Math.sin(easedFlip * Math.PI) * 44 : 8 + Math.sin(easedFlip * Math.PI) * 18;

  return (
    <span
      className="font-display-sans tabular-nums inline-flex shrink-0 items-center justify-center leading-none font-bold select-none"
      style={{
        fontSize,
        width: '0.68em',
        marginInline: '-0.05em',
        perspective: isHero ? '900px' : '560px',
        transformStyle: 'preserve-3d',
      }}
    >
      <span
        className="inline-block"
        style={{
          transformOrigin: showingNext ? '50% 45%' : '50% 55%',
          transform: `translateZ(${zPop.toFixed(1)}px) rotateX(${flipAngle.toFixed(2)}deg)`,
          opacity: flipOpacity,
          backfaceVisibility: 'hidden',
        }}
      >
        <BeveledGlassText
          text={activeChar}
          accentColor={accentColor}
          isHighlighted={activeHighlight}
          bevelScale={sizeVariant}
        />
      </span>
    </span>
  );
}

const TICK_INDICES = Array.from({ length: 60 }, (_, i) => i);

/**
 * 60-tick precision countdown ring + luminous rotating perimeter light halo.
 */
function CountdownTickRing({
  phase,
  displaySeconds,
  accentColor,
  isFinale,
  isDecadeMilestone = false,
}: {
  phase: number;
  displaySeconds: number;
  accentColor: string;
  isFinale: boolean;
  isDecadeMilestone?: boolean;
}) {
  const sweepDeg = (phase * (isFinale ? 720 : 360 * 4)) % 360;
  const elapsedTicks = Math.max(0, Math.min(60, 60 - displaySeconds));
  const activeTick = elapsedTicks % 60;

  return (
    <div
      data-testid="countdown-tick-ring"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-full"
    >
      {/* Rotating luminous perimeter light arc */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          willChange: 'transform',
          transform: `rotate(${sweepDeg.toFixed(1)}deg)`,
          background: `conic-gradient(from 0deg, transparent 0deg, ${hexToRgba(accentColor, 0.25)} 26deg, ${accentColor} 54deg, rgba(255,255,255,0.95) 62deg, ${accentColor} 70deg, transparent 104deg, transparent 180deg, rgba(245,158,11,0.22) 208deg, #38BDF8 236deg, rgba(255,255,255,0.9) 244deg, #38BDF8 252deg, transparent 288deg)`,
          WebkitMaskImage:
            'radial-gradient(closest-side, transparent 98.2%, black 98.7%, black 100%)',
          maskImage:
            'radial-gradient(closest-side, transparent 98.2%, black 98.7%, black 100%)',
          opacity: isFinale || isDecadeMilestone ? 1 : 0.85,
        }}
      />

      {/* 60 precision luminous radial tick marks */}
      {TICK_INDICES.map((i) => {
        const isMajor = i % 5 === 0;
        let bg = isMajor
          ? 'rgba(255, 255, 255, 0.32)'
          : 'rgba(255, 255, 255, 0.16)';
        let glow = 'none';

        if (isFinale) {
          const wave = Math.sin(phase * Math.PI * 16 - i * 0.25);
          bg =
            wave > 0.35
              ? '#FFFFFF'
              : i % 2 === 0
                ? accentColor
                : CONFETTI_COLORS[i % CONFETTI_COLORS.length];
          glow = isMajor && wave > 0.35 ? `0 0 8px ${bg}` : 'none';
        } else if (isDecadeMilestone && isMajor) {
          bg = '#FFFFFF';
          glow = `0 0 12px 2px #FFFFFF, 0 0 22px ${accentColor}`;
        } else if (i === activeTick) {
          bg = '#FFFFFF';
          glow = `0 0 10px 2px #FFFFFF, 0 0 18px ${accentColor}`;
        } else if (i < elapsedTicks) {
          bg = accentColor;
          glow = isMajor ? `0 0 6px ${hexToRgba(accentColor, 0.8)}` : 'none';
        }

        return (
          <span
            key={i}
            className="absolute inset-0"
            style={{ transform: `rotate(${i * 6}deg)` }}
          >
            <span
              className="absolute left-1/2 top-[0.9%] -translate-x-1/2 rounded-full"
              style={{
                width: isMajor ? '0.5%' : '0.28%',
                height: isMajor ? '2.8%' : '1.7%',
                backgroundColor: bg,
                boxShadow: glow,
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

/**
 * High-performance Canvas 2D additive-blended Fireworks + 3D Confetti renderer
 * (single DOM node, zero layout/box-shadow thrashing, smooth exponential fade-out).
 */
function FireworksAndConfettiLayer({
  phase,
  accentColor,
  intensive,
}: {
  phase: number;
  accentColor: string;
  intensive: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth || 600;
    const height = canvas.clientHeight || 600;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    const minDim = Math.min(width, height);
    const speedMultiplier = intensive ? 4.2 : 8.5;

    // Draw multi-tier additive firework bursts
    for (let b = 0; b < FIREWORK_BURSTS.length; b++) {
      const burst = FIREWORK_BURSTS[b];
      const rays = PRECOMPUTED_BURST_RAYS[b];
      const cycle = (phase * speedMultiplier + burst.offset) % 1;
      const easeOut = 1 - Math.pow(1 - cycle, 3);
      const burstOpacity =
        cycle < 0.14 ? cycle / 0.14 : Math.pow(Math.max(0, 1 - (cycle - 0.14) / 0.86), 1.8);

      if (burstOpacity <= 0.01) continue;

      const color = burst.id === 0 ? accentColor : CONFETTI_COLORS[burst.colorIndex];
      const bx = burst.cx * width;
      const by = burst.cy * height;
      const maxR = (intensive ? 0.27 : 0.2) * minDim;
      const r = maxR * (0.08 + easeOut * 0.92);
      const gravityDrop = cycle * cycle * (intensive ? 0.055 : 0.035) * minDim;

      // Ambient burst glow bloom + hot white core flash
      const coreAlpha = Math.max(0, 1 - cycle * 1.9) * burstOpacity;
      if (coreAlpha > 0.01) {
        ctx.globalAlpha = coreAlpha;
        const bloomR = minDim * (intensive ? 0.08 : 0.055);
        const grad = ctx.createRadialGradient(bx, by, 0, bx, by, bloomR);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.28, color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(bx, by, bloomR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer spark trails with realistic gravity droop
      ctx.globalAlpha = burstOpacity * 0.95;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.lineWidth = intensive ? 3.4 : 2.5;
      const trailLen = (intensive ? 0.048 : 0.034) * minDim * (1 - cycle * 0.55);

      ctx.beginPath();
      for (let i = 0; i < rays.length; i++) {
        const ray = rays[i];
        const x2 = bx + ray.cos * r;
        const y2 = by + ray.sin * r + gravityDrop;
        const x1 = bx + ray.cos * Math.max(0, r - trailLen);
        const y1 = by + ray.sin * Math.max(0, r - trailLen) + gravityDrop * 0.72;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();

      // Inner crisp white-gold micro-sparks
      ctx.globalAlpha = burstOpacity * 0.88;
      ctx.strokeStyle = '#FFFBEB';
      ctx.lineWidth = intensive ? 1.9 : 1.4;
      const innerR = r * 0.58;
      const innerLen = trailLen * 0.55;
      ctx.beginPath();
      for (let i = 0; i < rays.length; i++) {
        const ray = rays[i];
        const x2 = bx + ray.innerCos * innerR;
        const y2 = by + ray.innerSin * innerR + gravityDrop * 0.65;
        const x1 = bx + ray.innerCos * Math.max(0, innerR - innerLen);
        const y1 = by + ray.innerSin * Math.max(0, innerR - innerLen) + gravityDrop * 0.45;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
    }

    // Draw luminous 3D-projected confetti
    for (let i = 0; i < CONFETTI_ITEMS.length; i++) {
      const item = CONFETTI_ITEMS[i];
      const travel = (phase * item.speed * (intensive ? 3.2 : 2.0) + item.id * 0.09) % 1;
      const radiusPct = intensive
        ? 0.1 + travel * 0.42
        : item.baseRadius / 100 + Math.sin(travel * Math.PI) * 0.14;
      const rad = ((item.angleDeg + travel * 45) * Math.PI) / 180;
      const x = (0.5 + Math.cos(rad) * radiusPct) * width;
      const y = (0.5 + Math.sin(rad) * radiusPct) * height;
      const rotZ = ((item.spin * travel) * Math.PI) / 180;
      const tilt = Math.abs(Math.cos(((item.id * 45 + travel * 360) * Math.PI) / 180));
      const alpha = intensive
        ? Math.sin(travel * Math.PI) * 0.92
        : (0.35 + Math.sin(travel * Math.PI) * 0.55);

      if (alpha <= 0.02) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rotZ);
      ctx.scale(1, Math.max(0.25, tilt));
      ctx.fillStyle = item.id % 5 === 0 ? accentColor : CONFETTI_COLORS[item.colorIndex];
      ctx.fillRect(-item.width / 2, -item.height / 2, item.width, item.height);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }, [phase, accentColor, intensive]);

  return (
    <div
      data-testid="fireworks-layer"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

/**
 * Full-scale Transparent Glassmorphic 3D-Flip countdown (ONLY huge countdown numbers
 * during 23:59:00..23:59:59; year appears ONLY during the 10-second celebration
 * "Selamat Tahun Baru [Tahun]" at 00:00:00..00:00:09).
 */
export function MidnightMechanicalDrum({
  countdown,
  palette: _palette,
  accentColor,
  sponsorLogo = null,
}: MidnightMechanicalDrumProps) {
  const lastSoundSecondRef = useRef<number | null>(null);
  const wasMidnightHoldRef = useRef<boolean>(false);

  useLayoutEffect(() => {
    const holdDurationSec = CELEBRATION_HOLD_DURATION_MS / 1000;

    if (!countdown.isActive) {
      lastSoundSecondRef.current = null;
      if (wasMidnightHoldRef.current) {
        wasMidnightHoldRef.current = false;
        stopCelebrationAnthem();
      }
      return;
    }

    if (countdown.isMidnightHold) {
      if (!wasMidnightHoldRef.current) {
        wasMidnightHoldRef.current = true;
        playCelebrationChime();
        startCelebrationAnthem(
          celebrationAnthemUrl,
          countdown.holdProgress * holdDurationSec,
          holdDurationSec,
        );
      }
      lastSoundSecondRef.current = null;
      return;
    }

    if (wasMidnightHoldRef.current) {
      wasMidnightHoldRef.current = false;
      stopCelebrationAnthem();
    }
    const sec = countdown.displaySeconds;
    if (lastSoundSecondRef.current !== sec) {
      lastSoundSecondRef.current = sec;
      const isAccented = sec % 10 === 0 || sec <= 10;
      playCountdownTick(isAccented);
      if (sec <= 20 || sec % 10 === 0) {
        playCountdownSwoosh(sec <= 10 ? 1.15 : sec % 10 === 0 ? 1.0 : 0.85);
      }
    }
  }, [
    countdown.isActive,
    countdown.isMidnightHold,
    countdown.displaySeconds,
    countdown.holdProgress,
  ]);

  useLayoutEffect(() => {
    return () => {
      stopCelebrationAnthem();
    };
  }, []);

  if (!countdown.isActive) {
    return null;
  }

const CELEBRATION_GREETINGS: readonly (readonly (readonly string[])[])[] = [
  [['Selamat'], ['Tahun', 'Baru']],
  [['Happy'], ['New', 'Year']],
  [['Bonne'], ['Année']],
] as const;

  // Anthem-length rolling celebration (253s): rotates ID -> EN -> FR-CA every 5 seconds
  if (countdown.isMidnightHold) {
    const holdDurationSec = CELEBRATION_HOLD_DURATION_MS / 1000;
    const hp = countdown.holdProgress; // 0..1 across 253 seconds
    const holdSec = hp * holdDurationSec;
    const loopIndex = Math.floor(holdSec / 5);
    const lines = CELEBRATION_GREETINGS[loopIndex % CELEBRATION_GREETINGS.length];
    const flatWords = lines.flat();
    const loopSec = holdSec % 5; // 5-second repeating loop
    const loopPhase = loopSec / 5;
    const finaleBeat = holdSec % 1;
    const finaleBeatEase = 1 - Math.pow(1 - finaleBeat, 3);
    const finaleBeatFade = Math.pow(Math.max(0, 1 - finaleBeat), 2.2);
    const finaleEcho = Math.max(0, Math.min(1, (finaleBeat - 0.14) / 0.86));
    const finaleEchoEase = 1 - Math.pow(1 - finaleEcho, 3);
    const finaleEchoFade = Math.pow(Math.max(0, 1 - finaleEcho), 2.2);
    // Smooth fade-in on midnight arrival (0..1.5s) and smooth fade-out before returning to clock (last 4s)
    const finaleEnter = Math.min(1, holdSec / 1.5);
    const finaleEnterEase = 1 - Math.pow(1 - finaleEnter, 3);
    const fadeOutStartSec = holdDurationSec - 4;
    const finaleExit =
      holdSec > fadeOutStartSec
        ? Math.pow(Math.max(0, 1 - (holdSec - fadeOutStartSec) / 4), 1.8)
        : 1;
    const finaleScale = (0.95 + finaleEnterEase * 0.05) * (0.96 + finaleExit * 0.04);

    return (
      <div
        data-testid="midnight-mechanical-drum"
        aria-label={`${flatWords.join(' ')} ${countdown.currentYear}`}
        className="relative flex h-full w-full items-center justify-center select-none p-[4%]"
        style={{
          perspective: '1200px',
          opacity: finaleEnterEase * finaleExit,
          transform: `scale(${finaleScale.toFixed(3)})`,
          willChange: 'transform, opacity',
        }}
      >
        {/* Grand finale rhythmic halo shockwave + persistent luminous corona */}
        <div
          data-testid="finale-halo-effect"
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4%] rounded-full"
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              transform: 'scale(1.03)',
              border: '3px solid rgba(255,255,255,0.9)',
              boxShadow: `0 0 64px 16px ${accentColor}, 0 0 120px 32px ${hexToRgba(accentColor, 0.58)}`,
              opacity: 0.88,
            }}
          />
          <div
            className="absolute inset-0 rounded-full"
            style={{
              willChange: 'transform, opacity',
              transform: `scale(${(0.92 + finaleBeatEase * 0.24).toFixed(3)})`,
              opacity: finaleBeatFade * 0.85,
              border: `3px solid ${accentColor}`,
              boxShadow: `0 0 42px 10px ${accentColor}, 0 0 84px 20px ${hexToRgba(accentColor, 0.5)}`,
            }}
          />
          <div
            className="absolute inset-0 rounded-full"
            style={{
              willChange: 'transform, opacity',
              transform: `scale(${(0.95 + finaleEchoEase * 0.18).toFixed(3)})`,
              opacity: finaleEchoFade * 0.72,
              border: '2px solid rgba(255,255,255,0.9)',
              boxShadow: '0 0 28px 6px rgba(255,255,255,0.72)',
            }}
          />
        </div>

        <div
          className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full border-2 px-[8%]"
          style={{
            backgroundColor: 'transparent',
            borderColor: '#FFFFFF',
            boxShadow: `0 0 68px 18px ${hexToRgba(accentColor, 0.82)}, 0 0 128px 34px ${hexToRgba(accentColor, 0.45)}, inset 0 0 76px ${hexToRgba(accentColor, 0.38)}, inset 0 0 28px rgba(255,255,255,0.35)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Rotating celebratory spotlight beams */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              transform: `rotate(${(holdSec * 18).toFixed(1)}deg)`,
              background: `conic-gradient(from 0deg, transparent 0deg, ${hexToRgba(accentColor, 0.22)} 18deg, transparent 36deg, rgba(255,255,255,0.14) 72deg, transparent 90deg, ${hexToRgba('#F59E0B', 0.18)} 135deg, transparent 155deg, ${hexToRgba(accentColor, 0.22)} 195deg, transparent 215deg, rgba(56,189,248,0.18) 265deg, transparent 285deg, rgba(255,255,255,0.14) 325deg, transparent 360deg)`,
            }}
          />
          <CountdownTickRing
            phase={holdSec / 10}
            displaySeconds={0}
            accentColor={accentColor}
            isFinale={true}
          />
          <FireworksAndConfettiLayer
            phase={holdSec / 10}
            accentColor={accentColor}
            intensive={true}
          />

          <div
            className="relative z-20 flex flex-col items-center justify-center px-[1cqh] text-center"
            style={{
              width: '78%',
              height: '74%',
              containerType: 'size',
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className="flex w-full flex-col items-center justify-center gap-y-[0.8cqh]"
              style={{ height: '36cqh' }}
            >
              {lines.map((lineWords, lineIdx) => (
                <div
                  key={lineIdx}
                  className="flex items-center justify-center gap-x-[2.4cqh] whitespace-nowrap"
                >
                  {lineWords.map((word, wordIdx) => {
                    const idx = lineIdx === 0 ? wordIdx : lines[0].length + wordIdx;
                    const wave = Math.sin(loopPhase * Math.PI * 2 - idx * 0.65);
                    const enter = Math.min(1, Math.max(0, (loopSec - idx * 0.25) / 0.65));
                    const enterEase = 1 - Math.pow(1 - enter, 3);
                    const exit =
                      loopSec > 4.2
                        ? Math.pow(Math.max(0, 1 - (loopSec - 4.2) / 0.8), 1.8)
                        : 1;
                    const rotateX = (1 - enterEase) * -90 + wave * 10;
                    return (
                      <span
                        key={word}
                        className="font-display-sans font-bold leading-[0.98] tracking-tight"
                        style={{
                          fontSize: '16.5cqh',
                          opacity: enterEase * exit,
                          transform: `rotateX(${rotateX.toFixed(1)}deg) translateZ(${(20 + wave * 12).toFixed(1)}px)`,
                        }}
                      >
                        <BeveledGlassText
                          text={word}
                          accentColor={accentColor}
                          bevelScale="word"
                        />
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>

            <div
              className="mt-[1.5cqh] flex items-center justify-center"
              style={{
                transform: `rotateX(${(Math.sin(loopPhase * Math.PI * 2) * 8).toFixed(1)}deg) translateZ(34px)`,
                transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {countdown.currentYear.split('').map((ch, idx) => (
                <GlassFlipDigit
                  key={idx}
                  digit={{ current: ch, next: ch, rollProgress: 0 }}
                  accentColor={accentColor}
                  isHighlighted={true}
                  sizeVariant="year"
                />
              ))}
            </div>

            {sponsorLogo && (
              <div
                className="mt-[2cqh] flex w-full items-center justify-center"
                style={{ height: '13cqh', transform: 'translateZ(26px)' }}
              >
                <img
                  src={sponsorLogo}
                  alt="Logo Sponsor"
                  data-testid="sponsor-logo"
                  className="mx-auto h-full max-w-48 object-contain"
                  style={{ filter: 'drop-shadow(0 6px 16px rgba(0,0,0,0.45))' }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Countdown active (23:59:00..23:59:59 -> 60..1, single digits without leading zero, then greeting at 00:00:00)
  const secondsStr = String(countdown.displaySeconds);
  const nextSecondsStr = String(Math.max(1, countdown.displaySeconds - 1));

  const subSecond = (countdown.progress * 60) % 1;
  const flipRoll = subSecond > 0.65 ? (subSecond - 0.65) / 0.35 : 0;

  // Progressive radiance ramp: grows continuously brighter as countdown approaches 01 -> midnight
  const glowRamp = Math.pow(Math.min(1, Math.max(0, countdown.progress)), 1.35);
  const isDecadeMilestone = countdown.displaySeconds % 10 === 0;
  const isDecadeTail =
    countdown.displaySeconds % 10 === 9 && subSecond < 0.45 && countdown.displaySeconds > 10;
  const isFinalStretch = countdown.displaySeconds <= 10;
  const isLastCount = countdown.displaySeconds <= 1;
  const hasHalo = isDecadeMilestone || isDecadeTail || isFinalStretch;

  // Smooth 1.45s ease-out envelope for decade halo so it fades to 0 before unmounting
  const decadeAge = isDecadeMilestone ? subSecond : isDecadeTail ? 1 + subSecond : -1;
  const haloRawT =
    decadeAge >= 0 ? Math.min(1, decadeAge / 1.45) : isFinalStretch ? subSecond : 1;
  const haloEaseOut = 1 - Math.pow(1 - haloRawT, 3);
  const haloPulse = hasHalo ? Math.pow(Math.max(0, 1 - haloRawT), 2.5) : 0;
  const haloStrength = isLastCount ? 1.25 : isDecadeMilestone || isDecadeTail ? 1 : 0.78;
  const echoT = hasHalo ? Math.max(0, Math.min(1, (haloRawT - 0.1) / 0.9)) : 1;
  const echoEaseOut = 1 - Math.pow(1 - echoT, 3);
  const echoFade = hasHalo ? Math.pow(Math.max(0, 1 - echoT), 2.4) : 0;

  // Progressive circle glow values that intensify as countdown nears midnight
  const baseOuterBlur = 18 + glowRamp * 54;
  const baseOuterSpread = 2 + glowRamp * 14;
  const baseOuterAlpha = 0.22 + glowRamp * 0.68;
  const baseInnerBlur = 22 + glowRamp * 48;
  const baseInnerAlpha = 0.08 + glowRamp * 0.36;

  const circleBoxShadow =
    isDecadeMilestone || isLastCount
      ? `0 0 ${(64 + glowRamp * 28).toFixed(0)}px ${(16 + glowRamp * 8).toFixed(0)}px ${hexToRgba(accentColor, 0.92)}, 0 0 ${(120 + glowRamp * 40).toFixed(0)}px ${(28 + glowRamp * 12).toFixed(0)}px ${hexToRgba(accentColor, 0.56)}, inset 0 0 76px ${hexToRgba(accentColor, 0.48)}, inset 0 0 30px rgba(255,255,255,0.5)`
      : `0 0 ${baseOuterBlur.toFixed(0)}px ${baseOuterSpread.toFixed(0)}px ${hexToRgba(accentColor, baseOuterAlpha)}, 0 0 ${(baseOuterBlur * 1.85).toFixed(0)}px ${(baseOuterSpread * 1.6).toFixed(0)}px ${hexToRgba(accentColor, baseOuterAlpha * 0.5)}, inset 0 0 ${baseInnerBlur.toFixed(0)}px ${hexToRgba(accentColor, baseInnerAlpha)}`;

  const secDigits: YearDigitRoll[] = secondsStr.split('').map((cur, idx) => {
    const canFlipSameLength =
      countdown.displaySeconds > 1 && secondsStr.length === nextSecondsStr.length;
    const nxt = canFlipSameLength ? nextSecondsStr[idx] : cur;
    return {
      current: cur,
      next: nxt,
      rollProgress: cur !== nxt ? flipRoll : 0,
    };
  });

  return (
    <div
      data-testid="midnight-mechanical-drum"
      aria-label="Hitung mundur 3D menuju tengah malam"
      className="relative flex h-full w-full items-center justify-center select-none p-[3%]"
      style={{ perspective: '1300px' }}
    >
      {/* Dramatic expanding Halo shockwaves on every multiple of 10 AND throughout the final 10s / last count */}
      {hasHalo && (
        <div
          data-testid="decade-halo-effect"
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] rounded-full"
          style={{
            opacity:
              isLastCount && subSecond > 0.55
                ? Math.pow(Math.max(0, 1 - (subSecond - 0.55) / 0.45), 1.6)
                : 1,
            willChange: 'opacity',
          }}
        >
          {/* Persistent outer corona on the very last count (01 / 00) */}
          {isLastCount && (
            <div
              className="absolute inset-0 rounded-full"
              style={{
                transform: 'scale(1.04)',
                border: '3px solid rgba(255,255,255,0.92)',
                boxShadow: `0 0 64px 18px ${accentColor}, 0 0 120px 36px ${hexToRgba(accentColor, 0.65)}`,
                opacity: 0.9,
              }}
            />
          )}

          {/* Primary expanding shockwave halo ring */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              willChange: 'transform, opacity',
              transform: `scale(${(0.9 + haloEaseOut * (0.26 * haloStrength)).toFixed(3)})`,
              opacity: Math.max(0, haloPulse * Math.min(1, 0.95 * haloStrength)),
              border: `${isLastCount ? 4 : 3}px solid ${accentColor}`,
              boxShadow: `0 0 44px 10px ${accentColor}, 0 0 92px 24px ${hexToRgba(accentColor, 0.58)}, inset 0 0 36px rgba(255,255,255,0.45)`,
            }}
          />

          {/* Secondary crisp white echo ring */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              willChange: 'transform, opacity',
              transform: `scale(${(0.94 + echoEaseOut * (0.2 * haloStrength)).toFixed(3)})`,
              opacity: Math.max(0, echoFade * (isLastCount ? 0.95 : 0.78)),
              border: '2px solid rgba(255,255,255,0.92)',
              boxShadow: `0 0 28px 6px rgba(255,255,255,0.78), 0 0 58px 14px ${hexToRgba(accentColor, 0.52)}`,
            }}
          />
        </div>
      )}

      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2"
        style={{
          backgroundColor: 'transparent',
          borderColor:
            isDecadeMilestone || isLastCount
              ? '#FFFFFF'
              : hexToRgba(accentColor, 0.38 + glowRamp * 0.62),
          boxShadow: circleBoxShadow,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Progressive radial inner backlight: grows brighter as countdown nears 00 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle, rgba(255,255,255,${(0.06 + glowRamp * 0.2 + haloPulse * 0.14).toFixed(2)}) 0%, ${hexToRgba(accentColor, 0.08 + glowRamp * 0.32 + haloPulse * 0.18)} 38%, transparent 74%)`,
          }}
        />

        <CountdownTickRing
          phase={countdown.progress}
          displaySeconds={countdown.displaySeconds}
          accentColor={accentColor}
          isFinale={false}
          isDecadeMilestone={isDecadeMilestone || isLastCount}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity:
              isLastCount && subSecond > 0.55
                ? Math.pow(Math.max(0, 1 - (subSecond - 0.55) / 0.45), 1.6)
                : 1,
          }}
        >
          <Globe3DSilhouette
            yawRad={1.85 + countdown.progress * 60 * 0.28}
            accentColor={accentColor}
            intensity={0.85 + glowRamp * 0.45}
          />
        </div>
        <FireworksAndConfettiLayer
          phase={countdown.progress}
          accentColor={accentColor}
          intensive={isFinalStretch || isDecadeMilestone}
        />

        {/* 3D Orbital Gyro Depth Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8%] rounded-full border"
          style={{
            borderColor: hexToRgba(accentColor, 0.28 + glowRamp * 0.35),
            boxShadow: `0 0 18px ${hexToRgba(accentColor, 0.22)}`,
            transform: `rotateX(68deg) rotateY(16deg) rotateZ(${(countdown.progress * 360 * 1.5).toFixed(1)}deg) translateZ(-14px)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[13%] rounded-full border"
          style={{
            borderColor: `rgba(255,255,255,${(0.12 + glowRamp * 0.18).toFixed(2)})`,
            transform: `rotateX(72deg) rotateY(-18deg) rotateZ(${(-countdown.progress * 360 * 1.2).toFixed(1)}deg) translateZ(-20px)`,
          }}
        />

        {/* Inscribed square (70.71%) with 3D parallax tilt and 4:1 countdown-to-sponsor ratio */}
        <div
          className="relative z-20 flex flex-col items-center justify-center"
          style={{
            width: '70.71%',
            height: '70.71%',
            opacity:
              isLastCount && subSecond > 0.55
                ? Math.pow(Math.max(0, 1 - (subSecond - 0.55) / 0.45), 1.6)
                : 1,
            transform: `translateZ(46px) rotateY(${(Math.sin(countdown.progress * Math.PI * 8) * 4.5).toFixed(1)}deg) rotateX(${(Math.cos(countdown.progress * Math.PI * 6) * 2.5).toFixed(1)}deg) scale(${(1 + haloPulse * (isLastCount ? 0.1 : 0.07)).toFixed(3)})`,
            transformStyle: 'preserve-3d',
            willChange: 'transform, opacity',
          }}
        >
          <div
            className="flex w-full items-end justify-center pb-[1%]"
            style={{
              height: sponsorLogo ? '82%' : '100%',
              containerType: 'size',
              transformStyle: 'preserve-3d',
            }}
          >
            {secDigits.map((digit, idx) => (
              <GlassFlipDigit
                key={idx}
                digit={digit}
                accentColor={accentColor}
                isHighlighted={isDecadeMilestone || isLastCount}
                sizeVariant="hero"
              />
            ))}
          </div>

          {sponsorLogo && (
            <div
              className="flex w-full items-start justify-center pt-[1%]"
              style={{ height: '18%' }}
            >
              <img
                src={sponsorLogo}
                alt="Logo Sponsor"
                data-testid="sponsor-logo"
                className="mx-auto h-[88%] max-w-52 object-contain"
                style={{ filter: 'drop-shadow(0 6px 16px rgba(0,0,0,0.45))' }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
