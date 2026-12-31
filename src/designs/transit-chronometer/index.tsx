import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { TRANSIT_CHRONOMETER_META } from './tokens';

const MINUTE_TICKS = Array.from({ length: 60 }, (_, index) => index);
const HOUR_INDICES = Array.from({ length: 12 }, (_, index) => index);

const CARDINAL_NUMERALS = [
  { label: '12', x: 500, y: 174 },
  { label: '3', x: 826, y: 500 },
  { label: '6', x: 500, y: 826 },
  { label: '9', x: 174, y: 500 },
] as const;

export function TransitChronometer({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = TRANSIT_CHRONOMETER_META;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Transit Chronometer"
    >
      {/* Dial background & dim scrim behind indices/hands */}
      <circle cx={500} cy={500} r={450} fill={defaultPalette.background} fillOpacity={0.72} />
      <circle
        cx={500}
        cy={500}
        r={450}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Outer precision bezel & minute rail track */}
      <circle
        cx={500}
        cy={500}
        r={444}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={2}
      />
      <circle
        cx={500}
        cy={500}
        r={428}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1.5}
      />
      <circle
        cx={500}
        cy={500}
        r={410}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1.5}
      />

      {/* 60-minute micro rail ticks */}
      <g>
        {MINUTE_TICKS.map((tick) => {
          const isFiveMin = tick % 5 === 0;
          return (
            <line
              key={tick}
              x1={500}
              y1={isFiveMin ? 72 : 76}
              x2={500}
              y2={90}
              stroke={isFiveMin ? defaultPalette.primary : defaultPalette.muted}
              strokeWidth={isFiveMin ? 3.5 : 1.5}
              strokeLinecap="butt"
              transform={`rotate(${tick * 6} 500 500)`}
            />
          );
        })}
      </g>

      {/* Geometric hour batons */}
      <g>
        {HOUR_INDICES.map((hour) => {
          const isCardinal = hour % 3 === 0;
          const isTwelve = hour === 0;
          return (
            <rect
              key={hour}
              x={isCardinal ? 494 : 496}
              y={104}
              width={isCardinal ? 12 : 8}
              height={isCardinal ? 38 : 30}
              rx={1.5}
              fill={isTwelve ? accentColor : defaultPalette.primary}
              transform={`rotate(${hour * 30} 500 500)`}
            />
          );
        })}
      </g>

      {/* Minimal cardinal signage numerals */}
      <g
        fill={defaultPalette.muted}
        fontFamily="'Figtree', sans-serif"
        fontSize={30}
        fontWeight={600}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {CARDINAL_NUMERALS.map((item) => (
          <text key={item.label} x={item.x} y={item.y}>
            {item.label}
          </text>
        ))}
      </g>

      {/* Compact date window */}
      {showDate && (
        <g>
          <rect
            x={dateSlot.x - 54}
            y={dateSlot.y - 19}
            width={108}
            height={38}
            rx={4}
            fill={defaultPalette.background}
            stroke={defaultPalette.secondary}
            strokeWidth={1.75}
          />
          <text
            x={dateSlot.x}
            y={dateSlot.y + 1}
            fill={defaultPalette.primary}
            fontFamily="'Figtree', sans-serif"
            fontSize={23}
            fontWeight={600}
            letterSpacing="0.06em"
            textAnchor={dateSlot.anchor}
            dominantBaseline="central"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {formattedDate}
          </text>
        </g>
      )}

      <DialSponsorLogo href={sponsorLogo} />

      {/* Hour hand */}
      <g transform={`rotate(${hoursAngle} 500 500)`}>
        <rect
          x={492}
          y={270}
          width={16}
          height={272}
          rx={2}
          fill={defaultPalette.primary}
        />
        <line
          x1={500}
          y1={282}
          x2={500}
          y2={475}
          stroke={defaultPalette.background}
          strokeWidth={2}
        />
      </g>

      {/* Minute hand */}
      <g transform={`rotate(${minutesAngle} 500 500)`}>
        <rect
          x={494.5}
          y={155}
          width={11}
          height={397}
          rx={2}
          fill={defaultPalette.primary}
        />
        <line
          x1={500}
          y1={168}
          x2={500}
          y2={478}
          stroke={defaultPalette.background}
          strokeWidth={1.5}
        />
      </g>

      {/* Lollipop second hand */}
      {showSecondHand && (
        <g transform={`rotate(${secondsAngle} 500 500)`}>
          <line
            x1={500}
            y1={585}
            x2={500}
            y2={116}
            stroke={accentColor}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={500} cy={182} r={12} fill={accentColor} />
          <circle cx={500} cy={568} r={14} fill={accentColor} />
        </g>
      )}

      {/* Center pivot cap */}
      <circle cx={500} cy={500} r={11} fill={defaultPalette.primary} />
      <circle
        cx={500}
        cy={500}
        r={4}
        fill={showSecondHand ? accentColor : defaultPalette.background}
      />
    </svg>
  );
}
