import { SVG_MAX_SAFE_RADIUS } from '../core/clockMath';
import type { ClockDesignDefinition } from '../core/types';
import { BroadcastStudio } from './broadcast-studio';
import { BROADCAST_STUDIO_META } from './broadcast-studio/tokens';
import { MonolithAperture } from './monolith-aperture';
import { MONOLITH_APERTURE_META } from './monolith-aperture/tokens';
import { NocturneAstrolabe } from './nocturne-astrolabe';
import { NOCTURNE_ASTROLABE_META } from './nocturne-astrolabe/tokens';
import { RegulatorTriad } from './regulator-triad';
import { REGULATOR_TRIAD_META } from './regulator-triad/tokens';
import { SectorMinimal } from './sector-minimal';
import { SECTOR_MINIMAL_META } from './sector-minimal/tokens';
import { StationMaster } from './station-master';
import { STATION_MASTER_META } from './station-master/tokens';
import { TransitChronometer } from './transit-chronometer';
import { TRANSIT_CHRONOMETER_META } from './transit-chronometer/tokens';
import { TypographicHorizon } from './typographic-horizon';
import { TYPOGRAPHIC_HORIZON_META } from './typographic-horizon/tokens';
import { VernierTelemetry } from './vernier-telemetry';
import { VERNIER_TELEMETRY_META } from './vernier-telemetry/tokens';

/**
 * Centralized Design Registry.
 * Single source of truth for design order in Web UI and LivelyProperties.json.
 */
export const CLOCK_DESIGNS: readonly ClockDesignDefinition[] = [
  {
    ...TRANSIT_CHRONOMETER_META,
    component: TransitChronometer,
  },
  {
    ...NOCTURNE_ASTROLABE_META,
    component: NocturneAstrolabe,
  },
  {
    ...TYPOGRAPHIC_HORIZON_META,
    component: TypographicHorizon,
  },
  {
    ...STATION_MASTER_META,
    component: StationMaster,
  },
  {
    ...BROADCAST_STUDIO_META,
    component: BroadcastStudio,
  },
  {
    ...SECTOR_MINIMAL_META,
    component: SectorMinimal,
  },
  {
    ...REGULATOR_TRIAD_META,
    component: RegulatorTriad,
  },
  {
    ...MONOLITH_APERTURE_META,
    component: MonolithAperture,
  },
  {
    ...VERNIER_TELEMETRY_META,
    component: VernierTelemetry,
  },
];

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

/**
 * Returns the matching design by id, or falls back to the first registered design.
 */
export function getDesignById(
  id: string,
  designs: readonly ClockDesignDefinition[] = CLOCK_DESIGNS,
): ClockDesignDefinition | undefined {
  if (designs.length === 0) {
    return undefined;
  }
  return designs.find((design) => design.id === id) ?? designs[0];
}

/**
 * Returns the design at the given Lively dropdown index, or falls back to index 0.
 */
export function getDesignByIndex(
  index: number,
  designs: readonly ClockDesignDefinition[] = CLOCK_DESIGNS,
): ClockDesignDefinition | undefined {
  if (designs.length === 0) {
    return undefined;
  }
  const safeIndex = Number.isInteger(index) && index >= 0 && index < designs.length ? index : 0;
  return designs[safeIndex];
}

/**
 * Validates registry invariants: unique IDs, valid hex accent colors, and safe dateSlot bounds.
 */
export function validateDesignRegistry(
  designs: readonly ClockDesignDefinition[] = CLOCK_DESIGNS,
): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  for (const design of designs) {
    if (!design.id || design.id.trim().length === 0) {
      errors.push('Design entry has an empty id.');
    } else if (seenIds.has(design.id)) {
      errors.push(`Duplicate design id detected: "${design.id}".`);
    }
    seenIds.add(design.id);

    if (!HEX_COLOR_RE.test(design.defaultAccentColor)) {
      errors.push(
        `Design "${design.id}" has invalid defaultAccentColor "${design.defaultAccentColor}".`,
      );
    }

    const dx = design.dateSlot.x - 500;
    const dy = design.dateSlot.y - 500;
    const distance = Math.hypot(dx, dy);
    if (distance > SVG_MAX_SAFE_RADIUS) {
      errors.push(
        `Design "${design.id}" dateSlot (${design.dateSlot.x}, ${design.dateSlot.y}) exceeds safe radius ${SVG_MAX_SAFE_RADIUS}.`,
      );
    }
  }

  return errors;
}
