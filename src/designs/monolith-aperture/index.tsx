import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { MONOLITH_APERTURE_META } from './tokens';

const HOURS_DISC = Array.from({ length: 12 }, (_, index) => (index === 0 ? 12 : index));
const MINUTE_TICKS = Array.from({ length: 60 }, (_, index) => index);
const MINUTE_LABELS = Array.from({ length: 12 }, (_, index) =>
  String(index * 5).padStart(2, '0'),
);
const SECOND_LABELS = ['00', '10', '20', '30', '40', '50'] as const;

export function MonolithAperture({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = MONOLITH_APERTURE_META;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Monolith Aperture"
    >
      <defs>
        <mask id="monolith-visor-mask">
          <circle cx={500} cy={500} r={446} fill="white" />
          <rect x={444} y={70} width={112} height={358} rx={12} fill="black" />
        </mask>
      </defs>

      {/* Base dial plate */}
      <circle cx={500} cy={500} r={446} fill={defaultPalette.background} fillOpacity={0.52} />

      {/* Rotating Hour Disc (-hoursAngle) */}
      <g transform={`rotate(${-hoursAngle} 500 500)`}>
        <circle
          cx={500}
          cy={500}
          r={430}
          fill="#15171B"
          fillOpacity={0.56}
          stroke={defaultPalette.secondary}
          strokeWidth={2}
        />
        {HOURS_DISC.map((label, idx) => (
          <g key={label} transform={`rotate(${idx * 30} 500 500)`}>
            <text
              x={500}
              y={132}
              fill={defaultPalette.primary}
              fontFamily="'Figtree', sans-serif"
              fontSize={48}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="central"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {label}
            </text>
            <line
              x1={500}
              y1={76}
              x2={500}
              y2={92}
              stroke={defaultPalette.muted}
              strokeWidth={1.5}
              transform={`rotate(15 500 500)`}
            />
          </g>
        ))}
      </g>

      {/* Rotating Minute Disc (-minutesAngle) */}
      <g transform={`rotate(${-minutesAngle} 500 500)`}>
        <circle
          cx={500}
          cy={500}
          r={315}
          fill="#1B1E24"
          stroke={defaultPalette.secondary}
          strokeWidth={1.5}
        />
        {MINUTE_TICKS.map((tick) => {
          const isFive = tick % 5 === 0;
          return (
            <line
              key={tick}
              x1={500}
              y1={190}
              x2={500}
              y2={isFive ? 212 : 204}
              stroke={isFive ? defaultPalette.primary : defaultPalette.muted}
              strokeWidth={isFive ? 2 : 1}
              transform={`rotate(${tick * 6} 500 500)`}
            />
          );
        })}
        {MINUTE_LABELS.map((label, idx) => (
          <text
            key={label}
            x={500}
            y={250}
            fill={defaultPalette.primary}
            fontFamily="'Figtree', sans-serif"
            fontSize={26}
            fontWeight={600}
            textAnchor="middle"
            dominantBaseline="central"
            style={{ fontVariantNumeric: 'tabular-nums' }}
            transform={`rotate(${idx * 30} 500 500)`}
          >
            {label}
          </text>
        ))}
      </g>

      {/* Rotating Second Disc (-secondsAngle) */}
      <g transform={`rotate(${-secondsAngle} 500 500)`}>
        <circle
          cx={500}
          cy={500}
          r={182}
          fill="#111317"
          stroke={defaultPalette.secondary}
          strokeWidth={1.5}
        />
        {showSecondHand ? (
          <g>
            {MINUTE_TICKS.map((tick) => {
              const isTen = tick % 10 === 0;
              return (
                <line
                  key={tick}
                  x1={500}
                  y1={324}
                  x2={500}
                  y2={isTen ? 338 : 332}
                  stroke={isTen ? accentColor : defaultPalette.muted}
                  strokeWidth={isTen ? 2 : 1}
                  transform={`rotate(${tick * 6} 500 500)`}
                />
              );
            })}
            {SECOND_LABELS.map((label, idx) => (
              <text
                key={label}
                x={500}
                y={368}
                fill={defaultPalette.muted}
                fontFamily="'Figtree', sans-serif"
                fontSize={18}
                fontWeight={600}
                textAnchor="middle"
                dominantBaseline="central"
                style={{ fontVariantNumeric: 'tabular-nums' }}
                transform={`rotate(${idx * 60} 500 500)`}
              >
                {label}
              </text>
            ))}
          </g>
        ) : (
          <g stroke="#1F242C" strokeWidth={1}>
            <line x1={500} y1={330} x2={500} y2={670} />
            <line x1={330} y1={500} x2={670} y2={500} />
          </g>
        )}
      </g>

      {/* Smoked matte visor with vertical reading aperture at 12 o'clock */}
      <circle
        cx={500}
        cy={500}
        r={446}
        fill={defaultPalette.background}
        fillOpacity={0.62}
        mask="url(#monolith-visor-mask)"
      />
      <circle
        cx={500}
        cy={500}
        r={446}
        fill="#000000"
        mask="url(#monolith-visor-mask)"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Reading aperture frame & precision index markers */}
      <rect
        x={444}
        y={70}
        width={112}
        height={358}
        rx={12}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={2}
      />
      <line
        x1={500}
        y1={58}
        x2={500}
        y2={76}
        stroke={showSecondHand ? accentColor : defaultPalette.primary}
        strokeWidth={4}
      />
      {/* Ring-boundary notches on aperture sides */}
      <g stroke={defaultPalette.muted} strokeWidth={2}>
        <line x1={434} y1={185} x2={444} y2={185} />
        <line x1={556} y1={185} x2={566} y2={185} />
        <line x1={434} y1={318} x2={444} y2={318} />
        <line x1={556} y1={318} x2={566} y2={318} />
      </g>

      {/* Fixed mechanical center hub */}
      <circle
        cx={500}
        cy={500}
        r={76}
        fill={defaultPalette.background}
        stroke={defaultPalette.secondary}
        strokeWidth={2}
      />
      <line x1={482} y1={500} x2={518} y2={500} stroke="#4B5563" strokeWidth={1.5} />

      {/* Lower visor nameplate dateSlot at (500, 725) */}
      <DialSponsorLogo href={sponsorLogo} y={604} height={60} />

      {showDate && (
        <g>
          <rect
            x={dateSlot.x - 74}
            y={dateSlot.y - 22}
            width={148}
            height={44}
            rx={4}
            fill="#0F1114"
            stroke={defaultPalette.secondary}
            strokeWidth={1.5}
          />
          <text
            x={dateSlot.x}
            y={dateSlot.y + 1}
            fill={defaultPalette.primary}
            fontFamily="'Figtree', sans-serif"
            fontSize={24}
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
    </svg>
  );
}
