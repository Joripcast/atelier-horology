import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ClockViewport } from '../../src/components/ClockViewport';
import { getMidnightCountdownState } from '../../src/core/clockMath';
import { getDesignById } from '../../src/designs/registry';
import { getDefaultSettings } from '../../src/platform/settingsAdapter';

const sampleTime = {
  timestamp: Date.now(),
  hoursAngle: 90,
  minutesAngle: 180,
  secondsAngle: 270,
  formattedDate: 'RAB 30',
  countdown: getMidnightCountdownState(new Date(2026, 11, 30, 12, 0, 0, 0)),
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

  it('replaces analog SVG with huge countdown numbers only when 1-minute countdown is active', () => {
    const design = getDesignById('station-master')!;
    const settings = getDefaultSettings('station-master');
    const countdownTime = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 30, 0)),
    };

    const { container } = render(
      <ClockViewport design={design} settings={settings} timeState={countdownTime} />,
    );
    expect(container.querySelector('svg')).toBeNull();
    const drum = screen.getByTestId('midnight-mechanical-drum');
    expect(drum).toBeInTheDocument();
    expect(drum).toHaveTextContent('30');
    expect(drum).not.toHaveTextContent('2026');
    expect(screen.getByTestId('globe-3d-silhouette')).toBeInTheDocument();

    const singleDigitTime = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 51, 0)),
    };
    render(<ClockViewport design={design} settings={settings} timeState={singleDigitTime} />);
    const drums = screen.getAllByTestId('midnight-mechanical-drum');
    expect(drums[1]).toHaveTextContent('9');
    expect(drums[1]).not.toHaveTextContent('09');
  });

  it('displays Selamat Tahun Baru [Tahun] during 10-second hold and renders curated gallery photo at 50% opacity', () => {
    const design = getDesignById('transit-chronometer')!;
    const settings = {
      ...getDefaultSettings('transit-chronometer'),
      galleryEnabled: true,
      galleryPhotos: ['data:image/png;base64,iVBORw0KGgo='],
      activePhotoIndex: 0,
    };
    const holdTime = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2027, 0, 1, 0, 0, 2, 0)),
    };

    const { rerender } = render(
      <ClockViewport design={design} settings={settings} timeState={holdTime} />,
    );
    const drum = screen.getByTestId('midnight-mechanical-drum');
    expect(drum).toHaveAttribute('aria-label', 'Selamat Tahun Baru 2027');
    expect(drum).toHaveTextContent('Selamat');
    expect(drum).toHaveTextContent('Tahun');
    expect(drum).toHaveTextContent('Baru');
    expect(drum).toHaveTextContent('2027');

    // Rotates to English at 5..10s
    rerender(
      <ClockViewport
        design={design}
        settings={settings}
        timeState={{
          ...sampleTime,
          countdown: getMidnightCountdownState(new Date(2027, 0, 1, 0, 0, 6, 0)),
        }}
      />,
    );
    expect(drum).toHaveTextContent('Happy');
    expect(drum).toHaveTextContent('New');
    expect(drum).toHaveTextContent('Year');

    // Rotates to Québécois French at 10..15s
    rerender(
      <ClockViewport
        design={design}
        settings={settings}
        timeState={{
          ...sampleTime,
          countdown: getMidnightCountdownState(new Date(2027, 0, 1, 0, 0, 11, 0)),
        }}
      />,
    );
    expect(drum).toHaveTextContent('Bonne');
    expect(drum).toHaveTextContent('Année');

    const bgPhoto = screen.getByTestId('gallery-background-photo');
    expect(bgPhoto).toBeInTheDocument();
    expect(bgPhoto.style.opacity).toBe('0.5');
    expect(screen.getByTestId('fireworks-layer')).toBeInTheDocument();
    expect(screen.getByTestId('outer-confetti-layer')).toBeInTheDocument();
    expect(screen.queryByTestId('globe-3d-silhouette')).not.toBeInTheDocument();
  });

  it('advances curated gallery photos concretely at every multiple-of-5 countdown second', () => {
    const design = getDesignById('transit-chronometer')!;
    const settings = {
      ...getDefaultSettings('transit-chronometer'),
      galleryEnabled: true,
      galleryOpacity: 75,
      galleryPhotos: [
        'data:image/png;base64,AAA=',
        'data:image/png;base64,BBB=',
        'data:image/png;base64,CCC=',
      ],
      activePhotoIndex: 0,
    };

    // At 23:59:04 (displaySeconds = 56 -> slide index 0)
    const beforeFiveTime = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 4, 0)),
    };
    const { rerender } = render(
      <ClockViewport design={design} settings={settings} timeState={beforeFiveTime} />,
    );
    expect((screen.getByTestId('gallery-background-photo') as HTMLImageElement).src).toContain(
      'AAA=',
    );

    // At 23:59:05 (displaySeconds = 55 -> concrete multiple of 5 -> slide index 1)
    const at55Time = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 5, 0)),
    };
    rerender(<ClockViewport design={design} settings={settings} timeState={at55Time} />);
    const activeBg = screen.getByTestId('gallery-background-photo') as HTMLImageElement;
    expect(activeBg.src).toContain('BBB=');
    expect(activeBg.style.opacity).toBe('0.75');

    // At 23:59:10 (displaySeconds = 50 -> concrete multiple of 5 -> slide index 2)
    const at50Time = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 10, 0)),
    };
    rerender(<ClockViewport design={design} settings={settings} timeState={at50Time} />);
    expect((screen.getByTestId('gallery-background-photo') as HTMLImageElement).src).toContain(
      'CCC=',
    );
  });

  it('renders sponsor logo slot when sponsorLogo is set and hides when null', () => {
    const design = getDesignById('transit-chronometer')!;
    const withoutSponsor = getDefaultSettings('transit-chronometer');

    const { rerender } = render(
      <ClockViewport design={design} settings={withoutSponsor} timeState={sampleTime} />,
    );
    expect(screen.queryByTestId('sponsor-logo')).not.toBeInTheDocument();

    const withSponsor = {
      ...withoutSponsor,
      sponsorLogo: 'data:image/png;base64,SPONSOR==',
    };
    rerender(<ClockViewport design={design} settings={withSponsor} timeState={sampleTime} />);
    const sponsorImg = screen.getByTestId('sponsor-logo');
    expect(sponsorImg).toBeInTheDocument();
    const logoSrc = sponsorImg.getAttribute('href') ?? (sponsorImg as HTMLImageElement).src;
    expect(logoSrc).toContain('SPONSOR==');
    expect(screen.getByTestId('clock-return-wrapper')).toContainElement(sponsorImg);

    // During countdown, sponsor logo renders inside midnight-mechanical-drum right below countdown
    const countdownTime = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2026, 11, 31, 23, 59, 30, 0)),
    };
    rerender(<ClockViewport design={design} settings={withSponsor} timeState={countdownTime} />);
    const drum = screen.getByTestId('midnight-mechanical-drum');
    expect(drum).toContainElement(screen.getByTestId('sponsor-logo'));
  });

  it('animates analog clock back in when celebration ends', () => {
    const design = getDesignById('transit-chronometer')!;
    const settings = getDefaultSettings('transit-chronometer');

    const holdTime = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2027, 0, 1, 0, 4, 11, 0)),
    };
    const { rerender } = render(
      <ClockViewport design={design} settings={settings} timeState={holdTime} />,
    );
    expect(screen.getByTestId('midnight-mechanical-drum')).toBeInTheDocument();

    const afterHoldTime = {
      ...sampleTime,
      countdown: getMidnightCountdownState(new Date(2027, 0, 1, 0, 4, 13, 0)),
    };
    rerender(<ClockViewport design={design} settings={settings} timeState={afterHoldTime} />);
    const returnWrapper = screen.getByTestId('clock-return-wrapper');
    expect(returnWrapper).toHaveClass('animate-clock-return');
  });
});
