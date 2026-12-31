import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { STATION_MASTER_META } from './tokens';

const MINUTE_TICKS = Array.from({ length: 60 }, (_, index) => index);
const HOUR_INDICES = Array.from({ length: 12 }, (_, index) => index);

export function StationMaster({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = STATION_MASTER_META;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Station Master"
    >
      {/* Dial background & dim scrim behind indices/hands */}
      <circle cx={500} cy={500} r={440} fill={defaultPalette.background} fillOpacity={0.72} />
      <circle
        cx={500}
        cy={500}
        r={440}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Outer hairline bezel ring */}
      <circle
        cx={500}
        cy={500}
        r={442}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={4}
      />

      {/* 48 thin minute ticks (skipping 5-minute hour positions) */}
      <g>
        {MINUTE_TICKS.map((tick) => {
          if (tick % 5 === 0) {
            return null;
          }
          return (
            <line
              key={tick}
              x1={500}
              y1={75}
              x2={500}
              y2={105}
              stroke={defaultPalette.muted}
              strokeWidth={4}
              transform={`rotate(${tick * 6} 500 500)`}
            />
          );
        })}
      </g>

      {/* 12 bold geometric hour batons without numerals */}
      <g>
        {HOUR_INDICES.map((hour) => {
          const isCardinal = hour % 3 === 0;
          return (
            <rect
              key={hour}
              x={isCardinal ? 488 : 491}
              y={75}
              width={isCardinal ? 24 : 18}
              height={95}
              rx={1}
              fill={defaultPalette.primary}
              transform={`rotate(${hour * 30} 500 500)`}
            />
          );
        })}
      </g>

      {/* Compact date aperture at (500, 700) */}
      {showDate && (
        <g>
          <rect
            x={dateSlot.x - 74}
            y={dateSlot.y - 22}
            width={148}
            height={44}
            rx={4}
            fill="#111827"
            stroke={defaultPalette.secondary}
            strokeWidth={1.5}
          />
          <text
            x={dateSlot.x}
            y={dateSlot.y + 1}
            fill="#E2E8F0"
            fontFamily="'Figtree', sans-serif"
            fontSize={26}
            fontWeight={600}
            letterSpacing="0.14em"
            textAnchor={dateSlot.anchor}
            dominantBaseline="central"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {formattedDate}
          </text>
        </g>
      )}

      <DialSponsorLogo href={sponsorLogo} />

      {/* Tapered baton hour hand: tail -75 (width 30) to tip +235 (width 20) */}
      <g transform={`rotate(${hoursAngle} 500 500)`}>
        <polygon points="485,575 490,265 510,265 515,575" fill={defaultPalette.primary} />
      </g>

      {/* Tapered baton minute hand: tail -85 (width 22) to tip +395 (width 15) */}
      <g transform={`rotate(${minutesAngle} 500 500)`}>
        <polygon points="489,585 492.5,105 507.5,105 511,585" fill={defaultPalette.primary} />
      </g>

      {/* Signal paddle second hand (hidden completely when showSecondHand is false) */}
      {showSecondHand ? (
        <g transform={`rotate(${secondsAngle} 500 500)`}>
          <rect x={496.5} y={205} width={7} height={400} fill={accentColor} />
          <circle cx={500} cy={215} r={30} fill={accentColor} />
          <circle cx={500} cy={500} r={12} fill={accentColor} />
        </g>
      ) : (
        <circle cx={500} cy={500} r={10} fill={defaultPalette.primary} />
      )}
    </svg>
  );
}
