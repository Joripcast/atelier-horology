import { useEffect, useState } from 'react';
import { calculateHandAngles, formatCompactDate, type HandAngles } from './clockMath';
import type { HostMode, MotionMode } from './types';

export interface UseClockTimeOptions {
  motionMode: MotionMode;
  hostMode?: HostMode;
  sweepFpsCap?: number;
}

export interface ClockTimeState extends HandAngles {
  timestamp: number;
  formattedDate: string;
}

function buildTimeState(timestamp: number, motionMode: MotionMode): ClockTimeState {
  const angles = calculateHandAngles(timestamp, motionMode);
  return {
    timestamp,
    ...angles,
    formattedDate: formatCompactDate(timestamp),
  };
}

/**
 * Resource-efficient clock time hook supporting:
 * - 'tick': 1 update/second aligned to the next system second boundary
 * - 'sweep': requestAnimationFrame capped at 30 fps (Lively) or up to 60 fps (Web)
 * - document.visibilitychange: stops active loop when hidden and resyncs to Date.now() on resume
 */
export function useClockTime({
  motionMode,
  hostMode = 'web',
  sweepFpsCap,
}: UseClockTimeOptions): ClockTimeState {
  const effectiveFpsCap = sweepFpsCap ?? (hostMode === 'lively' ? 30 : 60);
  const [timeState, setTimeState] = useState<ClockTimeState>(() =>
    buildTimeState(Date.now(), motionMode),
  );

  useEffect(() => {
    let rafId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let lastRenderTs = 0;
    const minFrameIntervalMs = 1000 / Math.max(1, Math.min(60, effectiveFpsCap));

    const clearScheduled = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const scheduleTick = () => {
      const now = Date.now();
      setTimeState(buildTimeState(now, 'tick'));
      const msUntilNextSecond = 1000 - (now % 1000);
      timeoutId = setTimeout(scheduleTick, Math.max(16, msUntilNextSecond));
    };

    const scheduleSweep = (frameNow: number) => {
      if (frameNow - lastRenderTs >= minFrameIntervalMs) {
        lastRenderTs = frameNow;
        setTimeState(buildTimeState(Date.now(), 'sweep'));
      }
      rafId = requestAnimationFrame(scheduleSweep);
    };

    const startLoop = () => {
      clearScheduled();
      if (document.hidden) {
        return;
      }
      setTimeState(buildTimeState(Date.now(), motionMode));
      if (motionMode === 'sweep') {
        lastRenderTs = 0;
        rafId = requestAnimationFrame(scheduleSweep);
      } else {
        const now = Date.now();
        const msUntilNextSecond = 1000 - (now % 1000);
        timeoutId = setTimeout(scheduleTick, Math.max(16, msUntilNextSecond));
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearScheduled();
      } else {
        startLoop();
      }
    };

    startLoop();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearScheduled();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [motionMode, effectiveFpsCap]);

  return timeState;
}
