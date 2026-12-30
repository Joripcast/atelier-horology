import { describe, expect, it } from 'vitest';
import {
  calculateHandAngles,
  clampBgDim,
  clampDynamicOffset,
  clampOffset,
  clampScale,
  formatCompactDate,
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
});
