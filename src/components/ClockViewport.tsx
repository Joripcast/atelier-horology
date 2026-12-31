import { useEffect, useRef, useState, type CSSProperties } from 'react';
import preCountdownAnthemUrl from '../assets/audio/pre-countdown-anthem.mp3';
import {
  CELEBRATION_HOLD_DURATION_MS,
  PRE_COUNTDOWN_AUDIO_DURATION_MS,
  clampBgDim,
  clampDynamicOffset,
  clampGalleryOpacity,
  clampScale,
  getPreCountdownAudioState,
} from '../core/clockMath';
import {
  startPreCountdownAnthem,
  stopPreCountdownAnthem,
} from '../core/countdownAudio';
import type { ClockDesignDefinition, ClockSettings } from '../core/types';
import type { ClockTimeState } from '../core/useClockTime';
import { AmbientOuterConfetti } from './AmbientOuterConfetti';
import { MidnightMechanicalDrum } from './MidnightMechanicalDrum';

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
  const safeGalleryOpacity = clampGalleryOpacity(settings.galleryOpacity) / 100;
  const DesignComponent = design.component;

  const prevCountdownActiveRef = useRef(timeState.countdown.isActive);
  const wasPreCountdownAudioRef = useRef(false);
  const [isReturningClock, setIsReturningClock] = useState(false);

  const preAudioState = getPreCountdownAudioState(timeState.timestamp);

  useEffect(() => {
    if (preAudioState.isActive && !timeState.countdown.isActive) {
      if (!wasPreCountdownAudioRef.current) {
        wasPreCountdownAudioRef.current = true;
        startPreCountdownAnthem(
          preCountdownAnthemUrl,
          preAudioState.offsetSec,
          PRE_COUNTDOWN_AUDIO_DURATION_MS / 1000,
        );
      }
    } else if (wasPreCountdownAudioRef.current) {
      wasPreCountdownAudioRef.current = false;
      stopPreCountdownAnthem();
    }
  }, [preAudioState.isActive, preAudioState.offsetSec, timeState.countdown.isActive]);

  useEffect(() => {
    return () => {
      stopPreCountdownAnthem();
    };
  }, []);

  useEffect(() => {
    const wasActive = prevCountdownActiveRef.current;
    const isActive = timeState.countdown.isActive;
    prevCountdownActiveRef.current = isActive;

    if (wasActive && !isActive) {
      setIsReturningClock(true);
      const timer = window.setTimeout(() => setIsReturningClock(false), 1200);
      return () => window.clearTimeout(timer);
    }
    if (isActive) {
      setIsReturningClock(false);
    }
  }, [timeState.countdown.isActive]);

  // During countdown and anthem-length celebration, advance slideshow concretely at every multiple-of-5 second
  const slideshowStep = timeState.countdown.isActive
    ? timeState.countdown.isMidnightHold
      ? 12 +
        Math.floor(
          (timeState.countdown.holdProgress * (CELEBRATION_HOLD_DURATION_MS / 1000)) / 5,
        )
      : Math.floor((60 - timeState.countdown.displaySeconds) / 5)
    : 0;

  const activeSlideshowIndex =
    settings.galleryPhotos.length > 0
      ? (settings.activePhotoIndex + slideshowStep) % settings.galleryPhotos.length
      : 0;

  const activeGalleryPhoto =
    settings.galleryEnabled && settings.galleryPhotos.length > 0
      ? settings.galleryPhotos[activeSlideshowIndex] ?? settings.galleryPhotos[0]
      : null;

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

  const countdownElapsedSec = timeState.countdown.isActive
    ? timeState.countdown.isMidnightHold
      ? 60 + timeState.countdown.holdProgress * (CELEBRATION_HOLD_DURATION_MS / 1000)
      : timeState.countdown.progress * 60
    : 0;

  return (
    <main
      className="relative w-screen h-screen flex items-center justify-center overflow-hidden"
      style={stageStyle}
    >
      {/* Curated background photo gallery / countdown slideshow at 50% opacity */}
      {settings.galleryEnabled &&
        settings.galleryPhotos.length > 0 &&
        settings.galleryPhotos.map((photoSrc, idx) => {
          const isCurrent = idx === activeSlideshowIndex;
          return (
            <img
              key={`${idx}-${photoSrc.slice(0, 24)}`}
              src={photoSrc}
              alt={isCurrent ? 'Latar galeri foto terkurasi' : ''}
              data-testid={isCurrent ? 'gallery-background-photo' : undefined}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
              style={{ opacity: isCurrent && activeGalleryPhoto ? safeGalleryOpacity : 0 }}
            />
          );
        })}

      {/* Outer desktop background dimming overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black"
        style={{ opacity: safeBgDim / 100 }}
      />

      {/* Slow realistic 3D foil confetti drifting outside the countdown circle */}
      {timeState.countdown.isActive && (
        <AmbientOuterConfetti
          elapsedSec={countdownElapsedSec}
          progress={timeState.countdown.progress}
          clockScale={safeScale}
          offsetX={safeOffsetX}
          offsetY={safeOffsetY}
          accentColor={settings.accentColor}
          isFinale={timeState.countdown.isMidnightHold}
        />
      )}

      {/* Square 1:1 clock container */}
      <div
        className="relative z-10 flex items-center justify-center shrink-0"
        style={clockBoxStyle}
      >
        {timeState.countdown.isActive ? (
          <MidnightMechanicalDrum
            countdown={timeState.countdown}
            palette={design.defaultPalette}
            accentColor={settings.accentColor}
            sponsorLogo={settings.sponsorLogo}
          />
        ) : (
          <div
            data-testid="clock-return-wrapper"
            className={
              isReturningClock
                ? 'relative h-full w-full animate-clock-return'
                : 'relative h-full w-full'
            }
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
            {settings.sponsorLogo && (
              <div className="pointer-events-none absolute top-[56.5%] left-1/2 z-10 flex h-[6.5%] max-w-[24%] -translate-x-1/2 items-center justify-center">
                <img
                  src={settings.sponsorLogo}
                  alt="Logo Sponsor"
                  data-testid="sponsor-logo"
                  className="h-full w-auto max-w-full object-contain opacity-90"
                  style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))' }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
