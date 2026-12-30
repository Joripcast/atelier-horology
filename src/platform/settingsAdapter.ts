import {
  clampBgDim,
  clampOffset,
  clampScale,
  DEFAULT_BG_DIM,
  DEFAULT_CLOCK_SCALE,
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
