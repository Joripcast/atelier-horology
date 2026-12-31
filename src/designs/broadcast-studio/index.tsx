import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { BROADCAST_STUDIO_META } from './tokens';

const HOUR_INDICES = Array.from({ length: 12 }, (_, index) => index);
const LED_DOTS = Array.from({ length: 60 }, (_, index) => index);

const CARDINAL_NUMERALS = [
  { label: '12', x: 500, y: 178 },
  { label: '3', x: 822, y: 500 },
  { label: '6', x: 500, y: 822 },
  { label: '9', x: 178, y: 500 },
] as const;

export function BroadcastStudio({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = BROADCAST_STUDIO_META;
  const activeSecond = Math.floor(((secondsAngle % 360) + 360) % 360 / 6) % 60;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Broadcast Studio"
    >
      {/* Dial background & dim scrim */}
      <circle cx={500} cy={500} r={450} fill={defaultPalette.background} fillOpacity={0.72} />
      <circle
        cx={500}
        cy={500}
        r={450}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Outer bezel ring & inner guide ring */}
      <circle
        cx={500}
        cy={500}
        r={434}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={2}
      />
      <circle
        cx={500}
        cy={500}
        r={350}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1.5}
      />

      {/* 60-dot LED second ring at r=408 (hidden completely when showSecondHand is false) */}
      {showSecondHand && (
        <g data-testid="broadcast-led-ring">
          {LED_DOTS.map((dot) => {
            const isCurrent = dot === activeSecond;
            const isElapsed = dot < activeSecond;
            const fill = isCurrent || isElapsed ? accentColor : defaultPalette.secondary;
            const opacity = isCurrent ? 1 : isElapsed ? 0.45 : 1;
            return (
              <circle
                key={dot}
                cx={500}
                cy={92}
                r={7}
                fill={fill}
                opacity={opacity}
                transform={`rotate(${dot * 6} 500 500)`}
              />
            );
          })}
        </g>
      )}

      {/* 12 static hour pips at r=368 */}
      <g>
        {HOUR_INDICES.map((hour) => {
          const isCardinal = hour % 3 === 0;
          return (
            <circle
              key={hour}
              cx={500}
              cy={132}
              r={isCardinal ? 7 : 4.5}
              fill={isCardinal ? defaultPalette.primary : '#94A3B8'}
              transform={`rotate(${hour * 30} 500 500)`}
            />
          );
        })}
      </g>

      {/* Micro cardinal numerals 12-3-6-9 at r=322 */}
      <g
        fill={defaultPalette.muted}
        fontFamily="'Figtree', sans-serif"
        fontSize={24}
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

      {/* Technical date badge at (500, 650) */}
      {showDate && (
        <g>
          <rect
            x={dateSlot.x - 70}
            y={dateSlot.y - 20}
            width={140}
            height={40}
            rx={4}
            fill="#0F172A"
            stroke="#334155"
            strokeWidth={1.5}
          />
          <text
            x={dateSlot.x}
            y={dateSlot.y + 1}
            fill={defaultPalette.primary}
            fontFamily="'Figtree', sans-serif"
            fontSize={22}
            fontWeight={600}
            letterSpacing="0.16em"
            textAnchor={dateSlot.anchor}
            dominantBaseline="central"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {formattedDate}
          </text>
        </g>
      )}

      <DialSponsorLogo href={sponsorLogo} y={556} height={58} />

      {/* Chamfered geometric hour hand: tail -40 (width 20) to tip +210 (width 14) */}
      <g transform={`rotate(${hoursAngle} 500 500)`}>
        <polygon points="490,540 493,296 500,290 507,296 510,540" fill="#F8FAFC" />
      </g>

      {/* Precision technical minute hand with thin center slot */}
      <g transform={`rotate(${minutesAngle} 500 500)`}>
        <rect x={494} y={185} width={12} height={370} rx={1.5} fill="#F8FAFC" />
        <rect x={498.75} y={215} width={2.5} height={245} fill={defaultPalette.background} />
      </g>

      {/* Pivot cap */}
      <circle
        cx={500}
        cy={500}
        r={14}
        fill={defaultPalette.background}
        stroke={defaultPalette.primary}
        strokeWidth={4}
      />
      <circle
        cx={500}
        cy={500}
        r={5}
        fill={showSecondHand ? accentColor : defaultPalette.primary}
      />
    </svg>
  );
}
