import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const MONOLITH_APERTURE_META = {
  id: 'monolith-aperture',
  name: 'Monolith Aperture',
  description:
    'Jam piringan mekanis tanpa jarum: tiga cincin konsentris berputar di bawah pelindung matte dengan jendela baca vertikal di posisi jam 12.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#0A0B0D',
    primary: '#ECEBE4',
    secondary: '#32363F',
    muted: '#7D8490',
  } satisfies ClockPalette,
  defaultAccentColor: '#84CC16',
  dateSlot: {
    x: 500,
    y: 725,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
