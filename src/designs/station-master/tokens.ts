import type { ClockPalette, DateSlotSpec } from '../../core/types';

export const STATION_MASTER_META = {
  id: 'station-master',
  name: 'Station Master',
  description: 'Jam stasiun Eropa berindeks blok tegas tanpa angka dengan jarum detik berujung cakram merah sinyal.',
  author: 'Abid Zhorif',
  defaultPalette: {
    background: '#0B0F14',
    primary: '#F8FAFC',
    secondary: '#334155',
    muted: '#64748B',
  } satisfies ClockPalette,
  defaultAccentColor: '#E11D48',
  dateSlot: {
    x: 500,
    y: 700,
    anchor: 'middle',
  } satisfies DateSlotSpec,
  supportsSweep: true,
  defaultScale: 72,
} as const;
