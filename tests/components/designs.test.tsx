import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SVG_MAX_SAFE_RADIUS } from '../../src/core/clockMath';
import { CLOCK_DESIGNS } from '../../src/designs/registry';

describe('clock designs SVG safety & contract', () => {
  it.each(CLOCK_DESIGNS.map((d) => [d.id, d] as const))(
    '%s renders viewBox="0 0 1000 1000" without heavy SVG filters and within safe radius <= 450',
    (_id, design) => {
      const DesignComponent = design.component;
      const { container } = render(
        <DesignComponent
          hoursAngle={90}
          minutesAngle={180}
          secondsAngle={270}
          formattedDate="RAB 30"
          showSecondHand={true}
          showDate={true}
          accentColor="#FF5500"
        />,
      );

      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('viewBox')).toBe('0 0 1000 1000');

      // CHK020: no heavy blur/drop-shadow filters by default
      expect(container.querySelectorAll('feGaussianBlur')).toHaveLength(0);
      expect(container.querySelectorAll('filter')).toHaveLength(0);

      // CHK002: static circles, lines, rects stay within <= 450 from center (500, 500)
      for (const circle of Array.from(container.querySelectorAll('circle'))) {
        const cx = Number(circle.getAttribute('cx') ?? 500);
        const cy = Number(circle.getAttribute('cy') ?? 500);
        const r = Number(circle.getAttribute('r') ?? 0);
        expect(Math.hypot(cx - 500, cy - 500) + r).toBeLessThanOrEqual(SVG_MAX_SAFE_RADIUS + 0.5);
      }

      for (const line of Array.from(container.querySelectorAll('line'))) {
        const x1 = Number(line.getAttribute('x1') ?? 500);
        const y1 = Number(line.getAttribute('y1') ?? 500);
        const x2 = Number(line.getAttribute('x2') ?? 500);
        const y2 = Number(line.getAttribute('y2') ?? 500);
        expect(Math.hypot(x1 - 500, y1 - 500)).toBeLessThanOrEqual(SVG_MAX_SAFE_RADIUS + 0.5);
        expect(Math.hypot(x2 - 500, y2 - 500)).toBeLessThanOrEqual(SVG_MAX_SAFE_RADIUS + 0.5);
      }

      // Override accentColor applied without overwriting dial background
      const bgCircle = container.querySelector('svg > circle');
      expect(bgCircle?.getAttribute('fill')).toBe(design.defaultPalette.background);
      expect(container.innerHTML).toContain('#FF5500');
    },
  );

  it.each(CLOCK_DESIGNS.map((d) => [d.id, d] as const))(
    '%s hides all second-hand/orbital elements when showSecondHand=false',
    (_id, design) => {
      const DesignComponent = design.component;
      const { container } = render(
        <DesignComponent
          hoursAngle={90}
          minutesAngle={180}
          secondsAngle={123}
          formattedDate="RAB 30"
          showSecondHand={false}
          showDate={false}
          accentColor="#FF5500"
        />,
      );

      // No element rotating by secondsAngle=123 should exist (123 is non-hour/non-minute multiple)
      expect(container.querySelector('g[transform="rotate(123 500 500)"]')).toBeNull();
      expect(container.querySelector('g[transform="rotate(123 500 705)"]')).toBeNull();
      // Broadcast Studio 60-LED ring and any accentColor override must not render when showSecondHand=false
      expect(container.querySelector('[data-testid="broadcast-led-ring"]')).toBeNull();
      if (
        _id === 'station-master' ||
        _id === 'broadcast-studio' ||
        _id === 'sector-minimal' ||
        _id === 'regulator-triad' ||
        _id === 'monolith-aperture' ||
        _id === 'vernier-telemetry'
      ) {
        expect(container.innerHTML).not.toContain('#FF5500');
      }
    },
  );

  it.each(CLOCK_DESIGNS.map((d) => [d.id, d] as const))(
    '%s shows tabular-nums DDD DD date at dateSlot when showDate=true and hides when false',
    (_id, design) => {
      const DesignComponent = design.component;
      const { container, rerender } = render(
        <DesignComponent
          hoursAngle={0}
          minutesAngle={0}
          secondsAngle={0}
          formattedDate="RAB 30"
          showSecondHand={true}
          showDate={true}
          accentColor={design.defaultAccentColor}
        />,
      );

      const dateText = Array.from(container.querySelectorAll('text')).find(
        (el) => el.textContent === 'RAB 30',
      );
      expect(dateText).toBeDefined();
      expect(dateText?.style.fontVariantNumeric).toBe('tabular-nums');
      expect(Number(dateText?.getAttribute('x'))).toBe(design.dateSlot.x);
      expect(Math.abs(Number(dateText?.getAttribute('y')) - design.dateSlot.y)).toBeLessThanOrEqual(
        2,
      );

      rerender(
        <DesignComponent
          hoursAngle={0}
          minutesAngle={0}
          secondsAngle={0}
          formattedDate="RAB 30"
          showSecondHand={true}
          showDate={false}
          accentColor={design.defaultAccentColor}
        />,
      );

      const hiddenDate = Array.from(container.querySelectorAll('text')).find(
        (el) => el.textContent === 'RAB 30',
      );
      expect(hiddenDate).toBeUndefined();
    },
  );
});
