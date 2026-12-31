import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { NOCTURNE_ASTROLABE_META } from './tokens';

const MINUTE_TICKS = Array.from({ length: 60 }, (_, index) => index);
const HOUR_INDICES = Array.from({ length: 12 }, (_, index) => index);

export function NocturneAstrolabe({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = NOCTURNE_ASTROLABE_META;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Nocturne Astrolabe"
    >
      {/* Dial background & dim scrim behind astrolabe guides/hands */}
      <circle cx={500} cy={500} r={450} fill={defaultPalette.background} fillOpacity={0.72} />
      <circle
        cx={500}
        cy={500}
        r={450}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Concentric astrolabe guide rings */}
      <circle
        cx={500}
        cy={500}
        r={436}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1.5}
      />
      <circle
        cx={500}
        cy={500}
        r={402}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1}
        strokeDasharray="4 8"
      />
      <circle
        cx={500}
        cy={500}
        r={332}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1.25}
      />
      <circle
        cx={500}
        cy={500}
        r={205}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1}
      />
      {/* Offset celestial ecliptic ring */}
      <circle
        cx={500}
        cy={446}
        r={186}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1}
        opacity={0.8}
      />

      {/* Subtle cardinal reticle */}
      <g stroke={defaultPalette.secondary} strokeWidth={1} opacity={0.55}>
        <line x1={500} y1={140} x2={500} y2={860} />
        <line x1={140} y1={500} x2={860} y2={500} />
      </g>

      {/* Fine radial minute ticks */}
      <g>
        {MINUTE_TICKS.map((tick) => {
          if (tick % 5 === 0) {
            return null;
          }
          return (
            <line
              key={tick}
              x1={500}
              y1={70}
              x2={500}
              y2={80}
              stroke={defaultPalette.muted}
              strokeWidth={1.25}
              opacity={0.75}
              transform={`rotate(${tick * 6} 500 500)`}
            />
          );
        })}
      </g>

      {/* Radial astrolabe geometric hour markers */}
      <g>
        {HOUR_INDICES.map((hour) => {
          const isTwelve = hour === 0;
          const isCardinal = hour % 3 === 0;
          return (
            <g key={hour} transform={`rotate(${hour * 30} 500 500)`}>
              <line
                x1={500}
                y1={72}
                x2={500}
                y2={106}
                stroke={isTwelve ? accentColor : defaultPalette.muted}
                strokeWidth={isCardinal ? 2 : 1.5}
              />
              <polygon
                points={
                  isCardinal
                    ? '500,114 506,128 500,142 494,128'
                    : '500,116 504,126 500,136 496,126'
                }
                fill={isTwelve ? accentColor : defaultPalette.primary}
              />
            </g>
          );
        })}
      </g>

      {/* Compact date display */}
      {showDate && (
        <g>
          <line
            x1={dateSlot.x - 42}
            y1={dateSlot.y - 16}
            x2={dateSlot.x + 42}
            y2={dateSlot.y - 16}
            stroke={defaultPalette.secondary}
            strokeWidth={1}
          />
          <text
            x={dateSlot.x}
            y={dateSlot.y + 2}
            fill={defaultPalette.primary}
            fontFamily="'Figtree', sans-serif"
            fontSize={21}
            fontWeight={500}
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

      {/* Faceted Dauphine / Sword Hour Hand */}
      <g transform={`rotate(${hoursAngle} 500 500)`}>
        <polygon points="500,260 500,536 488,488" fill={defaultPalette.primary} />
        <polygon points="500,260 512,488 500,536" fill={defaultPalette.muted} />
      </g>

      {/* Faceted Dauphine / Sword Minute Hand */}
      <g transform={`rotate(${minutesAngle} 500 500)`}>
        <polygon points="500,150 500,548 490,492" fill={defaultPalette.primary} />
        <polygon points="500,150 510,492 500,548" fill={defaultPalette.muted} />
      </g>

      {/* Slender Astrolabe Second Hand */}
      {showSecondHand && (
        <g transform={`rotate(${secondsAngle} 500 500)`}>
          <line
            x1={500}
            y1={575}
            x2={500}
            y2={122}
            stroke={accentColor}
            strokeWidth={2}
          />
          <polygon points="500,156 506,170 500,184 494,170" fill={accentColor} />
          <circle cx={500} cy={575} r={5} fill={accentColor} />
        </g>
      )}

      {/* Clean small pivot cap */}
      <circle cx={500} cy={500} r={9} fill={defaultPalette.primary} />
      <circle cx={500} cy={500} r={3.5} fill={defaultPalette.background} />
    </svg>
  );
}
