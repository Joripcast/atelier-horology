export interface DialSponsorLogoProps {
  href?: string | null;
  y?: number;
  height?: number;
}

/**
 * Renders the optional sponsor logo directly on the SVG dial layer
 * behind the hour, minute, and second hands.
 */
export function DialSponsorLogo({ href, y = 564, height = 64 }: DialSponsorLogoProps) {
  if (!href) {
    return null;
  }
  const width = 240;
  const x = 500 - width / 2;

  return (
    <image
      href={href}
      data-testid="sponsor-logo"
      x={x}
      y={y}
      width={width}
      height={height}
      preserveAspectRatio="xMidYMid meet"
      opacity={0.9}
      aria-label="Logo Sponsor"
    />
  );
}
