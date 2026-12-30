import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ClockViewport } from '../../src/components/ClockViewport';
import { getDesignById } from '../../src/designs/registry';
import { getDefaultSettings } from '../../src/platform/settingsAdapter';

const sampleTime = {
  timestamp: Date.now(),
  hoursAngle: 90,
  minutesAngle: 180,
  secondsAngle: 270,
  formattedDate: 'RAB 30',
};

describe('ClockViewport', () => {
  it.each([30, 72, 95])('applies aspect-ratio 1/1 and proportional scale for %i%%', (scale) => {
    const design = getDesignById('transit-chronometer')!;
    const settings = { ...getDefaultSettings(), clockScale: scale };

    const { container } = render(
      <ClockViewport design={design} settings={settings} timeState={sampleTime} />,
    );

    const clockBox = container.querySelector('main > div.z-10') as HTMLElement;
    expect(clockBox).not.toBeNull();
    expect(clockBox.style.aspectRatio).toBe('1 / 1');
    expect(clockBox.style.width).toContain(String(scale / 100));
    expect(clockBox.style.height).toContain(String(scale / 100));
  });

  it('applies translate(offsetX%, offsetY%) and keeps bgDim scrim behind hands/indices', () => {
    const design = getDesignById('nocturne-astrolabe')!;
    const settings = {
      ...getDefaultSettings('nocturne-astrolabe'),
      clockScale: 40,
      offsetX: -20,
      offsetY: 15,
      bgDim: 70,
    };

    const { container } = render(
      <ClockViewport design={design} settings={settings} timeState={sampleTime} />,
    );

    const clockBox = container.querySelector('main > div.z-10') as HTMLElement;
    expect(clockBox.style.transform).toBe('translate(-20%, 15%)');
    expect(clockBox.style.getPropertyValue('--atelier-bg-dim')).toBe('0.7');

    // Outer scrim is behind z-10 clockBox; inner dial scrim is second circle (before rings/hands)
    const outerScrim = container.querySelector('main > div[aria-hidden="true"]') as HTMLElement;
    expect(outerScrim.style.opacity).toBe('0.7');
  });
});
