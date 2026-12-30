import type { CSSProperties } from 'react';
import { clampBgDim, clampDynamicOffset, clampScale } from '../core/clockMath';
import type { ClockDesignDefinition, ClockSettings } from '../core/types';
import type { ClockTimeState } from '../core/useClockTime';

export interface ClockViewportProps {
  design: ClockDesignDefinition;
  settings: ClockSettings;
  timeState: ClockTimeState;
}

/**
 * Proportional 1:1 clock stage that scales against min(100vw, 100vh),
 * applies safe dynamic translation offsets, and renders bgDim scrim
 * behind clock hands and indices so legibility stays crisp up to 70% dim.
 */
export function ClockViewport({ design, settings, timeState }: ClockViewportProps) {
  const safeScale = clampScale(settings.clockScale);
  const safeOffsetX = clampDynamicOffset(settings.offsetX, safeScale);
  const safeOffsetY = clampDynamicOffset(settings.offsetY, safeScale);
  const safeBgDim = clampBgDim(settings.bgDim);
  const DesignComponent = design.component;

  const stageStyle: CSSProperties = {
    backgroundColor: design.defaultPalette.background,
  };

  const clockBoxStyle: CSSProperties = {
    width: `calc(min(100vw, 100vh) * (${safeScale} / 100))`,
    height: `calc(min(100vw, 100vh) * (${safeScale} / 100))`,
    aspectRatio: '1 / 1',
    transform: `translate(${safeOffsetX}%, ${safeOffsetY}%)`,
    ['--atelier-bg-dim' as string]: String(safeBgDim / 100),
  };

  return (
    <main
      className="relative w-screen h-screen flex items-center justify-center overflow-hidden"
      style={stageStyle}
    >
      {/* Outer desktop background dimming overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black"
        style={{ opacity: safeBgDim / 100 }}
      />

      {/* Square 1:1 clock container */}
      <div
        className="relative z-10 flex items-center justify-center shrink-0"
        style={clockBoxStyle}
      >
        <DesignComponent
          hoursAngle={timeState.hoursAngle}
          minutesAngle={timeState.minutesAngle}
          secondsAngle={timeState.secondsAngle}
          formattedDate={timeState.formattedDate}
          showSecondHand={settings.showSecondHand}
          showDate={settings.showDate}
          accentColor={settings.accentColor}
        />
      </div>
    </main>
  );
}
