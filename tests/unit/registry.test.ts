import { describe, expect, it } from 'vitest';
import type { ClockDesignDefinition } from '../../src/core/types';
import catalog from '../../src/designs/catalog.json';
import {
  CLOCK_DESIGNS,
  getDesignById,
  getDesignByIndex,
  validateDesignRegistry,
} from '../../src/designs/registry';

describe('design registry', () => {
  it('matches catalog.json order and curated default accent colors for all 9 designs', () => {
    expect(CLOCK_DESIGNS).toHaveLength(9);
    expect(CLOCK_DESIGNS.map((d) => d.id)).toEqual([
      'transit-chronometer',
      'nocturne-astrolabe',
      'typographic-horizon',
      'station-master',
      'broadcast-studio',
      'sector-minimal',
      'regulator-triad',
      'monolith-aperture',
      'vernier-telemetry',
    ]);
    expect(CLOCK_DESIGNS.map((d) => d.id)).toEqual(catalog.map((c) => c.id));
    expect(CLOCK_DESIGNS.map((d) => d.name)).toEqual(catalog.map((c) => c.name));

    expect(getDesignById('transit-chronometer')?.defaultAccentColor).toBe('#14B8A6');
    expect(getDesignById('nocturne-astrolabe')?.defaultAccentColor).toBe('#D4AF37');
    expect(getDesignById('typographic-horizon')?.defaultAccentColor).toBe('#0EA5E9');
    expect(getDesignById('station-master')?.defaultAccentColor).toBe('#E11D48');
    expect(getDesignById('broadcast-studio')?.defaultAccentColor).toBe('#F59E0B');
    expect(getDesignById('sector-minimal')?.defaultAccentColor).toBe('#A78BFA');
    expect(getDesignById('regulator-triad')?.defaultAccentColor).toBe('#C2783A');
    expect(getDesignById('monolith-aperture')?.defaultAccentColor).toBe('#84CC16');
    expect(getDesignById('vernier-telemetry')?.defaultAccentColor).toBe('#FF6B4A');
  });

  it('has all required ClockDesignDefinition fields populated validly', () => {
    expect(validateDesignRegistry(CLOCK_DESIGNS)).toEqual([]);
    for (const design of CLOCK_DESIGNS) {
      expect(design.id.length).toBeGreaterThan(0);
      expect(design.name.length).toBeGreaterThan(0);
      expect(design.defaultScale).toBe(72);
      expect(typeof design.component).toBe('function');
      expect(typeof design.dateSlot.x).toBe('number');
      expect(typeof design.dateSlot.y).toBe('number');
    }
  });

  it('detects duplicate IDs, invalid hex colors, and out-of-bounds dateSlot coordinates', () => {
    const invalid: ClockDesignDefinition[] = [
      CLOCK_DESIGNS[0],
      {
        ...CLOCK_DESIGNS[1],
        id: CLOCK_DESIGNS[0].id,
        defaultAccentColor: 'teal',
        dateSlot: { x: 990, y: 990 },
      },
    ];

    const errors = validateDesignRegistry(invalid);
    expect(errors.length).toBeGreaterThanOrEqual(3);
  });

  it('resolves designs by id and dropdown index with safe fallback to index 0', () => {
    expect(getDesignById('nocturne-astrolabe')?.id).toBe('nocturne-astrolabe');
    expect(getDesignById('unknown-id')?.id).toBe('transit-chronometer');

    expect(getDesignByIndex(1)?.id).toBe('nocturne-astrolabe');
    expect(getDesignByIndex(99)?.id).toBe('transit-chronometer');
    expect(getDesignByIndex(-1)?.id).toBe('transit-chronometer');
  });
});
