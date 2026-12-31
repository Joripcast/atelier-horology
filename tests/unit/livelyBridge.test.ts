import { describe, expect, it } from 'vitest';
import type { ClockSettings } from '../../src/core/types';
import { CLOCK_DESIGNS } from '../../src/designs/registry';
import {
  createLivelyPropertyHandler,
  registerLivelyBridge,
} from '../../src/platform/livelyBridge';
import { getDefaultSettings } from '../../src/platform/settingsAdapter';

function setupHarness() {
  let state: ClockSettings = getDefaultSettings();
  const handler = createLivelyPropertyHandler((updater) => {
    state = updater(state);
  }, CLOCK_DESIGNS);
  return {
    getState: () => state,
    handler,
  };
}

describe('livelyBridge', () => {
  it('maps designIndex to registry designId and ignores out-of-range indices', () => {
    const { getState, handler } = setupHarness();

    handler('designIndex', 2);
    expect(getState().designId).toBe('typographic-horizon');

    handler('designIndex', 1);
    expect(getState().designId).toBe('nocturne-astrolabe');

    handler('designIndex', -1);
    expect(getState().designId).toBe('nocturne-astrolabe');

    handler('designIndex', 99);
    expect(getState().designId).toBe('nocturne-astrolabe');

    handler('designIndex', 1.5);
    expect(getState().designId).toBe('nocturne-astrolabe');
  });

  it('clamps clockScale, offsetX, offsetY, and bgDim using clockMath bounds', () => {
    const { getState, handler } = setupHarness();

    handler('clockScale', 120);
    expect(getState().clockScale).toBe(95);
    handler('clockScale', 10);
    expect(getState().clockScale).toBe(30);

    handler('offsetX', -80);
    expect(getState().offsetX).toBe(-35);
    handler('offsetY', 80);
    expect(getState().offsetY).toBe(35);

    handler('bgDim', 99);
    expect(getState().bgDim).toBe(70);
    handler('bgDim', -5);
    expect(getState().bgDim).toBe(0);
  });

  it('maps motionMode 0 -> tick, 1 -> sweep and ignores invalid values', () => {
    const { getState, handler } = setupHarness();

    handler('motionMode', 1);
    expect(getState().motionMode).toBe('sweep');

    handler('motionMode', 0);
    expect(getState().motionMode).toBe('tick');

    handler('motionMode', 42);
    expect(getState().motionMode).toBe('tick');
  });

  it('parses showSecondHand and showDate defensively for booleans and strings', () => {
    const { getState, handler } = setupHarness();

    handler('showSecondHand', false);
    expect(getState().showSecondHand).toBe(false);
    handler('showSecondHand', 'true');
    expect(getState().showSecondHand).toBe(true);

    handler('showDate', 'true');
    expect(getState().showDate).toBe(true);
    handler('showDate', 'false');
    expect(getState().showDate).toBe(false);
  });

  it('validates accentColor hex format before applying', () => {
    const { getState, handler } = setupHarness();
    expect(getState().accentColor).toBe('#14B8A6');

    handler('accentColor', '#f43f5e');
    expect(getState().accentColor).toBe('#F43F5E');

    handler('accentColor', 'invalid-color');
    expect(getState().accentColor).toBe('#F43F5E');

    handler('accentColor', '#123');
    expect(getState().accentColor).toBe('#F43F5E');
  });

  it('maps galleryPhoto1..5, galleryOpacity, galleryEnabled, and sponsorLogo', () => {
    const { getState, handler } = setupHarness();

    handler('galleryOpacity', 120);
    expect(getState().galleryOpacity).toBe(100);

    handler('galleryPhoto2', 'photos\\two.jpg');
    handler('galleryPhoto1', 'C:\\Users\\Demo\\one.png');
    expect(getState().galleryEnabled).toBe(true);
    expect(getState().galleryPhotos).toEqual([
      'file:///C:/Users/Demo/one.png',
      'photos/two.jpg',
    ]);

    handler('galleryPhoto1', '');
    expect(getState().galleryPhotos).toEqual(['photos/two.jpg']);

    handler('galleryEnabled', false);
    expect(getState().galleryEnabled).toBe(false);

    handler('sponsorLogo', 'logos/sponsor.png');
    expect(getState().sponsorLogo).toBe('logos/sponsor.png');

    handler('sponsorLogo', '');
    expect(getState().sponsorLogo).toBeNull();
  });

  it('handles StrictMode double mount/unmount cleanup safely', () => {
    const win = window as unknown as {
      livelyPropertyListener?: (name: string, val: unknown) => void;
    };
    const cleanup1 = registerLivelyBridge((updater) => updater(getDefaultSettings()));
    const cleanup2 = registerLivelyBridge((updater) => updater(getDefaultSettings()));
    expect(typeof win.livelyPropertyListener).toBe('function');

    // Old cleanup1 should not remove the newer handler2
    cleanup1();
    expect(typeof win.livelyPropertyListener).toBe('function');

    cleanup2();
    expect(win.livelyPropertyListener).toBeUndefined();
  });
});
