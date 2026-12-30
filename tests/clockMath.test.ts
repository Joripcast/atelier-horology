import { describe, expect, it } from 'vitest';
import {
  calculateHandAngles,
  clampBgDim,
  clampDynamicOffset,
  clampOffset,
  clampScale,
  formatCompactDate,
} from '../src/core/clockMath';

describe('clockMath - calculateHandAngles', () => {
  it('computes 0 degrees for 00:00:00 and 12:00:00 (12/24h rollover)', () => {
    const midnight = new Date(2026, 11, 30, 0, 0, 0, 0);
    const noon = new Date(2026, 11, 30, 12, 0, 0, 0);

    expect(calculateHandAngles(midnight, 'tick')).toEqual({
      hoursAngle: 0,
      minutesAngle: 0,
      secondsAngle: 0,
    });
    expect(calculateHandAngles(noon, 'tick')).toEqual({
      hoursAngle: 0,
      minutesAngle: 0,
      secondsAngle: 0,
    });
  });

  it('handles 24-hour afternoon hours and minute progression accurately', () => {
    const time = new Date(2026, 11, 30, 15, 30, 0, 0);
    const angles = calculateHandAngles(time, 'tick');

    expect(angles.hoursAngle).toBeCloseTo(105, 5); // 3.5 / 12 * 360
    expect(angles.minutesAngle).toBeCloseTo(180, 5);
    expect(angles.secondsAngle).toBe(0);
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
  it('formats Indonesian uppercase DDD DD with zero-padded day', () => {
    const wed30 = new Date(2026, 11, 30, 8, 0, 0); // Wednesday Dec 30, 2026
    const sun05 = new Date(2026, 6, 5, 8, 0, 0);   // Sunday Jul 05, 2026

    expect(formatCompactDate(wed30)).toBe('RAB 30');
    expect(formatCompactDate(sun05)).toBe('MIN 05');
  });
});

describe('clockMath - clamping bounds', () => {
  it('clamps clockScale to [30, 95] with fallback 72', () => {
    expect(clampScale(10)).toBe(30);
    expect(clampScale(72)).toBe(72);
    expect(clampScale(120)).toBe(95);
    expect(clampScale(Number.NaN)).toBe(72);
  });

  it('clamps raw offsetX/offsetY to [-35, 35]', () => {
    expect(clampOffset(-50)).toBe(-35);
    expect(clampOffset(15)).toBe(15);
    expect(clampOffset(80)).toBe(35);
    expect(clampOffset(Number.NaN)).toBe(0);
  });

  it('clamps dynamic offset more tightly when clockScale approaches 95%', () => {
    expect(clampDynamicOffset(35, 40)).toBe(35);
    expect(clampDynamicOffset(-35, 40)).toBe(-35);
    expect(clampDynamicOffset(35, 95)).toBeLessThanOrEqual(2);
    expect(clampDynamicOffset(-35, 95)).toBeGreaterThanOrEqual(-2);
  });

  it('clamps bgDim to [0, 70] with fallback 0', () => {
    expect(clampBgDim(-10)).toBe(0);
    expect(clampBgDim(35)).toBe(35);
    expect(clampBgDim(90)).toBe(70);
    expect(clampBgDim(Number.NaN)).toBe(0);
  });
});
