import type { MotionMode } from './types';

export const MIN_CLOCK_SCALE = 30;
export const MAX_CLOCK_SCALE = 95;
export const DEFAULT_CLOCK_SCALE = 72;

export const MIN_OFFSET = -35;
export const MAX_OFFSET = 35;

export const MIN_BG_DIM = 0;
export const MAX_BG_DIM = 70;
export const DEFAULT_BG_DIM = 0;

export const MIN_GALLERY_OPACITY = 0;
export const MAX_GALLERY_OPACITY = 100;
export const DEFAULT_GALLERY_OPACITY = 50;
export const MAX_GALLERY_PHOTOS = 10;

export const SVG_CANVAS_SIZE = 1000;
export const SVG_CENTER = 500;
export const SVG_MAX_SAFE_RADIUS = 450;

const INDONESIAN_DAYS = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'] as const;

export interface HandAngles {
  hoursAngle: number;
  minutesAngle: number;
  secondsAngle: number;
}

export interface YearDigitRoll {
  current: string;
  next: string;
  rollProgress: number;
}

export interface MidnightCountdownState {
  isActive: boolean;
  isNewYearEve: boolean;
  isMidnightHold: boolean;
  progress: number;
  holdProgress: number;
  remainingSeconds: number;
  displaySeconds: number;
  currentYear: string;
  nextYear: string;
  yearDigits: YearDigitRoll[];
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
 * Clamps gallery photo opacity percentage to [0, 100].
 */
export function clampGalleryOpacity(opacity: number): number {
  return Math.round(
    clampNumber(opacity, MIN_GALLERY_OPACITY, MAX_GALLERY_OPACITY, DEFAULT_GALLERY_OPACITY),
  );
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

export const CELEBRATION_HOLD_DURATION_MS = 253_000;
export const PRE_COUNTDOWN_AUDIO_DURATION_MS = 178_000;

export interface PreCountdownAudioState {
  isActive: boolean;
  offsetSec: number;
}

/**
 * Returns whether the pre-countdown anthem (2m58s) should play right before 23:59:00
 * (i.e. 23:56:02.000 .. 23:58:59.999).
 */
export function getPreCountdownAudioState(
  dateOrTimestamp: Date | number,
): PreCountdownAudioState {
  const date = dateOrTimestamp instanceof Date ? dateOrTimestamp : new Date(dateOrTimestamp);
  if (date.getHours() !== 23) {
    return { isActive: false, offsetSec: 0 };
  }
  const minuteOfDayFrom23 = date.getMinutes() * 60 + date.getSeconds() + date.getMilliseconds() / 1000;
  const countdownStartSec = 59 * 60; // 23:59:00
  const preStartSec = countdownStartSec - PRE_COUNTDOWN_AUDIO_DURATION_MS / 1000; // 23:56:02
  if (minuteOfDayFrom23 >= preStartSec && minuteOfDayFrom23 < countdownStartSec) {
    return {
      isActive: true,
      offsetSec: minuteOfDayFrom23 - preStartSec,
    };
  }
  return { isActive: false, offsetSec: 0 };
}

/**
 * Computes the daily 1-minute-to-midnight mechanical countdown state (23:59:00..23:59:59.999)
 * plus a celebration hold at 00:00:00..00:04:12.999 (matching the 4m13s anthem).
 * On Dec 31, changing year digits (e.g. 2026 -> 2027) roll smoothly from 0..1 over 60 seconds.
 */
export function getMidnightCountdownState(
  dateOrTimestamp: Date | number,
): MidnightCountdownState {
  const date = dateOrTimestamp instanceof Date ? dateOrTimestamp : new Date(dateOrTimestamp);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const ms = date.getMilliseconds();
  const yearStr = String(date.getFullYear());

  const isFinalMinute = hours === 23 && minutes === 59;
  const holdElapsedMs = hours === 0 ? (minutes * 60 + seconds) * 1000 + ms : -1;
  const isMidnightHold =
    hours === 0 && holdElapsedMs >= 0 && holdElapsedMs < CELEBRATION_HOLD_DURATION_MS;

  if (!isFinalMinute && !isMidnightHold) {
    return {
      isActive: false,
      isNewYearEve: false,
      isMidnightHold: false,
      progress: 0,
      holdProgress: 0,
      remainingSeconds: 60,
      displaySeconds: 0,
      currentYear: yearStr,
      nextYear: yearStr,
      yearDigits: yearStr.split('').map((ch) => ({
        current: ch,
        next: ch,
        rollProgress: 0,
      })),
    };
  }

  if (isMidnightHold) {
    const isJanFirst = date.getMonth() === 0 && date.getDate() === 1;
    const holdProgress = clampNumber(holdElapsedMs / CELEBRATION_HOLD_DURATION_MS, 0, 1, 0);
    return {
      isActive: true,
      isNewYearEve: isJanFirst,
      isMidnightHold: true,
      progress: 1,
      holdProgress,
      remainingSeconds: 0,
      displaySeconds: 0,
      currentYear: yearStr,
      nextYear: yearStr,
      yearDigits: yearStr.split('').map((ch) => ({
        current: ch,
        next: ch,
        rollProgress: 0,
      })),
    };
  }

  const isNewYearEve = date.getMonth() === 11 && date.getDate() === 31;
  const elapsedMs = seconds * 1000 + ms;
  const progress = clampNumber(elapsedMs / 60_000, 0, 1, 0);
  const remainingSeconds = Math.max(0, 60 - elapsedMs / 1000);
  const displaySeconds = Math.max(1, 60 - seconds);
  const nextYearStr = isNewYearEve ? String(date.getFullYear() + 1) : yearStr;

  const paddedCurrent = yearStr.padStart(nextYearStr.length, '0');
  const yearDigits: YearDigitRoll[] = paddedCurrent.split('').map((cur, idx) => {
    const nxt = nextYearStr[idx] ?? cur;
    return {
      current: cur,
      next: nxt,
      rollProgress: cur !== nxt ? progress : 0,
    };
  });

  return {
    isActive: true,
    isNewYearEve,
    isMidnightHold: false,
    progress,
    holdProgress: 0,
    remainingSeconds,
    displaySeconds,
    currentYear: yearStr,
    nextYear: nextYearStr,
    yearDigits,
  };
}
