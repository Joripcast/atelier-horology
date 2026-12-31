import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { TYPOGRAPHIC_HORIZON_META } from './tokens';

const NON_CARDINAL_HOURS = [1, 2, 4, 5, 7, 8, 10, 11] as const;

const CARDINAL_NUMERALS = [
  { label: '12', x: 500, y: 148 },
  { label: '3', x: 852, y: 500 },
  { label: '6', x: 500, y: 852 },
  { label: '9', x: 148, y: 500 },
] as const;

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const SPLIT_RING_ARCS = [
  describeArc(500, 500, 405, 16, 74),
  describeArc(500, 500, 405, 106, 164),
  describeArc(500, 500, 405, 196, 254),
  describeArc(500, 500, 405, 286, 344),
];

const ORBITAL_TRAIL_ARC = describeArc(500, 500, 434, -28, 0);

export function TypographicHorizon({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = TYPOGRAPHIC_HORIZON_META;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Typographic Horizon"
    >
      {/* Dial background & dim scrim behind typography/hands */}
      <circle cx={500} cy={500} r={450} fill={defaultPalette.background} fillOpacity={0.72} />
      <circle
        cx={500}
        cy={500}
        r={450}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Split-ring perimeter arcs */}
      <g fill="none" stroke={defaultPalette.secondary} strokeWidth={4} strokeLinecap="round">
        {SPLIT_RING_ARCS.map((d, idx) => (
          <path key={idx} d={d} />
        ))}
      </g>

      {/* Non-cardinal subtle hour dots */}
      <g>
        {NON_CARDINAL_HOURS.map((hour) => (
          <circle
            key={hour}
            cx={500}
            cy={95}
            r={3.5}
            fill={defaultPalette.muted}
            transform={`rotate(${hour * 30} 500 500)`}
          />
        ))}
      </g>

      {/* Bold architectural cardinal numerals 12-3-6-9 */}
      <g
        fill={defaultPalette.primary}
        fontFamily="'Figtree', sans-serif"
        fontSize={82}
        fontWeight={700}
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

      {/* Compact date on horizontal axis with safe clearance from numeral 3 */}
      {showDate && (
        <g>
          <text
            x={dateSlot.x}
            y={dateSlot.y}
            fill={defaultPalette.muted}
            fontFamily="'Figtree', sans-serif"
            fontSize={22}
            fontWeight={600}
            letterSpacing="0.1em"
            textAnchor={dateSlot.anchor}
            dominantBaseline="central"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {formattedDate}
          </text>
        </g>
      )}

      <DialSponsorLogo href={sponsorLogo} />

      {/* Architectural Hour Hand */}
      <g transform={`rotate(${hoursAngle} 500 500)`}>
        <rect
          x={493}
          y={285}
          width={14}
          height={235}
          rx={7}
          fill={defaultPalette.primary}
        />
      </g>

      {/* Architectural Minute Hand */}
      <g transform={`rotate(${minutesAngle} 500 500)`}>
        <rect
          x={495.5}
          y={180}
          width={9}
          height={342}
          rx={4.5}
          fill={defaultPalette.primary}
        />
      </g>

      {/* Orbital second arc + dot on outer track (hidden completely when showSecondHand is false) */}
      {showSecondHand && (
        <g transform={`rotate(${secondsAngle} 500 500)`}>
          <path
            d={ORBITAL_TRAIL_ARC}
            fill="none"
            stroke={accentColor}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.45}
          />
          <circle cx={500} cy={66} r={7.5} fill={accentColor} />
        </g>
      )}

      {/* Center pivot cap */}
      <circle cx={500} cy={500} r={9} fill={defaultPalette.primary} />
      <circle
        cx={500}
        cy={500}
        r={3.5}
        fill={showSecondHand ? accentColor : defaultPalette.background}
      />
    </svg>
  );
}
