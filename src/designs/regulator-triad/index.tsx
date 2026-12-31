import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { REGULATOR_TRIAD_META } from './tokens';

const MINUTE_TICKS = Array.from({ length: 60 }, (_, index) => index);
const HOUR_SUB_TICKS = Array.from({ length: 12 }, (_, index) => index);

const HOUR_SUB_NUMERALS = [
  { label: '12', x: 500, y: 219 },
  { label: '3', x: 576, y: 295 },
  { label: '6', x: 500, y: 371 },
  { label: '9', x: 424, y: 295 },
] as const;

const SECOND_SUB_NUMERALS = [
  { label: '60', x: 500, y: 635 },
  { label: '15', x: 570, y: 705 },
  { label: '30', x: 500, y: 775 },
  { label: '45', x: 430, y: 705 },
] as const;

export function RegulatorTriad({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = REGULATOR_TRIAD_META;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Regulator Triad"
    >
      {/* Outer bezel dial & dim scrim */}
      <circle
        cx={500}
        cy={500}
        r={436}
        fill={defaultPalette.background}
        fillOpacity={0.72}
        stroke={defaultPalette.secondary}
        strokeWidth={3}
      />
      <circle
        cx={500}
        cy={500}
        r={436}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Minute rail track (r=396..420) */}
      <g>
        {MINUTE_TICKS.map((tick) => {
          const isFiveMin = tick % 5 === 0;
          return (
            <line
              key={tick}
              x1={500}
              y1={80}
              x2={500}
              y2={104}
              stroke={isFiveMin ? defaultPalette.primary : '#475569'}
              strokeWidth={isFiveMin ? 3 : 1.5}
              transform={`rotate(${tick * 6} 500 500)`}
            />
          );
        })}
      </g>

      {/* Upper Hour Sub-Dial centered at (500, 295), r=112 */}
      <g>
        <circle
          cx={500}
          cy={295}
          r={112}
          fill="#10141A"
          stroke={defaultPalette.secondary}
          strokeWidth={2}
        />
        {HOUR_SUB_TICKS.map((hour) => (
          <line
            key={hour}
            x1={500}
            y1={189}
            x2={500}
            y2={201}
            stroke={hour % 3 === 0 ? defaultPalette.primary : '#475569'}
            strokeWidth={hour % 3 === 0 ? 2.5 : 1.5}
            transform={`rotate(${hour * 30} 500 295)`}
          />
        ))}
        <g
          fill={defaultPalette.muted}
          fontFamily="'Figtree', sans-serif"
          fontSize={20}
          fontWeight={600}
          textAnchor="middle"
          dominantBaseline="central"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {HOUR_SUB_NUMERALS.map((item) => (
            <text key={item.label} x={item.x} y={item.y}>
              {item.label}
            </text>
          ))}
        </g>
        {/* Lancet hour hand pivoted at (500, 295) */}
        <g transform={`rotate(${hoursAngle} 500 295)`}>
          <polygon
            points="495,317 498,221 500,217 502,221 505,317"
            fill={defaultPalette.primary}
          />
        </g>
        <circle cx={500} cy={295} r={6} fill={defaultPalette.primary} />
      </g>

      {/* Lower Second Sub-Dial centered at (500, 705), r=102 */}
      <g>
        <circle
          cx={500}
          cy={705}
          r={102}
          fill="#10141A"
          stroke={defaultPalette.secondary}
          strokeWidth={2}
        />
        {showSecondHand && (
          <g>
            {MINUTE_TICKS.map((tick) => {
              const isFiveSec = tick % 5 === 0;
              return (
                <line
                  key={tick}
                  x1={500}
                  y1={609}
                  x2={500}
                  y2={isFiveSec ? 619 : 615}
                  stroke={isFiveSec ? defaultPalette.muted : '#475569'}
                  strokeWidth={isFiveSec ? 2 : 1}
                  transform={`rotate(${tick * 6} 500 705)`}
                />
              );
            })}
            <g
              fill={defaultPalette.muted}
              fontFamily="'Figtree', sans-serif"
              fontSize={16}
              fontWeight={600}
              textAnchor="middle"
              dominantBaseline="central"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {SECOND_SUB_NUMERALS.map((item) => (
                <text key={item.label} x={item.x} y={item.y}>
                  {item.label}
                </text>
              ))}
            </g>
            <g transform={`rotate(${secondsAngle} 500 705)`}>
              <line
                x1={500}
                y1={729}
                x2={500}
                y2={623}
                stroke={accentColor}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </g>
            <circle cx={500} cy={705} r={5} fill={accentColor} />
          </g>
        )}
      </g>

      {/* Left horizontal balance inscription */}
      <text
        x={275}
        y={500}
        fill="#475569"
        fontFamily="'Figtree', sans-serif"
        fontSize={16}
        fontWeight={600}
        letterSpacing="0.24em"
        textAnchor="middle"
        dominantBaseline="central"
      >
        REG · 06
      </text>

      {/* Right horizontal balance: Date aperture at (725, 500) */}
      {showDate && (
        <g>
          <rect
            x={dateSlot.x - 68}
            y={dateSlot.y - 21}
            width={136}
            height={42}
            rx={3}
            fill="#10141A"
            stroke={defaultPalette.secondary}
            strokeWidth={1.5}
          />
          <text
            x={dateSlot.x}
            y={dateSlot.y + 1}
            fill={defaultPalette.primary}
            fontFamily="'Figtree', sans-serif"
            fontSize={22}
            fontWeight={600}
            letterSpacing="0.12em"
            textAnchor={dateSlot.anchor}
            dominantBaseline="central"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {formattedDate}
          </text>
        </g>
      )}

      <DialSponsorLogo href={sponsorLogo} y={534} height={52} />

      {/* Center full-sweep tapered minute hand (-80 to +405) */}
      <g transform={`rotate(${minutesAngle} 500 500)`}>
        <polygon
          points="493,580 497.5,95 502.5,95 507,580"
          fill={defaultPalette.primary}
        />
        <circle
          cx={500}
          cy={558}
          r={7}
          fill={defaultPalette.background}
          stroke={defaultPalette.primary}
          strokeWidth={2.5}
        />
      </g>

      {/* Center pivot cap */}
      <circle cx={500} cy={500} r={10} fill={defaultPalette.primary} />
      <circle cx={500} cy={500} r={3.5} fill={defaultPalette.background} />
    </svg>
  );
}
