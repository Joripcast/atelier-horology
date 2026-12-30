import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const VERNIER_TELEMETRY_META = {
  id: 'vernier-telemetry',
  name: 'Vernier Telemetry',
  description:
    'Instrumen telemetri oktagon berchamfer dengan grid kalibrasi XY, jarum jam wireframe berongga, dan jejak busur radar bertahap.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#080D0E',
    primary: '#D9E4E2',
    secondary: '#2C3E40',
    muted: '#4C6467',
  } satisfies ClockPalette,
  defaultAccentColor: '#FF6B4A',
  dateSlot: {
    x: 335,
    y: 665,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
