import type { Charge } from '../types';

/**
 * Computes the net electric field vector at (x, y) due to all charges.
 * Uses Coulomb's law: E = k * q / r^2, direction along displacement vector.
 * Coordinates are canvas pixels (y increases downward).
 */
export function electricFieldAt(
  x: number,
  y: number,
  charges: Charge[]
): { ex: number; ey: number } {
  let ex = 0;
  let ey = 0;

  for (const charge of charges) {
    const dx = x - charge.x;
    const dy = y - charge.y;
    const r2 = dx * dx + dy * dy;

    // Skip points inside the charge radius to avoid singularity
    if (r2 < 9) continue;

    const r = Math.sqrt(r2);
    const magnitude = charge.q / r2;
    ex += magnitude * (dx / r);
    ey += magnitude * (dy / r);
  }

  return { ex, ey };
}
