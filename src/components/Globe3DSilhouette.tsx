import { useLayoutEffect, useRef } from 'react';
import { WORLD_LAND_RINGS } from '../assets/worldLandPolygons';

export interface Globe3DSilhouetteProps {
  /** Rotation angle in radians (continuous across countdown and finale). */
  yawRad: number;
  accentColor: string;
  /** Subtle boost during milestones/finale. */
  intensity?: number;
}

const DEG_TO_RAD = Math.PI / 180;
const AXIAL_TILT_RAD = 23.4 * DEG_TO_RAD;
const COS_TILT = Math.cos(AXIAL_TILT_RAD);
const SIN_TILT = Math.sin(AXIAL_TILT_RAD);

// Precompute radians for all 119 Natural Earth land rings once at module load
const LAND_RINGS_RAD = WORLD_LAND_RINGS.map((ring) =>
  ring.map(([lon, lat]) => [lon * DEG_TO_RAD, lat * DEG_TO_RAD] as const),
);

const LAT_LINES = [-60, -30, 0, 30, 60].map((d) => d * DEG_TO_RAD);
const LON_LINES = Array.from({ length: 12 }, (_, i) => (i * 30 - 180) * DEG_TO_RAD);

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(255, 255, 255, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function projectPoint(lonRad: number, latRad: number, yawRad: number) {
  const lambda = lonRad - yawRad;
  const cosLat = Math.cos(latRad);
  const x0 = cosLat * Math.sin(lambda);
  const y0 = Math.sin(latRad);
  const z0 = cosLat * Math.cos(lambda);

  // Tilt around X-axis for authentic 23.4° Earth inclination
  const y = y0 * COS_TILT - z0 * SIN_TILT;
  const z = y0 * SIN_TILT + z0 * COS_TILT;
  return { x: x0, y, z };
}

/**
 * Translucent 3D orthographic-projected rotating Earth silhouette rendered on
 * a single DPR-aware Canvas 2D inside the countdown circle.
 */
export function Globe3DSilhouette({
  yawRad,
  accentColor,
  intensity = 1,
}: Globe3DSilhouetteProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth || 500;
    const height = canvas.clientHeight || 500;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const R = Math.min(width, height) * 0.495;

    ctx.save();
    // Clip strictly to the 3D sphere silhouette
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    // 1. Subtle 3D latitude & longitude graticule (front hemisphere only)
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.075 * intensity).toFixed(3)})`;
    ctx.lineWidth = 0.85;

    for (let i = 0; i < LAT_LINES.length; i++) {
      const lat = LAT_LINES[i];
      ctx.beginPath();
      let drawing = false;
      for (let step = 0; step <= 72; step++) {
        const lon = -Math.PI + (step / 72) * Math.PI * 2;
        const p = projectPoint(lon, lat, yawRad);
        if (p.z >= 0) {
          const sx = cx + p.x * R;
          const sy = cy - p.y * R;
          if (!drawing) {
            ctx.moveTo(sx, sy);
            drawing = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
    }

    for (let i = 0; i < LON_LINES.length; i++) {
      const lon = LON_LINES[i];
      ctx.beginPath();
      let drawing = false;
      for (let step = 0; step <= 36; step++) {
        const lat = -Math.PI / 2 + (step / 36) * Math.PI;
        const p = projectPoint(lon, lat, yawRad);
        if (p.z >= 0) {
          const sx = cx + p.x * R;
          const sy = cy - p.y * R;
          if (!drawing) {
            ctx.moveTo(sx, sy);
            drawing = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
    }

    // 2. Front-hemisphere continent silhouettes (exact z=0 horizon clipping + limb arc, zero flicker)
    ctx.fillStyle = hexToRgba(accentColor, Math.min(0.28, 0.15 * intensity));
    ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.42, 0.25 * intensity).toFixed(3)})`;
    ctx.lineWidth = 0.95;
    ctx.lineJoin = 'round';

    for (let r = 0; r < LAND_RINGS_RAD.length; r++) {
      const ring = LAND_RINGS_RAD[r];
      if (ring.length < 3) continue;

      const projected = ring.map(([lon, lat]) => projectPoint(lon, lat, yawRad));
      const frontSegments: Array<Array<{ sx: number; sy: number }>> = [];
      const clippedFillPts: Array<{ x: number; y: number; onLimb: boolean }> = [];

      for (let k = 0; k < projected.length; k++) {
        const curr = projected[k];
        const next = projected[(k + 1) % projected.length];
        const currFront = curr.z >= 0;
        const nextFront = next.z >= 0;

        if (currFront) {
          clippedFillPts.push({ x: curr.x, y: curr.y, onLimb: false });
        }

        if (currFront !== nextFront) {
          const denom = curr.z - next.z;
          const t = Math.abs(denom) > 1e-6 ? curr.z / denom : 0.5;
          const ix = curr.x + (next.x - curr.x) * t;
          const iy = curr.y + (next.y - curr.y) * t;
          const len = Math.hypot(ix, iy) || 1;
          clippedFillPts.push({ x: ix / len, y: iy / len, onLimb: true });
        }

        if (currFront && nextFront) {
          const lastSeg = frontSegments[frontSegments.length - 1];
          const p1 = { sx: cx + curr.x * R, sy: cy - curr.y * R };
          const p2 = { sx: cx + next.x * R, sy: cy - next.y * R };
          if (
            lastSeg &&
            Math.abs(lastSeg[lastSeg.length - 1].sx - p1.sx) < 0.5 &&
            Math.abs(lastSeg[lastSeg.length - 1].sy - p1.sy) < 0.5
          ) {
            lastSeg.push(p2);
          } else {
            frontSegments.push([p1, p2]);
          }
        }
      }

      // Draw fill with shortest-arc limb connection between exit & re-entry points
      if (clippedFillPts.length >= 3) {
        ctx.beginPath();
        for (let k = 0; k < clippedFillPts.length; k++) {
          const pt = clippedFillPts[k];
          const sx = cx + pt.x * R;
          const sy = cy - pt.y * R;
          if (k === 0) {
            ctx.moveTo(sx, sy);
          } else {
            const prev = clippedFillPts[k - 1];
            if (prev.onLimb && pt.onLimb) {
              const a1 = Math.atan2(-prev.y, prev.x);
              const a2 = Math.atan2(-pt.y, pt.x);
              let diff = a2 - a1;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              ctx.arc(cx, cy, R, a1, a1 + diff, diff < 0);
            } else {
              ctx.lineTo(sx, sy);
            }
          }
        }
        ctx.closePath();
        ctx.fill();
      }

      // Stroke only true front-hemisphere coastlines (never across the horizon limb)
      for (let s = 0; s < frontSegments.length; s++) {
        const seg = frontSegments[s];
        if (seg.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(seg[0].sx, seg[0].sy);
        for (let m = 1; m < seg.length; m++) {
          ctx.lineTo(seg[m].sx, seg[m].sy);
        }
        ctx.stroke();
      }
    }

    // 3. 3D spherical fresnel rim highlight & terminator shading
    const sphereGrad = ctx.createRadialGradient(
      cx - R * 0.28,
      cy - R * 0.28,
      R * 0.15,
      cx,
      cy,
      R,
    );
    sphereGrad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
    sphereGrad.addColorStop(0.72, 'rgba(255, 255, 255, 0.01)');
    sphereGrad.addColorStop(0.94, hexToRgba(accentColor, 0.18));
    sphereGrad.addColorStop(1, 'rgba(255, 255, 255, 0.28)');
    ctx.fillStyle = sphereGrad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    ctx.restore();
  }, [yawRad, accentColor, intensity]);

  return (
    <div
      data-testid="globe-3d-silhouette"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-full"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
