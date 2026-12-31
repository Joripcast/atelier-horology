import { describe, expect, it } from 'vitest';
import {
  calculateHandAngles,
  clampBgDim,
  clampDynamicOffset,
  clampGalleryOpacity,
  clampOffset,
  clampScale,
  formatCompactDate,
  getMidnightCountdownState,
  getPreCountdownAudioState,
} from '../../src/core/clockMath';

describe('clockMath - calculateHandAngles', () => {
  it('computes accurate angles at boundary times and handles 12/24h rollover without NaN', () => {
    const t00 = calculateHandAngles(new Date(2026, 11, 30, 0, 0, 0, 0), 'tick');
    expect(t00).toEqual({ hoursAngle: 0, minutesAngle: 0, secondsAngle: 0 });

    const t031530 = calculateHandAngles(new Date(2026, 11, 30, 3, 15, 30, 0), 'tick');
    expect(t031530.secondsAngle).toBeCloseTo(180, 5);
    expect(t031530.minutesAngle).toBeCloseTo(93, 5); // (15 + 0.5)/60 * 360
    expect(t031530.hoursAngle).toBeCloseTo(97.75, 5); // (3 + 15.5/60)/12 * 360

    const t12 = calculateHandAngles(new Date(2026, 11, 30, 12, 0, 0, 0), 'tick');
    expect(t12).toEqual({ hoursAngle: 0, minutesAngle: 0, secondsAngle: 0 });

    const t1830 = calculateHandAngles(new Date(2026, 11, 30, 18, 30, 0, 0), 'tick');
    expect(t1830.hoursAngle).toBeCloseTo(195, 5); // 6.5/12 * 360
    expect(t1830.minutesAngle).toBeCloseTo(180, 5);
    expect(t1830.secondsAngle).toBe(0);

    const t235959 = calculateHandAngles(new Date(2026, 11, 30, 23, 59, 59, 0), 'tick');
    expect(Number.isNaN(t235959.hoursAngle)).toBe(false);
    expect(Number.isNaN(t235959.minutesAngle)).toBe(false);
    expect(Number.isNaN(t235959.secondsAngle)).toBe(false);
    expect(t235959.secondsAngle).toBeCloseTo(354, 5);
    expect(t235959.hoursAngle).toBeLessThan(360);
  });

  it('ignores milliseconds in tick mode and includes them in sweep mode', () => {
    const time = new Date(2026, 11, 30, 6, 15, 30, 500);
    const tickAngles = calculateHandAngles(time, 'tick');
    const sweepAngles = calculateHandAngles(time, 'sweep');

    expect(tickAngles.secondsAngle).toBeCloseTo(180, 5);
    expect(sweepAngles.secondsAngle).toBeCloseTo(183, 5);
  });
});

describe('clockMath - formatCompactDate', () => {
  it('formats all 7 Indonesian uppercase days with zero-padded 1-digit and 2-digit dates', () => {
    // Dec 27, 2026 is Sunday -> Jan 2, 2027 is Saturday
    const expected = [
      { date: new Date(2026, 11, 27, 8, 0, 0), text: 'MIN 27' },
      { date: new Date(2026, 11, 28, 8, 0, 0), text: 'SEN 28' },
      { date: new Date(2026, 11, 29, 8, 0, 0), text: 'SEL 29' },
      { date: new Date(2026, 11, 30, 8, 0, 0), text: 'RAB 30' },
      { date: new Date(2026, 11, 31, 8, 0, 0), text: 'KAM 31' },
      { date: new Date(2027, 0, 1, 8, 0, 0), text: 'JUM 01' },
      { date: new Date(2027, 0, 2, 8, 0, 0), text: 'SAB 02' },
    ];

    for (const item of expected) {
      const result = formatCompactDate(item.date);
      expect(result).toBe(item.text);
      expect(result).toMatch(/^[A-Z]{3} \d{2}$/);
    }
  });
});

