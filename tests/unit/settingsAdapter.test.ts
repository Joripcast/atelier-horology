import { beforeEach, describe, expect, it } from 'vitest';
import {
  addGalleryPhotos,
  getDefaultSettings,
  loadInitialSettings,
  resetAccentColor,
  resetToDefaults,
  sanitizeSettings,
  saveWebSettings,
  shuffleGalleryPhotos,
  WEB_STORAGE_KEY,
} from '../../src/platform/settingsAdapter';

describe('settingsAdapter', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves and loads settings in Web mode', () => {
    const custom = {
      ...getDefaultSettings('nocturne-astrolabe'),
      clockScale: 80,
      offsetX: -15,
      showDate: true,
      bgDim: 25,
    };
    saveWebSettings(custom, 'web');

    const loaded = loadInitialSettings('web');
    expect(loaded).toEqual(custom);
  });

  it('handles corrupted JSON, missing fields, and removed design IDs safely', () => {
    window.localStorage.setItem(WEB_STORAGE_KEY, '{corrupted-json');
    expect(loadInitialSettings('web')).toEqual(getDefaultSettings());

    const partial = sanitizeSettings({
      designId: 'removed-old-design',
      clockScale: 150,
      bgDim: -20,
      accentColor: 'not-hex',
    });
    expect(partial.designId).toBe('transit-chronometer');
    expect(partial.clockScale).toBe(95);
    expect(partial.bgDim).toBe(0);
    expect(partial.accentColor).toBe('#14B8A6');
  });

  it('resets all settings and resets accentColor to active design default', () => {
    expect(resetToDefaults()).toEqual(getDefaultSettings());

    const modified = {
      ...getDefaultSettings('typographic-horizon'),
      accentColor: '#FF5500',
    };
    const resetAccent = resetAccentColor(modified);
    expect(resetAccent.accentColor).toBe('#0EA5E9');
  });

  it('ignores localStorage reads and writes in Lively mode', () => {
    const webCustom = {
      ...getDefaultSettings('typographic-horizon'),
      clockScale: 50,
      bgDim: 40,
    };
    window.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(webCustom));

    // Lively mode must ignore existing localStorage
    const livelyInitial = loadInitialSettings('lively');
    expect(livelyInitial).toEqual(getDefaultSettings());

    // Lively mode must not overwrite localStorage
    saveWebSettings({ ...getDefaultSettings(), clockScale: 90 }, 'lively');
    const stillInStorage = JSON.parse(window.localStorage.getItem(WEB_STORAGE_KEY)!);
    expect(stillInStorage.clockScale).toBe(50);
  });

  it('shuffles galleryPhotos preserving all items and resets activePhotoIndex to 0', () => {
    const initial = {
      ...getDefaultSettings(),
      galleryPhotos: ['photo-1', 'photo-2', 'photo-3', 'photo-4'],
      activePhotoIndex: 2,
    };

    const shuffled = shuffleGalleryPhotos(initial, () => 0);
    expect(shuffled.galleryPhotos).toHaveLength(4);
    expect([...shuffled.galleryPhotos].sort()).toEqual(['photo-1', 'photo-2', 'photo-3', 'photo-4']);
    expect(shuffled.galleryPhotos).not.toEqual(initial.galleryPhotos);
    expect(shuffled.activePhotoIndex).toBe(0);
  });

  it('caps galleryPhotos capacity at 10 photos in addGalleryPhotos and sanitizeSettings', () => {
    const twelvePhotos = Array.from({ length: 12 }, (_, i) => `photo-${i + 1}`);
    const sanitized = sanitizeSettings({ galleryPhotos: twelvePhotos });
    expect(sanitized.galleryPhotos).toHaveLength(10);

    const added = addGalleryPhotos(getDefaultSettings(), twelvePhotos);
    expect(added.galleryPhotos).toHaveLength(10);
    expect(added.galleryEnabled).toBe(true);
  });
});
