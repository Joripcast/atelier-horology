import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const NOCTURNE_ASTROLABE_META = {
  id: 'nocturne-astrolabe',
  name: 'Nocturne Astrolabe',
  description: 'Editorial malam low-glare dengan cincin konsentris halus dan jarum sword/dauphine.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#070B14',
    primary: '#CBD5E1',
    secondary: '#1E293B',
    muted: '#64748B',
  } satisfies ClockPalette,
  defaultAccentColor: '#D4AF37',
  dateSlot: {
    x: 500,
    y: 660,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
