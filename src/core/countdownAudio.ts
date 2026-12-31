/**
 * Offline-first procedural Web Audio synthesizer for countdown ticks,
 * final-20-second swooshes, and midnight celebration shimmer.
 * Zero external audio files or network dependencies.
 */

let sharedAudioCtx: AudioContext | null = null;
let sharedEchoInput: GainNode | null = null;
let unlockBound = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || typeof AudioContext === 'undefined') {
    return null;
  }
  if (typeof document !== 'undefined' && document.hidden) {
    return null;
  }
  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioContext();
    }
    if (!unlockBound) {
      unlockBound = true;
      const unlock = () => {
        if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
          void sharedAudioCtx.resume().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx.state === 'running' ? sharedAudioCtx : null;
  } catch {
    return null;
  }
}

function getEchoSend(ctx: AudioContext): GainNode | null {
  if (sharedEchoInput) return sharedEchoInput;
  try {
    const input = ctx.createGain();
    input.gain.value = 1;

    // Primary rhythmic horological echo (240ms) with warm lowpass damping
    const delayPrimary = ctx.createDelay(1.0);
    delayPrimary.delayTime.value = 0.24;

    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 1650;

    const feedback = ctx.createGain();
    feedback.gain.value = 0.36;

    const wetPrimary = ctx.createGain();
    wetPrimary.gain.value = 0.42;

    input.connect(delayPrimary);
    delayPrimary.connect(damp);
    damp.connect(feedback);
    feedback.connect(delayPrimary);
    damp.connect(wetPrimary);
    wetPrimary.connect(ctx.destination);

    // Secondary early room reflection (135ms) for spatial depth
    const delayEarly = ctx.createDelay(1.0);
    delayEarly.delayTime.value = 0.135;

    const wetEarly = ctx.createGain();
    wetEarly.gain.value = 0.22;

    input.connect(delayEarly);
    delayEarly.connect(wetEarly);
    wetEarly.connect(ctx.destination);

    sharedEchoInput = input;
    return sharedEchoInput;
  } catch {
    return null;
  }
}

function connectWithEcho(ctx: AudioContext, node: AudioNode, wetAmount = 0.65): void {
  node.connect(ctx.destination);
  const echo = getEchoSend(ctx);
  if (echo) {
    const send = ctx.createGain();
    send.gain.value = wetAmount;
    node.connect(send);
    send.connect(echo);
  }
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    channel[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Plays a crisp mechanical horological tick sound.
 */
export function playCountdownTick(accented = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 1. Short mechanical escapement transient (sine pitch drop)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accented ? 1480 : 1120, now);
    osc.frequency.exponentialRampToValueAtTime(accented ? 360 : 280, now + 0.022);

    oscGain.gain.setValueAtTime(accented ? 0.18 : 0.11, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(oscGain);
    connectWithEcho(ctx, oscGain, accented ? 0.72 : 0.48);
    osc.start(now);
    osc.stop(now + 0.03);

    // 2. Crisp high-frequency metallic click
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.022);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(accented ? 3600 : 2900, now);
    filter.Q.setValueAtTime(2.4, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(accented ? 0.12 : 0.075, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    noise.connect(filter);
    filter.connect(noiseGain);
    connectWithEcho(ctx, noiseGain, accented ? 0.65 : 0.4);
    noise.start(now);
    noise.stop(now + 0.022);
  } catch {
    // Ignore audio errors when context is restricted
  }
}

/**
 * Plays a warm, low-pitched, smooth cinematic swoosh (soft bell envelope,
 * no harsh high-frequency sweeping hiss) on tens milestones and final 20 seconds.
 */
export function playCountdownSwoosh(intensity = 1): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.38;
    const peakTime = 0.14;
    const clampedIntensity = Math.min(1.25, Math.max(0.55, intensity));

    // 1. Warm low-passed air swell (low pitch: 140Hz -> 540Hz -> 190Hz)
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, duration);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.Q.setValueAtTime(1.1, now);
    lowpass.frequency.setValueAtTime(140, now);
    lowpass.frequency.exponentialRampToValueAtTime(540, now + peakTime);
    lowpass.frequency.exponentialRampToValueAtTime(180, now + duration);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.085 * clampedIntensity, now + peakTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(lowpass);
    lowpass.connect(noiseGain);
    connectWithEcho(ctx, noiseGain, 0.78);
    noise.start(now);
    noise.stop(now + duration);

    // 2. Subtle warm sub-harmonic body so the swoosh feels cinematic, not like brushing
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(88, now);
    sub.frequency.exponentialRampToValueAtTime(148, now + peakTime);
    sub.frequency.exponentialRampToValueAtTime(76, now + duration);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.042 * clampedIntensity, now + peakTime);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    sub.connect(subGain);
    connectWithEcho(ctx, subGain, 0.65);
    sub.start(now);
    sub.stop(now + duration);
  } catch {
    // Ignore audio errors when context is restricted
  }
}

