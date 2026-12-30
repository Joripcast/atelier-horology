import { describe, expect, it } from 'vitest';
import type { ClockDesignDefinition } from '../src/core/types';
import catalog from '../src/designs/catalog.json';
import {
  CLOCK_DESIGNS,
  getDesignById,
  getDesignByIndex,
  validateDesignRegistry,
} from '../src/designs/registry';

const DummyClock = () => null;

const sampleDesigns: ClockDesignDefinition[] = [
  {
    id: 'transit-chronometer',
    name: 'Transit Chronometer',
    description: 'Signage presisi Bauhaus',
    author: 'Abid Zhorif',
    defaultPalette: {
      background: '#0D131A',
      primary: '#F1F5F9',
      secondary: '#334155',
      muted: '#94A3B8',
    },
    defaultAccentColor: '#14B8A6',
    dateSlot: { x: 500, y: 680, anchor: 'middle' },
    supportsSweep: true,
    defaultScale: 72,
    component: DummyClock,
  },
  {
    id: 'nocturne-astrolabe',
    name: 'Nocturne Astrolabe',
    description: 'Editorial malam low-glare',
    author: 'Abid Zhorif',
    defaultPalette: {
      background: '#070B14',
      primary: '#CBD5E1',
      secondary: '#1E293B',
      muted: '#64748B',
    },
    defaultAccentColor: '#D4AF37',
    dateSlot: { x: 500, y: 660, anchor: 'middle' },
    supportsSweep: true,
    defaultScale: 72,
    component: DummyClock,
  },
];

describe('design registry', () => {
  it('registers the 3 initial designs cleanly and matches catalog.json order', () => {
    expect(CLOCK_DESIGNS.map((d) => d.id)).toEqual(catalog.map((c) => c.id));
    expect(CLOCK_DESIGNS.map((d) => d.name)).toEqual(catalog.map((c) => c.name));
    expect(validateDesignRegistry(CLOCK_DESIGNS)).toEqual([]);
  });

  it('validates unique IDs, valid hex accent colors, and safe dateSlot bounds', () => {
    expect(validateDesignRegistry(sampleDesigns)).toEqual([]);
  });

  it('detects duplicate IDs and out-of-bounds dateSlot coordinates', () => {
    const invalid: ClockDesignDefinition[] = [
      sampleDesigns[0],
      {
        ...sampleDesigns[1],
        id: 'transit-chronometer',
        defaultAccentColor: 'teal',
        dateSlot: { x: 990, y: 990 },
      },
    ];

    const errors = validateDesignRegistry(invalid);
    expect(errors.length).toBeGreaterThanOrEqual(3);
  });

  it('resolves designs by id and dropdown index with safe fallback to index 0', () => {
    expect(getDesignById('nocturne-astrolabe', sampleDesigns)?.id).toBe('nocturne-astrolabe');
    expect(getDesignById('unknown-id', sampleDesigns)?.id).toBe('transit-chronometer');

    expect(getDesignByIndex(1, sampleDesigns)?.id).toBe('nocturne-astrolabe');
    expect(getDesignByIndex(99, sampleDesigns)?.id).toBe('transit-chronometer');
    expect(getDesignByIndex(-1, sampleDesigns)?.id).toBe('transit-chronometer');
  });
});
