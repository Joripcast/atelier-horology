import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const TRANSIT_CHRONOMETER_META = {
  id: 'transit-chronometer',
  name: 'Transit Chronometer',
  description: 'Presisi Bauhaus & signage transit dengan lintasan menit mikro dan jarum detik cakram.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#0D131A',
    primary: '#F1F5F9',
    secondary: '#334155',
    muted: '#94A3B8',
  } satisfies ClockPalette,
  defaultAccentColor: '#14B8A6',
  dateSlot: {
    x: 500,
    y: 680,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