describe('clockMath - clamping bounds', () => {
  it('clamps clockScale to [30, 95] including extreme, decimal, and NaN inputs', () => {
    expect(clampScale(-999)).toBe(30);
    expect(clampScale(29.4)).toBe(30);
    expect(clampScale(72.6)).toBe(73);
    expect(clampScale(150)).toBe(95);
    expect(clampScale(Number.NaN)).toBe(72);
    expect(clampScale(Number.POSITIVE_INFINITY)).toBe(72);
  });

  it('clamps offsetX/offsetY to [-35, 35] including extreme, decimal, and NaN inputs', () => {
    expect(clampOffset(-999)).toBe(-35);
    expect(clampOffset(-12.7)).toBe(-13);
    expect(clampOffset(15.2)).toBe(15);
    expect(clampOffset(999)).toBe(35);
    expect(clampOffset(Number.NaN)).toBe(0);
  });

  it('clamps dynamic offset more tightly when clockScale approaches 95%', () => {
    expect(clampDynamicOffset(35, 40)).toBe(35);
    expect(clampDynamicOffset(-35, 40)).toBe(-35);
    expect(clampDynamicOffset(35, 95)).toBeLessThanOrEqual(2);
    expect(clampDynamicOffset(-35, 95)).toBeGreaterThanOrEqual(-2);
  });

  it('clamps bgDim to [0, 70] including extreme, decimal, and NaN inputs', () => {
    expect(clampBgDim(-50)).toBe(0);
    expect(clampBgDim(34.6)).toBe(35);
    expect(clampBgDim(100)).toBe(70);
    expect(clampBgDim(Number.NaN)).toBe(0);
  });

  it('clamps galleryOpacity to [0, 100] with fallback 50', () => {
    expect(clampGalleryOpacity(-10)).toBe(0);
    expect(clampGalleryOpacity(75.4)).toBe(75);
    expect(clampGalleryOpacity(150)).toBe(100);
    expect(clampGalleryOpacity(Number.NaN)).toBe(50);
  });
});

describe('clockMath - getMidnightCountdownState', () => {
  it('is inactive outside 23:59:00..00:00:59', () => {
    const before = getMidnightCountdownState(new Date(2026, 11, 31, 23, 58, 59, 999));
    expect(before.isActive).toBe(false);

    const after = getMidnightCountdownState(new Date(2027, 0, 1, 0, 4, 13, 0));
    expect(after.isActive).toBe(false);
  });

  it('activates daily 1-minute countdown and slowly rolls 2026 -> 2027 on Dec 31', () => {
    const atStart = getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 0, 0));
    expect(atStart.isActive).toBe(true);
    expect(atStart.isNewYearEve).toBe(true);
    expect(atStart.displaySeconds).toBe(60);
    expect(atStart.progress).toBe(0);
    expect(atStart.yearDigits[3]).toEqual({ current: '6', next: '7', rollProgress: 0 });

    const atMid = getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 30, 0));
    expect(atMid.displaySeconds).toBe(30);
    expect(atMid.progress).toBeCloseTo(0.5, 5);
    expect(atMid.yearDigits[0].rollProgress).toBe(0);
    expect(atMid.yearDigits[3]).toEqual({ current: '6', next: '7', rollProgress: 0.5 });

    const atFinalSecond = getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 59, 900));
    expect(atFinalSecond.isMidnightHold).toBe(false);
    expect(atFinalSecond.displaySeconds).toBe(1);
  });

  it('shows settled midnight celebration for song duration (253s) at 00:00:00..00:04:12', () => {
    const atMidnight = getMidnightCountdownState(new Date(2027, 0, 1, 0, 0, 30, 0));
    expect(atMidnight.isActive).toBe(true);
    expect(atMidnight.isMidnightHold).toBe(true);
    expect(atMidnight.holdProgress).toBeCloseTo(30 / 253, 5);
    expect(atMidnight.currentYear).toBe('2027');
    expect(atMidnight.displaySeconds).toBe(0);
  });

  it('activates pre-countdown anthem for 178s right before 23:59:00', () => {
    expect(getPreCountdownAudioState(new Date(2026, 11, 31, 23, 56, 1, 999)).isActive).toBe(
      false,
    );
    const atPreStart = getPreCountdownAudioState(new Date(2026, 11, 31, 23, 56, 2, 0));
    expect(atPreStart.isActive).toBe(true);
    expect(atPreStart.offsetSec).toBeCloseTo(0, 3);

    const atPreEnd = getPreCountdownAudioState(new Date(2026, 11, 31, 23, 58, 59, 0));
    expect(atPreEnd.isActive).toBe(true);
    expect(atPreEnd.offsetSec).toBeCloseTo(177, 3);

    expect(getPreCountdownAudioState(new Date(2026, 11, 31, 23, 59, 0, 0)).isActive).toBe(false);
  });
});
