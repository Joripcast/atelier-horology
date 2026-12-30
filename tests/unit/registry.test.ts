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
  it('matches catalog.json order and CHK009 curated default accent colors', () => {
    expect(CLOCK_DESIGNS.map((d) => d.id)).toEqual(catalog.map((c) => c.id));
    expect(CLOCK_DESIGNS.map((d) => d.name)).toEqual(catalog.map((c) => c.name));

    const transit = getDesignById('transit-chronometer');
    const astrolabe = getDesignById('nocturne-astrolabe');
    const horizon = getDesignById('typographic-horizon');

    expect(transit?.defaultAccentColor).toBe('#14B8A6');
    expect(astrolabe?.defaultAccentColor).toBe('#D4AF37');
    expect(horizon?.defaultAccentColor).toBe('#0EA5E9');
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
