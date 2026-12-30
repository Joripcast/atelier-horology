import type { MotionMode } from './types';

export const MIN_CLOCK_SCALE = 30;
export const MAX_CLOCK_SCALE = 95;
export const DEFAULT_CLOCK_SCALE = 72;

export const MIN_OFFSET = -35;
export const MAX_OFFSET = 35;

export const MIN_BG_DIM = 0;
export const MAX_BG_DIM = 70;
export const DEFAULT_BG_DIM = 0;

export const SVG_CANVAS_SIZE = 1000;
export const SVG_CENTER = 500;
export const SVG_MAX_SAFE_RADIUS = 450;

const INDONESIAN_DAYS = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'] as const;

export interface HandAngles {
  hoursAngle: number;
  minutesAngle: number;
  secondsAngle: number;
}

/**
 * Clamps a numeric value to [min, max], returning fallback when value is non-finite.
 */
export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
}

/**
 * Clamps clock scale percentage to [30, 95].
 */
export function clampScale(scale: number): number {
  return Math.round(clampNumber(scale, MIN_CLOCK_SCALE, MAX_CLOCK_SCALE, DEFAULT_CLOCK_SCALE));
}

/**
 * Clamps raw horizontal/vertical offset percentage to [-35, 35].
 */
export function clampOffset(offset: number): number {
  return Math.round(clampNumber(offset, MIN_OFFSET, MAX_OFFSET, 0));
}

/**
 * Clamps offset dynamically based on active clockScale so the square clock
 * container remains within the shortest viewport dimension without edge clipping.
 */
export function clampDynamicOffset(offset: number, clockScale: number): number {
  const safeScale = clampScale(clockScale);
  const maxByViewport = Math.max(0, (50 / safeScale - 0.5) * 100);
  const dynamicMax = Math.min(MAX_OFFSET, Math.floor(maxByViewport));
  const rawClamped = clampOffset(offset);
  return clampNumber(rawClamped, -dynamicMax, dynamicMax, 0);
}

/**
 * Clamps background dimming percentage to [0, 70].
 */
export function clampBgDim(bgDim: number): number {
  return Math.round(clampNumber(bgDim, MIN_BG_DIM, MAX_BG_DIM, DEFAULT_BG_DIM));
}

/**
 * Computes clockwise rotation angles (0..360) for hour, minute, and second hands.
 * Handles 12/24-hour rollover cleanly and supports discrete 'tick' or continuous 'sweep'.
 */
export function calculateHandAngles(
  dateOrTimestamp: Date | number,
  motionMode: MotionMode = 'tick',
): HandAngles {
  const date = dateOrTimestamp instanceof Date ? dateOrTimestamp : new Date(dateOrTimestamp);
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const milliseconds = motionMode === 'sweep' ? date.getMilliseconds() : 0;

  const effectiveSeconds = seconds + milliseconds / 1000;
  const secondsAngle = (effectiveSeconds / 60) * 360;
  const minutesAngle = ((minutes + effectiveSeconds / 60) / 60) * 360;
  const hoursAngle = (((hours24 % 12) + (minutes + effectiveSeconds / 60) / 60) / 12) * 360;

  return {
    hoursAngle,
    minutesAngle,
    secondsAngle,
  };
}

/**
 * Formats a date as uppercase Indonesian compact format 'DDD DD' (e.g., 'RAB 30').
 */
export function formatCompactDate(dateOrTimestamp: Date | number): string {
  const date = dateOrTimestamp instanceof Date ? dateOrTimestamp : new Date(dateOrTimestamp);
  const dayLabel = INDONESIAN_DAYS[date.getDay()];
  const dayOfMonth = String(date.getDate()).padStart(2, '0');
  return `${dayLabel} ${dayOfMonth}`;
}
