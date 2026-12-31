import {
  clampBgDim,
  clampGalleryOpacity,
  clampOffset,
  clampScale,
} from '../core/clockMath';
import type { ClockDesignDefinition, ClockSettings, MotionMode } from '../core/types';
import { CLOCK_DESIGNS } from '../designs/registry';

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export type LivelySettingsUpdater = (
  updater: (prev: ClockSettings) => ClockSettings,
) => void;

export type LivelyPropertyListenerFn = (name: string, val: unknown) => void;

function parseLivelyBoolean(val: unknown): boolean | null {
  if (typeof val === 'boolean') {
    return val;
  }
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') {
      return true;
    }
    if (normalized === 'false' || normalized === '0') {
      return false;
    }
  }
  if (typeof val === 'number') {
    if (val === 1) return true;
    if (val === 0) return false;
  }
  return null;
}

function parseLivelyMotionMode(val: unknown): MotionMode | null {
  if (val === 0 || val === '0' || val === 'tick') {
    return 'tick';
  }
  if (val === 1 || val === '1' || val === 'sweep') {
    return 'sweep';
  }
  return null;
}

function normalizeLivelyFilePath(val: unknown, defaultFolder?: string): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  if (/^(data:|https?:|file:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const slashNormalized = trimmed.replace(/\\/g, '/');
  if (/^[a-zA-Z]:\//.test(slashNormalized)) {
    return `file:///${slashNormalized}`;
  }
  if (defaultFolder && !slashNormalized.includes('/')) {
    return `${defaultFolder}/${slashNormalized}`;
  }
  return slashNormalized;
}

const LIVELY_PHOTO_KEYS = [
  'galleryPhoto1',
  'galleryPhoto2',
  'galleryPhoto3',
  'galleryPhoto4',
  'galleryPhoto5',
] as const;

/**
 * Creates a Lively property listener function mapped 1:1 to ClockSettings.
 */
export function createLivelyPropertyHandler(
  onUpdate: LivelySettingsUpdater,
  designs: readonly ClockDesignDefinition[] = CLOCK_DESIGNS,
): LivelyPropertyListenerFn {
  const photoSlots: Record<string, string> = {};

  return (name: string, val: unknown) => {
    switch (name) {
      case 'designIndex': {
        const index = typeof val === 'number' ? val : Number(val);
        if (!Number.isInteger(index) || index < 0 || index >= designs.length) {
          return;
        }
        const targetDesign = designs[index];
        onUpdate((prev) => ({ ...prev, designId: targetDesign.id }));
        break;
      }
      case 'clockScale': {
        const numeric = Number(val);
        if (!Number.isFinite(numeric)) return;
        onUpdate((prev) => ({ ...prev, clockScale: clampScale(numeric) }));
        break;
      }
      case 'offsetX': {
        const numeric = Number(val);
        if (!Number.isFinite(numeric)) return;
        onUpdate((prev) => ({ ...prev, offsetX: clampOffset(numeric) }));
        break;
      }
      case 'offsetY': {
        const numeric = Number(val);
        if (!Number.isFinite(numeric)) return;
        onUpdate((prev) => ({ ...prev, offsetY: clampOffset(numeric) }));
        break;
      }
      case 'motionMode': {
        const parsed = parseLivelyMotionMode(val);
        if (!parsed) return;
        onUpdate((prev) => ({ ...prev, motionMode: parsed }));
        break;
      }
      case 'showSecondHand': {
        const parsed = parseLivelyBoolean(val);
        if (parsed === null) return;
        onUpdate((prev) => ({ ...prev, showSecondHand: parsed }));
        break;
      }
      case 'showDate': {
        const parsed = parseLivelyBoolean(val);
        if (parsed === null) return;
        onUpdate((prev) => ({ ...prev, showDate: parsed }));
        break;
      }
      case 'accentColor': {
        if (typeof val !== 'string' || !HEX_COLOR_RE.test(val.trim())) {
          return;
        }
        const normalized = val.trim().toUpperCase();
        onUpdate((prev) => ({ ...prev, accentColor: normalized }));
        break;
      }
      case 'bgDim': {
        const numeric = Number(val);
        if (!Number.isFinite(numeric)) return;
        onUpdate((prev) => ({ ...prev, bgDim: clampBgDim(numeric) }));
        break;
      }
      case 'galleryEnabled': {
        const parsed = parseLivelyBoolean(val);
        if (parsed === null) return;
        onUpdate((prev) => ({ ...prev, galleryEnabled: parsed }));
        break;
      }
      case 'galleryOpacity': {
        const numeric = Number(val);
        if (!Number.isFinite(numeric)) return;
        onUpdate((prev) => ({ ...prev, galleryOpacity: clampGalleryOpacity(numeric) }));
        break;
      }
      case 'galleryPhoto1':
      case 'galleryPhoto2':
      case 'galleryPhoto3':
      case 'galleryPhoto4':
      case 'galleryPhoto5': {
        const normalized = normalizeLivelyFilePath(val, 'photos');
        if (normalized) {
          photoSlots[name] = normalized;
        } else {
          delete photoSlots[name];
        }
        const nextPhotos = LIVELY_PHOTO_KEYS.map((key) => photoSlots[key]).filter(
          (item): item is string => Boolean(item),
        );
        onUpdate((prev) => ({
          ...prev,
          galleryPhotos: nextPhotos,
          galleryEnabled: nextPhotos.length > 0 ? true : prev.galleryEnabled,
          activePhotoIndex: 0,
        }));
        break;
      }
      case 'sponsorLogo': {
        const normalized = normalizeLivelyFilePath(val, 'logos');
        onUpdate((prev) => ({ ...prev, sponsorLogo: normalized }));
        break;
      }
      default:
        break;
    }
  };
}

/**
 * Registers window.livelyPropertyListener and returns a StrictMode-safe cleanup function.
 */
export function registerLivelyBridge(
  onUpdate: LivelySettingsUpdater,
  designs: readonly ClockDesignDefinition[] = CLOCK_DESIGNS,
): () => void {
  const handler = createLivelyPropertyHandler(onUpdate, designs);
  const win = window as unknown as {
    livelyPropertyListener?: LivelyPropertyListenerFn;
  };
  win.livelyPropertyListener = handler;

  return () => {
    if (win.livelyPropertyListener === handler) {
      delete win.livelyPropertyListener;
    }
  };
}
