import {
  clampBgDim,
  clampGalleryOpacity,
  clampOffset,
  clampScale,
  DEFAULT_BG_DIM,
  DEFAULT_CLOCK_SCALE,
  DEFAULT_GALLERY_OPACITY,
  MAX_GALLERY_PHOTOS,
} from '../core/clockMath';
import type { ClockSettings, HostMode, MotionMode } from '../core/types';
import { CLOCK_DESIGNS, getDesignById } from '../designs/registry';

export const WEB_STORAGE_KEY = 'atelier-horology:settings:v1';

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

/**
 * Returns default ClockSettings for the specified or primary design.
 */
export function getDefaultSettings(designId?: string): ClockSettings {
  const design = getDesignById(designId ?? CLOCK_DESIGNS[0]?.id ?? 'transit-chronometer');
  return {
    designId: design?.id ?? 'transit-chronometer',
    clockScale: design?.defaultScale ?? DEFAULT_CLOCK_SCALE,
    offsetX: 0,
    offsetY: 0,
    motionMode: 'tick',
    showSecondHand: true,
    showDate: false,
    accentColor: design?.defaultAccentColor ?? '#14B8A6',
    bgDim: DEFAULT_BG_DIM,
    galleryEnabled: false,
    galleryOpacity: DEFAULT_GALLERY_OPACITY,
    galleryPhotos: [],
    activePhotoIndex: 0,
    sponsorLogo: null,
  };
}

/**
 * Sanitizes untrusted or partial settings (e.g. from localStorage) to valid bounds.
 */
export function sanitizeSettings(raw: unknown): ClockSettings {
  const defaults = getDefaultSettings();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const candidate = raw as Partial<Record<keyof ClockSettings, unknown>>;
  const resolvedDesign = getDesignById(
    typeof candidate.designId === 'string' ? candidate.designId : defaults.designId,
  );
  const designId = resolvedDesign?.id ?? defaults.designId;

  const motionMode: MotionMode =
    candidate.motionMode === 'sweep' || candidate.motionMode === 'tick'
      ? candidate.motionMode
      : defaults.motionMode;

  const accentColor =
    typeof candidate.accentColor === 'string' && HEX_COLOR_RE.test(candidate.accentColor)
      ? candidate.accentColor
      : resolvedDesign?.defaultAccentColor ?? defaults.accentColor;

  const galleryPhotos = Array.isArray(candidate.galleryPhotos)
    ? candidate.galleryPhotos
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, MAX_GALLERY_PHOTOS)
    : defaults.galleryPhotos;

  const rawPhotoIndex =
    typeof candidate.activePhotoIndex === 'number' && Number.isInteger(candidate.activePhotoIndex)
      ? candidate.activePhotoIndex
      : defaults.activePhotoIndex;
  const activePhotoIndex =
    galleryPhotos.length > 0
      ? Math.min(Math.max(0, rawPhotoIndex), galleryPhotos.length - 1)
      : 0;

  const sponsorLogo =
    typeof candidate.sponsorLogo === 'string' && candidate.sponsorLogo.trim().length > 0
      ? candidate.sponsorLogo.trim()
      : null;

  return {
    designId,
    clockScale: clampScale(
      typeof candidate.clockScale === 'number' ? candidate.clockScale : defaults.clockScale,
    ),
    offsetX: clampOffset(
      typeof candidate.offsetX === 'number' ? candidate.offsetX : defaults.offsetX,
    ),
    offsetY: clampOffset(
      typeof candidate.offsetY === 'number' ? candidate.offsetY : defaults.offsetY,
    ),
    motionMode,
    showSecondHand:
      typeof candidate.showSecondHand === 'boolean'
        ? candidate.showSecondHand
        : defaults.showSecondHand,
    showDate:
      typeof candidate.showDate === 'boolean' ? candidate.showDate : defaults.showDate,
    accentColor,
    bgDim: clampBgDim(typeof candidate.bgDim === 'number' ? candidate.bgDim : defaults.bgDim),
    galleryEnabled:
      typeof candidate.galleryEnabled === 'boolean'
        ? candidate.galleryEnabled
        : defaults.galleryEnabled,
    galleryOpacity: clampGalleryOpacity(
      typeof candidate.galleryOpacity === 'number'
        ? candidate.galleryOpacity
        : defaults.galleryOpacity,
    ),
    galleryPhotos,
    activePhotoIndex,
    sponsorLogo,
  };
}

/**
 * Loads initial settings based on host mode.
 * Web mode reads localStorage safely; Lively mode ignores localStorage completely.
 */
export function loadInitialSettings(hostMode: HostMode): ClockSettings {
  if (hostMode === 'lively') {
    return getDefaultSettings();
  }
  try {
    const raw = window.localStorage.getItem(WEB_STORAGE_KEY);
    if (!raw) {
      return getDefaultSettings();
    }
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return getDefaultSettings();
  }
}

/**
 * Persists settings to localStorage in Web mode only.
 */
export function saveWebSettings(settings: ClockSettings, hostMode: HostMode): void {
  if (hostMode !== 'web') {
    return;
  }
  try {
    window.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

/**
 * Resets all settings to defaults.
 */
export function resetToDefaults(): ClockSettings {
  return getDefaultSettings();
}

/**
 * Resets accentColor to the active design's curated default.
 */
export function resetAccentColor(current: ClockSettings): ClockSettings {
  const activeDesign = getDesignById(current.designId);
  return {
    ...current,
    accentColor: activeDesign?.defaultAccentColor ?? current.accentColor,
  };
}

/**
 * Shuffles the curated galleryPhotos order using Fisher-Yates and resets activePhotoIndex to 0.
 */
export function shuffleGalleryPhotos(
  current: ClockSettings,
  randomFn: () => number = Math.random,
): ClockSettings {
  if (current.galleryPhotos.length <= 1) {
    return current;
  }
  const nextPhotos = [...current.galleryPhotos];
  for (let i = nextPhotos.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [nextPhotos[i], nextPhotos[j]] = [nextPhotos[j], nextPhotos[i]];
  }
  return {
    ...current,
    galleryPhotos: nextPhotos,
    activePhotoIndex: 0,
  };
}

/**
 * Appends new photo sources up to MAX_GALLERY_PHOTOS (10) and enables gallery.
 */
export function addGalleryPhotos(current: ClockSettings, incoming: string[]): ClockSettings {
  const validIncoming = incoming.filter((src) => src.trim().length > 0);
  if (validIncoming.length === 0 || current.galleryPhotos.length >= MAX_GALLERY_PHOTOS) {
    return current;
  }
  const combined = [...current.galleryPhotos, ...validIncoming].slice(0, MAX_GALLERY_PHOTOS);
  return {
    ...current,
    galleryEnabled: true,
    galleryPhotos: combined,
    activePhotoIndex: Math.min(current.galleryPhotos.length, combined.length - 1),
  };
}
