import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const REGULATOR_TRIAD_META = {
  id: 'regulator-triad',
  name: 'Regulator Triad',
  description:
    'Regulator observatorium tiga sumbu: jarum jam, menit, dan detik berputar di poros terpisah dengan nuansa perak hangat dan tembaga.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#0B0D10',
    primary: '#E6E2D8',
    secondary: '#2B3440',
    muted: '#94A3B8',
  } satisfies ClockPalette,
  defaultAccentColor: '#C2783A',
  dateSlot: {
    x: 725,
    y: 500,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