/**
 * Plays a warm celebratory harmonic chime when midnight arrives.
 */
export function playCelebrationChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.04);
      gain.gain.linearRampToValueAtTime(0.075, now + idx * 0.04 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 1.35);

      osc.connect(gain);
      connectWithEcho(ctx, gain, 0.85);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 1.4);
    });
  } catch {
    // Ignore audio errors when context is restricted
  }
}

interface AnthemController {
  start: (src: string, initialOffsetSec?: number, totalDurationSec?: number) => void;
  stop: () => void;
}

function createAnthemController(defaultDurationSec: number): AnthemController {
  let activeAnthem: HTMLAudioElement | null = null;
  let anthemFadeTimer: number | null = null;

  const clearFadeTimer = () => {
    if (anthemFadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(anthemFadeTimer);
      anthemFadeTimer = null;
    }
  };

  return {
    start(src: string, initialOffsetSec = 0, totalDurationSec = defaultDurationSec) {
      if (
        typeof window === 'undefined' ||
        typeof Audio === 'undefined' ||
        (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent))
      ) {
        return;
      }

      try {
        clearFadeTimer();
        if (!activeAnthem) {
          activeAnthem = new Audio(src);
          activeAnthem.preload = 'auto';
        } else if (activeAnthem.src !== new URL(src, window.location.href).href) {
          activeAnthem.pause();
          activeAnthem.src = src;
        }

        const audio = activeAnthem;
        audio.loop = false;
        audio.volume = 0;

        if (initialOffsetSec > 1 && initialOffsetSec < totalDurationSec - 1) {
          audio.currentTime = initialOffsetSec;
        } else {
          audio.currentTime = 0;
        }

        void audio.play().catch(() => {});

        const fadeInDuration = 2.5;
        const fadeOutDuration = 4.0;
        anthemFadeTimer = window.setInterval(() => {
          if (!activeAnthem || activeAnthem.paused) return;
          const t = activeAnthem.currentTime;
          const dur =
            Number.isFinite(activeAnthem.duration) && activeAnthem.duration > 0
              ? activeAnthem.duration
              : totalDurationSec;

          let vol = 1;
          if (t < fadeInDuration) {
            const p = Math.min(1, Math.max(0, t / fadeInDuration));
            vol = 1 - Math.pow(1 - p, 2);
          } else if (dur - t < fadeOutDuration) {
            const rem = Math.max(0, (dur - t) / fadeOutDuration);
            vol = Math.pow(rem, 1.6);
          }
          activeAnthem.volume = Math.min(1, Math.max(0, vol));
        }, 50);
      } catch {
        // Ignore audio errors
      }
    },

    stop() {
      if (!activeAnthem || typeof window === 'undefined') return;
      clearFadeTimer();

      const audio = activeAnthem;
      if (audio.paused) {
        audio.currentTime = 0;
        return;
      }

      const startVol = audio.volume;
      const startTime = performance.now();
      const fadeMs = 800;

      anthemFadeTimer = window.setInterval(() => {
        const elapsed = performance.now() - startTime;
        const progress = Math.min(1, elapsed / fadeMs);
        audio.volume = Math.max(0, startVol * (1 - progress));
        if (progress >= 1) {
          clearFadeTimer();
          audio.pause();
          audio.currentTime = 0;
        }
      }, 40);
    },
  };
}

const celebrationAnthemController = createAnthemController(253);
const preCountdownAnthemController = createAnthemController(178);

/**
 * Starts the celebration anthem MP3 with smooth 2.5s fade-in and 4s fade-out.
 */
export function startCelebrationAnthem(
  src: string,
  initialOffsetSec = 0,
  totalDurationSec = 253,
): void {
  celebrationAnthemController.start(src, initialOffsetSec, totalDurationSec);
}

/**
 * Smoothly fades out and stops the celebration anthem.
 */
export function stopCelebrationAnthem(): void {
  celebrationAnthemController.stop();
}

/**
 * Starts the pre-countdown anthem MP3 (2m58s before 23:59:00) with smooth fade-in and fade-out.
 */
export function startPreCountdownAnthem(
  src: string,
  initialOffsetSec = 0,
  totalDurationSec = 178,
): void {
  preCountdownAnthemController.start(src, initialOffsetSec, totalDurationSec);
}

/**
 * Smoothly fades out and stops the pre-countdown anthem.
 */
export function stopPreCountdownAnthem(): void {
  preCountdownAnthemController.stop();
}
