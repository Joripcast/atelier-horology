import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { SECTOR_MINIMAL_META } from './tokens';

const CARDINAL_HOURS = [0, 3, 6, 9] as const;
const MINOR_HOURS = [1, 2, 4, 5, 7, 8, 10, 11] as const;

export function SectorMinimal({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = SECTOR_MINIMAL_META;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Sector Minimal"
    >
      {/* Outer zone dial & dim scrim */}
      <circle
        cx={500}
        cy={500}
        r={430}
        fill={defaultPalette.background}
        fillOpacity={0.72}
        stroke={defaultPalette.secondary}
        strokeWidth={2}
      />
      <circle
        cx={500}
        cy={500}
        r={430}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Inner sector disc & subtle dim scrim */}
      <circle
        cx={500}
        cy={500}
        r={285}
        fill="#0F1722"
        fillOpacity={0.58}
        stroke={defaultPalette.secondary}
        strokeWidth={1.5}
      />
      <circle
        cx={500}
        cy={500}
        r={285}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Fine quadrant axis lines with r=24 pivot gap */}
      <g stroke="#1E293B" strokeWidth={1.5}>
        <line x1={500} y1={70} x2={500} y2={476} />
        <line x1={500} y1={524} x2={500} y2={930} />
        <line x1={70} y1={500} x2={476} y2={500} />
        <line x1={524} y1={500} x2={930} y2={500} />
      </g>

      {/* 4 long thin cardinal lines on r=395..430 */}
      <g>
        {CARDINAL_HOURS.map((hour) => (
          <line
            key={hour}
            x1={500}
            y1={70}
            x2={500}
            y2={105}
            stroke={defaultPalette.primary}
            strokeWidth={3}
            transform={`rotate(${hour * 30} 500 500)`}
          />
        ))}
      </g>

      {/* 8 minor hour ticks crossing inner sector boundary r=272..298 */}
      <g>
        {MINOR_HOURS.map((hour) => (
          <line
            key={hour}
            x1={500}
            y1={202}
            x2={500}
            y2={228}
            stroke={defaultPalette.muted}
            strokeWidth={2.5}
            transform={`rotate(${hour * 30} 500 500)`}
          />
        ))}
      </g>

      {/* Clean plain date text in bottom-right inner quadrant (624, 624) */}
      {showDate && (
        <text
          x={dateSlot.x}
          y={dateSlot.y}
          fill="#CBD5E1"
          fontFamily="'Figtree', sans-serif"
          fontSize={24}
          fontWeight={500}
          letterSpacing="0.14em"
          textAnchor={dateSlot.anchor}
          dominantBaseline="central"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {formattedDate}
        </text>
      )}

      <DialSponsorLogo href={sponsorLogo} />

      {/* Slender architectural hour hand: tail -35 (width 10) to tip +245 (width 6) */}
      <g transform={`rotate(${hoursAngle} 500 500)`}>
        <polygon points="495,535 497,255 503,255 505,535" fill={defaultPalette.primary} />
      </g>

      {/* Long slender minute hand: tail -45 (width 6) to tip +390 (width 3.5) */}
      <g transform={`rotate(${minutesAngle} 500 500)`}>
        <polygon points="497,545 498.25,110 501.75,110 503,545" fill="#F8FAFC" />
      </g>

      {/* Thin wire second hand with open ring at r=360 (hidden when showSecondHand is false) */}
      {showSecondHand && (
        <g transform={`rotate(${secondsAngle} 500 500)`}>
          <line x1={500} y1={560} x2={500} y2={149} stroke={accentColor} strokeWidth={2} />
          <line x1={500} y1={131} x2={500} y2={85} stroke={accentColor} strokeWidth={2} />
          <circle
            cx={500}
            cy={140}
            r={9}
            fill="none"
            stroke={accentColor}
            strokeWidth={2.5}
          />
        </g>
      )}

      {/* Pivot cap */}
      <circle cx={500} cy={500} r={8} fill={defaultPalette.primary} />
      <circle cx={500} cy={500} r={3} fill={defaultPalette.background} />
    </svg>
  );
}
