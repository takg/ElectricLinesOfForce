import type { Charge } from '../types';
import { electricFieldAt } from './electricField';

const STEP_SIZE = 4;           // pixels per integration step
const MAX_STEPS = 1200;        // max steps before aborting a line
const STOP_RADIUS = 10;        // stop when this close to an opposite charge
const START_RADIUS = 15;       // distance from charge centre to start line
const LINES_PER_UNIT = 8;     // field lines emitted per unit of |q|

// ---------------------------------------------------------------------------
// RK4 integrator – returns next position along the normalised field direction
// ---------------------------------------------------------------------------
function rk4Step(
  x: number,
  y: number,
  h: number,
  dir: number,
  charges: Charge[]
): [number, number] {
  const unitField = (px: number, py: number): [number, number] => {
    const { ex, ey } = electricFieldAt(px, py, charges);
    const mag = Math.sqrt(ex * ex + ey * ey);
    if (mag < 1e-10) return [0, 0];
    return [(dir * ex) / mag, (dir * ey) / mag];
  };

  const [k1x, k1y] = unitField(x, y);
  const [k2x, k2y] = unitField(x + 0.5 * h * k1x, y + 0.5 * h * k1y);
  const [k3x, k3y] = unitField(x + 0.5 * h * k2x, y + 0.5 * h * k2y);
  const [k4x, k4y] = unitField(x + h * k3x, y + h * k3y);

  return [
    x + (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
    y + (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y),
  ];
}

function outOfBounds(x: number, y: number, w: number, h: number): boolean {
  const pad = 8;
  return x < -pad || x > w + pad || y < -pad || y > h + pad;
}

function nearOppositeCharge(
  x: number,
  y: number,
  sourceSign: number,
  charges: Charge[]
): boolean {
  for (const c of charges) {
    if (Math.sign(c.q) === sourceSign) continue;
    const dx = x - c.x;
    const dy = y - c.y;
    if (dx * dx + dy * dy < STOP_RADIUS * STOP_RADIUS) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Trace a single field line starting at (sx, sy)
// dir: +1 follows the field, -1 goes against it
// ---------------------------------------------------------------------------
function traceLine(
  sx: number,
  sy: number,
  sourceSign: number,
  charges: Charge[],
  dir: number,
  width: number,
  height: number
): [number, number][] {
  const points: [number, number][] = [[sx, sy]];
  let x = sx;
  let y = sy;

  for (let step = 0; step < MAX_STEPS; step++) {
    if (outOfBounds(x, y, width, height)) break;
    if (nearOppositeCharge(x, y, sourceSign, charges)) break;

    const [nx, ny] = rk4Step(x, y, STEP_SIZE, dir, charges);
    x = nx;
    y = ny;
    points.push([x, y]);

    // Stall detection – stop if we're barely moving
    if (step > 4) {
      const prev = points[points.length - 5];
      const ddx = x - prev[0];
      const ddy = y - prev[1];
      if (ddx * ddx + ddy * ddy < 0.25) break;
    }
  }

  return points;
}

// ---------------------------------------------------------------------------
// Public API – compute all field line polylines for the given charge set
// ---------------------------------------------------------------------------
export function getAllFieldLines(
  charges: Charge[],
  width: number,
  height: number
): [number, number][][] {
  const lines: [number, number][][] = [];

  for (const charge of charges) {
    const numLines = Math.max(4, Math.round(LINES_PER_UNIT * Math.abs(charge.q)));
    // Positive charges emit outward (+1), negative charges trace "inward" which
    // visually looks like lines arriving at the charge (direction = -1 means we
    // walk backwards along the field, so the path still starts at the charge and
    // goes to infinity or a positive neighbour).
    const dir = charge.q > 0 ? 1 : -1;
    const sign = Math.sign(charge.q);

    for (let i = 0; i < numLines; i++) {
      const angle = (2 * Math.PI * i) / numLines;
      const sx = charge.x + START_RADIUS * Math.cos(angle);
      const sy = charge.y + START_RADIUS * Math.sin(angle);
      const line = traceLine(sx, sy, sign, charges, dir, width, height);
      if (line.length > 2) lines.push(line);
    }
  }

  return lines;
}
