import { useEffect, useState } from 'react';
import {
  calculateHandAngles,
  formatCompactDate,
  getMidnightCountdownState,
  type HandAngles,
  type MidnightCountdownState,
} from './clockMath';
import type { HostMode, MotionMode } from './types';

export interface UseClockTimeOptions {
  motionMode: MotionMode;
  hostMode?: HostMode;
  sweepFpsCap?: number;
  simulatedMidnightOffsetMs?: number | null;
}

export interface ClockTimeState extends HandAngles {
  timestamp: number;
  formattedDate: string;
  countdown: MidnightCountdownState;
}

function buildTimeState(timestamp: number, motionMode: MotionMode): ClockTimeState {
  const countdown = getMidnightCountdownState(timestamp);
  const effectiveMotion: MotionMode = countdown.isActive ? 'sweep' : motionMode;
  const angles = calculateHandAngles(timestamp, effectiveMotion);
  return {
    timestamp,
    ...angles,
    formattedDate: formatCompactDate(timestamp),
    countdown,
  };
}

/**
 * Resource-efficient clock time hook supporting:
 * - 'tick': 1 update/second aligned to the next system second boundary
 * - 'sweep': requestAnimationFrame capped at 30 fps (Lively) or up to 60 fps (Web)
 * - Automatic smooth rAF during the 1-minute-to-midnight countdown window
 * - document.visibilitychange: stops active loop when hidden and resyncs to Date.now() on resume
 */
export function useClockTime({
  motionMode,
  hostMode = 'web',
  sweepFpsCap,
  simulatedMidnightOffsetMs = null,
}: UseClockTimeOptions): ClockTimeState {
  const effectiveFpsCap = sweepFpsCap ?? (hostMode === 'lively' ? 30 : 60);
  const getNow = () =>
    simulatedMidnightOffsetMs !== null ? Date.now() + simulatedMidnightOffsetMs : Date.now();

  const [timeState, setTimeState] = useState<ClockTimeState>(() =>
    buildTimeState(getNow(), motionMode),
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
      const now = getNow();
      const nextState = buildTimeState(now, 'tick');
      setTimeState(nextState);
      if (nextState.countdown.isActive) {
        lastRenderTs = 0;
        rafId = requestAnimationFrame(scheduleSweep);
        return;
      }
      const msUntilNextSecond = 1000 - (now % 1000);
      timeoutId = setTimeout(scheduleTick, Math.max(16, msUntilNextSecond));
    };

    const scheduleSweep = (frameNow: number) => {
      if (frameNow - lastRenderTs >= minFrameIntervalMs) {
        lastRenderTs = frameNow;
        const nextState = buildTimeState(getNow(), 'sweep');
        setTimeState(nextState);
        if (motionMode === 'tick' && !nextState.countdown.isActive) {
          const now = getNow();
          const msUntilNextSecond = 1000 - (now % 1000);
          timeoutId = setTimeout(scheduleTick, Math.max(16, msUntilNextSecond));
          return;
        }
      }
      rafId = requestAnimationFrame(scheduleSweep);
    };

    const startLoop = () => {
      clearScheduled();
      if (document.hidden) {
        return;
      }
      const initial = buildTimeState(getNow(), motionMode);
      setTimeState(initial);
      if (motionMode === 'sweep' || initial.countdown.isActive) {
        lastRenderTs = 0;
        rafId = requestAnimationFrame(scheduleSweep);
      } else {
        const now = getNow();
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
  }, [motionMode, effectiveFpsCap, simulatedMidnightOffsetMs]);

  return timeState;
}
