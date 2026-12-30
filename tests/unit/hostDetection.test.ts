import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectHostMode } from '../../src/platform/hostDetection';

describe('hostDetection', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    window.history.replaceState({}, '', '/');
  });

  it('defaults to web mode when neither VITE_HOST_MODE nor ?host=lively is set', () => {
    vi.stubEnv('VITE_HOST_MODE', '');
    window.history.replaceState({}, '', '/');
    expect(detectHostMode()).toBe('web');
  });

  it('detects lively mode from ?host=lively URL query parameter', () => {
    vi.stubEnv('VITE_HOST_MODE', '');
    window.history.replaceState({}, '', '/?host=lively');
    expect(detectHostMode()).toBe('lively');
  });

  it('detects lively mode from VITE_HOST_MODE=lively', () => {
    vi.stubEnv('VITE_HOST_MODE', 'lively');
    window.history.replaceState({}, '', '/');
    expect(detectHostMode()).toBe('lively');
  });
});
