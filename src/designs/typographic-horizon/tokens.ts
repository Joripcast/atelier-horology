import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const TYPOGRAPHIC_HORIZON_META = {
  id: 'typographic-horizon',
  name: 'Typographic Horizon',
  description: 'Komposisi tipografi arsitektural dengan split-ring arc dan penunjuk detik orbital.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#111827',
    primary: '#F8FAFC',
    secondary: '#334155',
    muted: '#94A3B8',
  } satisfies ClockPalette,
  defaultAccentColor: '#0EA5E9',
  dateSlot: {
    x: 665,
    y: 500,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
