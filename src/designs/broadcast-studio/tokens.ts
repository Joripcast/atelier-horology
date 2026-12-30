import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const BROADCAST_STUDIO_META = {
  id: 'broadcast-studio',
  name: 'Broadcast Studio',
  description: 'Jam dinding ruang kendali siaran dengan cincin luar 60 titik LED segmen konsentris.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#05080D',
    primary: '#E2E8F0',
    secondary: '#1E293B',
    muted: '#64748B',
  } satisfies ClockPalette,
  defaultAccentColor: '#F59E0B',
  dateSlot: {
    x: 500,
    y: 650,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
