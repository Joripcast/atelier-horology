import type { ClockDesignProps } from '../../core/types';
import { DialSponsorLogo } from '../DialSponsorLogo';
import { VERNIER_TELEMETRY_META } from './tokens';

const OCTAGON_PATH =
  'M 312 104 L 688 104 L 896 312 L 896 688 L 688 896 L 312 896 L 104 688 L 104 312 Z';
const INNER_OCTAGON_PATH =
  'M 317 116 L 683 116 L 884 317 L 884 683 L 683 884 L 317 884 L 116 683 L 116 317 Z';

const MINUTE_TICKS = Array.from({ length: 60 }, (_, index) => index);

const GRID_COORDS = [180, 260, 340, 420, 500, 580, 660, 740, 820] as const;
const CALIBRATION_CROSSES = GRID_COORDS.flatMap((x) =>
  GRID_COORDS.filter((y) => Math.hypot(x - 500, y - 500) <= 410).map((y) => ({ x, y })),
);

const TELEMETRY_CARDINALS = [
  { label: '00', x: 500, y: 138 },
  { label: '15', x: 862, y: 500 },
  { label: '30', x: 500, y: 862 },
  { label: '45', x: 138, y: 500 },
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

const RADAR_TRAIL_SEGMENTS = [
  { d: describeArc(500, 500, 338, -6, 0), opacity: 0.34 },
  { d: describeArc(500, 500, 338, -12, -6), opacity: 0.2 },
  { d: describeArc(500, 500, 338, -18, -12), opacity: 0.09 },
] as const;

export function VernierTelemetry({
  hoursAngle,
  minutesAngle,
  secondsAngle,
  formattedDate,
  showSecondHand,
  showDate,
  accentColor,
  sponsorLogo,
}: ClockDesignProps) {
  const { defaultPalette, dateSlot } = VERNIER_TELEMETRY_META;

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="w-full h-full select-none"
      role="img"
      aria-label="Jam Analog Vernier Telemetry"
    >
      <defs>
        <clipPath id="vernier-octagon-clip">
          <path d={OCTAGON_PATH} />
        </clipPath>
      </defs>

      {/* Clipped circular background matching palette for uniform dim scrim */}
      <circle
        cx={500}
        cy={500}
        r={440}
        fill={defaultPalette.background}
        fillOpacity={0.72}
        clipPath="url(#vernier-octagon-clip)"
      />
      <path d={OCTAGON_PATH} fill="none" />
      <path
        d={OCTAGON_PATH}
        fill="#000000"
        style={{ opacity: 'var(--atelier-bg-dim, 0)' }}
      />

      {/* Clipped calibration grid & axes */}
      <g clipPath="url(#vernier-octagon-clip)">
        <g stroke="#1A2628" strokeWidth={1}>
          {CALIBRATION_CROSSES.map(({ x, y }) => (
            <g key={`${x}-${y}`}>
              <line x1={x - 5} y1={y} x2={x + 5} y2={y} />
              <line x1={x} y1={y - 5} x2={x} y2={y + 5} />
            </g>
          ))}
          <line x1={500} y1={116} x2={500} y2={884} />
          <line x1={116} y1={500} x2={884} y2={500} />
          <line x1={240} y1={240} x2={760} y2={760} strokeDasharray="4 10" />
          <line x1={760} y1={240} x2={240} y2={760} strokeDasharray="4 10" />
        </g>
      </g>

      {/* Chamfered octagon chassis bezel & inset hairline */}
      <path
        d={OCTAGON_PATH}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={3}
      />
      <path d={INNER_OCTAGON_PATH} fill="none" stroke="#1A2628" strokeWidth={1} />

      {/* Measurement reticle circle at r=338 & inward ticks */}
      <circle
        cx={500}
        cy={500}
        r={338}
        fill="none"
        stroke={defaultPalette.secondary}
        strokeWidth={1.5}
      />
      <g>
        {MINUTE_TICKS.map((tick) => {
          const isFive = tick % 5 === 0;
          return (
            <line
              key={tick}
              x1={500}
              y1={162}
              x2={500}
              y2={isFive ? 190 : 180}
              stroke={isFive ? defaultPalette.primary : defaultPalette.muted}
              strokeWidth={isFive ? 2.5 : 1.25}
              transform={`rotate(${tick * 6} 500 500)`}
            />
          );
        })}
      </g>

      {/* Telemetry cardinal markers 00-15-30-45 */}
      <g
        fill={defaultPalette.primary}
        fontFamily="'Figtree', sans-serif"
        fontSize={24}
        fontWeight={700}
        letterSpacing="0.08em"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {TELEMETRY_CARDINALS.map((item) => (
          <text key={item.label} x={item.x} y={item.y}>
            {item.label}
          </text>
        ))}
      </g>

      {/* Date viewfinder L-brackets at (335, 665) */}
      {showDate && (
        <g>
          <g fill="none" stroke={defaultPalette.muted} strokeWidth={1.5}>
            <polyline points="271,656 271,646 281,646" />
            <polyline points="389,646 399,646 399,656" />
            <polyline points="271,674 271,684 281,684" />
            <polyline points="389,684 399,684 399,674" />
          </g>
          <text
            x={dateSlot.x}
            y={dateSlot.y + 1}
            fill={defaultPalette.primary}
            fontFamily="'Figtree', sans-serif"
            fontSize={20}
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

      {/* Hollow wireframe caliper chevron hour hand */}
      <g transform={`rotate(${hoursAngle} 500 500)`}>
        <polygon
          points="500,542 485,470 500,282 515,470"
          fill={defaultPalette.background}
          fillOpacity={0.35}
          stroke={defaultPalette.primary}
          strokeWidth={3.5}
          strokeLinejoin="miter"
        />
      </g>

      {/* Precision blade minute hand with dark notch at r=275..295 */}
      <g transform={`rotate(${minutesAngle} 500 500)`}>
        <polygon
          points="496.5,592 498.75,172 501.25,172 503.5,592"
          fill="#F1F5F5"
        />
        <rect x={497} y={205} width={6} height={20} fill={defaultPalette.background} />
      </g>

      {/* Stepped radar arc trail + wire second hand (hidden when showSecondHand is false) */}
      {showSecondHand && (
        <g transform={`rotate(${secondsAngle} 500 500)`}>
          {RADAR_TRAIL_SEGMENTS.map((seg, idx) => (
            <path
              key={idx}
              d={seg.d}
              fill="none"
              stroke={accentColor}
              strokeWidth={10}
              opacity={seg.opacity}
            />
          ))}
          <line x1={500} y1={568} x2={500} y2={158} stroke={accentColor} strokeWidth={2} />
          <circle cx={500} cy={162} r={5} fill={accentColor} />
        </g>
      )}

      {/* 45-deg rotated diamond pivot cap */}
      <rect
        x={492}
        y={492}
        width={16}
        height={16}
        fill={defaultPalette.background}
        stroke={defaultPalette.primary}
        strokeWidth={2.5}
        transform="rotate(45 500 500)"
      />
      <circle
        cx={500}
        cy={500}
        r={3}
        fill={showSecondHand ? accentColor : defaultPalette.primary}
      />
    </svg>
  );
}
