import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const SECTOR_MINIMAL_META = {
  id: 'sector-minimal',
  name: 'Sector Minimal',
  description: 'Dial kuadran arsitektural dua zona dengan garis sumbu halus dan ruang negatif dominan.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#0C1219',
    primary: '#E2E8F0',
    secondary: '#334155',
    muted: '#94A3B8',
  } satisfies ClockPalette,
  defaultAccentColor: '#A78BFA',
  dateSlot: {
    x: 624,
    y: 624,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
