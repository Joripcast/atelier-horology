import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useClockTime } from '../../src/core/useClockTime';

describe('useClockTime', () => {
  let hiddenValue = false;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 30, 10, 0, 0, 0));
    hiddenValue = false;
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => hiddenValue,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('schedules 1 update per second aligned to second boundary in tick mode', () => {
    const { result } = renderHook(() =>
      useClockTime({ motionMode: 'tick', hostMode: 'web' }),
    );
    expect(result.current.secondsAngle).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.secondsAngle).toBeCloseTo(6, 5);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.secondsAngle).toBeCloseTo(18, 5);
  });

  it('caps sweep frame rate to 30 fps in lively mode and 60 fps in web mode', () => {
    const { result: livelyResult, unmount: unmountLively } = renderHook(() =>
      useClockTime({ motionMode: 'sweep', hostMode: 'lively' }),
    );

    // At 16ms (< 33.3ms for 30fps), lively should skip rendering
    const initialTs = livelyResult.current.timestamp;
    act(() => {
      vi.advanceTimersByTime(16);
    });
    expect(livelyResult.current.timestamp).toBe(initialTs);

    // At +34ms (total 50ms -> third 16ms rAF tick at 48ms >= 33.3ms), lively should render
    act(() => {
      vi.advanceTimersByTime(34);
    });
    expect(livelyResult.current.timestamp).toBeGreaterThan(initialTs);
    unmountLively();

    // Web mode allows up to 60 fps (~16.67ms)
    const { result: webResult, unmount: unmountWeb } = renderHook(() =>
      useClockTime({ motionMode: 'sweep', hostMode: 'web' }),
    );
    const webInitialTs = webResult.current.timestamp;
    act(() => {
      vi.advanceTimersByTime(34);
    });
    expect(webResult.current.timestamp).toBeGreaterThan(webInitialTs);
    unmountWeb();
  });

  it('pauses updates when document.hidden is true and resyncs to Date.now() on resume', () => {
    const { result } = renderHook(() =>
      useClockTime({ motionMode: 'tick', hostMode: 'lively' }),
    );
    const beforeHide = result.current.timestamp;

    hiddenValue = true;
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
      vi.advanceTimersByTime(10_000);
    });
    // No updates while hidden
    expect(result.current.timestamp).toBe(beforeHide);

    // Resume after 10 seconds -> immediate resync to Date.now()
    hiddenValue = false;
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.timestamp).toBe(beforeHide + 10_000);
    expect(result.current.secondsAngle).toBeCloseTo(60, 5);
  });

  it('cleans up requestAnimationFrame and setTimeout on unmount', () => {
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    const cancelRafSpy = vi.spyOn(window, 'cancelAnimationFrame');

    const { unmount: unmountTick } = renderHook(() =>
      useClockTime({ motionMode: 'tick', hostMode: 'web' }),
    );
    unmountTick();
    expect(clearTimeoutSpy).toHaveBeenCalled();

    const { unmount: unmountSweep } = renderHook(() =>
      useClockTime({ motionMode: 'sweep', hostMode: 'lively' }),
    );
    unmountSweep();
    expect(cancelRafSpy).toHaveBeenCalled();
  });
});
