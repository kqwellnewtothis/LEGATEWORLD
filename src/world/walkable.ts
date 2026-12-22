import { isPointLockedByPhase } from '../state/sopState';
import type { HostPhase, ObstacleBox, WalkRect } from './types';

export const MEZZANINE_HEIGHT = 1.35;

export const OPS_MEZZ_BOUNDS = {
  minX: 3.7,
  maxX: 11.5,
  minZ: -15.0,
  maxZ: -10.75,
} as const;

export const STAIR_BOUNDS = {
  minX: 2.9,
  maxX: 3.68,
  bottomZ: -9.5,
  topZ: -10.75,
} as const;

export const STAIR_LANDING_BOUNDS = {
  minX: 2.9,
  maxX: 3.72,
  minZ: -11.7,
  maxZ: -10.75,
} as const;

export function isOnMezzanine(x: number, z: number): boolean {
  const inOps =
    x >= OPS_MEZZ_BOUNDS.minX &&
    x <= OPS_MEZZ_BOUNDS.maxX &&
    z >= OPS_MEZZ_BOUNDS.minZ &&
    z <= OPS_MEZZ_BOUNDS.maxZ;
  const inLanding =
    x >= STAIR_LANDING_BOUNDS.minX &&
    x <= STAIR_LANDING_BOUNDS.maxX &&
    z >= STAIR_LANDING_BOUNDS.minZ &&
    z <= STAIR_LANDING_BOUNDS.maxZ;
  return inOps || inLanding;
}

/**
 * Returns the walkable floor height Y at world position (x, z):
 * - 2.0 inside the Operations Team mezzanine or elevated stair top landing
 * - Linearly interpolated 0 -> 2.0 along the black metal staircase
 * - 0 everywhere else (ground floor & exterior islands)
 */
export function getFloorHeight(x: number, z: number): number {
  if (isOnMezzanine(x, z)) {
    return MEZZANINE_HEIGHT;
  }
  if (
    x >= STAIR_BOUNDS.minX &&
    x <= STAIR_BOUNDS.maxX &&
    z <= STAIR_BOUNDS.bottomZ &&
    z >= STAIR_BOUNDS.topZ
  ) {
    const t = (STAIR_BOUNDS.bottomZ - z) / (STAIR_BOUNDS.bottomZ - STAIR_BOUNDS.topZ);
    return Math.max(0, Math.min(1, t)) * MEZZANINE_HEIGHT;
  }
  return 0;
}

/**
 * Walkable floor slabs (flush/slightly overlapping across doorways & bridges
 * so there are zero seam traps).
 */
export const WALK_RECTS: WalkRect[] = [
  // #09-32 full interior footprint
  { minX: 0.0, maxX: 11.5, minZ: -15.0, maxZ: 0.0 },
  // Entrance doorway bridge (exact cutout Z: -2.57..-3.67 through X: 0.00..0.75 protruding wall)
  { minX: -0.25, maxX: 0.9, minZ: -3.65, maxZ: -2.59 },
  // Exterior entrance landing
  { minX: -1.75, maxX: 0.0, minZ: -4.2, maxZ: -2.0 },
  // Main skybridge to hub plaza
  { minX: -6.65, maxX: -1.5, minZ: -4.2, maxZ: -2.2 },
  // Hub plaza
  { minX: -9.6, maxX: -6.4, minZ: -5.0, maxZ: -1.5 },
  // Branch bridge -> Giant Hypermarket (South)
  { minX: -9.0, maxX: -7.0, minZ: -1.65, maxZ: 2.2 },
  // Giant Hypermarket island
  { minX: -12.5, maxX: -4.5, minZ: 2.0, maxZ: 9.0 },
  // Branch bridge -> Sales Counter (West)
  { minX: -11.65, maxX: -9.35, minZ: -4.2, maxZ: -2.2 },
  // Sales Counter island
  { minX: -17.0, maxX: -11.5, minZ: -6.0, maxZ: -1.0 },
  // Branch bridge -> Warehouse (North)
  { minX: -9.5, maxX: -7.5, minZ: -8.65, maxZ: -4.85 },
  // Warehouse island
  { minX: -14.0, maxX: -7.0, minZ: -14.5, maxZ: -8.5 },
  // Far-West bridge -> Reno Jobsite
  { minX: -19.2, maxX: -16.85, minZ: -5.5, maxZ: -3.5 },
  // Reno Jobsite island
  { minX: -25.0, maxX: -19.0, minZ: -7.5, maxZ: -2.0 },
];

/**
 * Axis-aligned collision boxes for walls and trimmed/tucked furniture.
 * Every doorway is deliberately left wide open for 30 concurrent avatars.
 */
export const OBSTACLES: ObstacleBox[] = [
  // ---- #09-32 Exterior Perimeter Walls ----
  { minX: -0.1, maxX: 11.6, minZ: -0.1, maxZ: 0.12 }, // South cutaway wall
  { minX: 11.4, maxX: 11.6, minZ: -15.1, maxZ: 0.1 }, // East cutaway wall
  { minX: -0.1, maxX: 11.6, minZ: -15.1, maxZ: -14.9 }, // North wall

  // Protruding Green Grass Wall (X: 0.00..0.78) with recessed Entrance Doorway OPEN at Z: -2.57..-3.67
  { minX: -0.1, maxX: 0.78, minZ: -2.57, maxZ: 0.1 },
  { minX: -0.1, maxX: 0.78, minZ: -7.24, maxZ: -3.67 },
  // Recessed Tea Room & Pantry West exterior wall (at X = 0.00, Z: -7.20..-15.0)
  { minX: -0.1, maxX: 0.12, minZ: -15.1, maxZ: -7.2 },

  // ---- Interior Room Partition Walls (doorways open!) ----
  // Accounts & HR West wall CLOSED completely Z: 0..-3.61 (ONLY North doorway OPEN at Z = -3.61, X: 6.41..7.90!)
  { minX: 6.23, maxX: 6.41, minZ: -3.68, maxZ: 0.0 },
  // Accounts & HR North wall (gap OPEN at X: 6.41..7.90)
  { minX: 7.9, maxX: 11.5, minZ: -3.7, maxZ: -3.52 },
  // Lady Boss South wall
  { minX: 7.92, maxX: 11.5, minZ: -4.64, maxZ: -4.46 },
  // Lady Boss West frosted glass (doorway OPEN on North at Z: -6.40..-7.46, solid glass South)
  { minX: 7.84, maxX: 8.0, minZ: -6.4, maxZ: -4.55 },
  // Shared Boss / Lady Boss wall
  { minX: 7.37, maxX: 11.5, minZ: -7.64, maxZ: -7.46 },
  // Boss West frosted glass (doorway OPEN on South at Z: -7.64..-8.70, solid glass North)
  { minX: 7.29, maxX: 7.45, minZ: -10.75, maxZ: -8.7 },
  // Operations South wall (CNY knot wall, aligned right of stair landing X = 3.70)
  { minX: 3.7, maxX: 11.5, minZ: -10.84, maxZ: -10.66 },
  // Operations West wall (North of elevated stair doorway Z: -10.75..-11.66)
  { minX: 3.64, maxX: 3.78, minZ: -15.0, maxZ: -11.66 },
  // Tea Room concrete North partition
  { minX: 0.0, maxX: 1.9, minZ: -10.6, maxZ: -10.42 },
  // Toilet East wall (starts at Z = -12.65 so locker/toilet alcove is open from Pantry corridor)
  { minX: 1.82, maxX: 1.96, minZ: -15.0, maxZ: -12.65 },
  // Toilet South wall with grey door OPEN at X: 0.85..1.65
  { minX: 0.0, maxX: 0.85, minZ: -12.74, maxZ: -12.56 },
  { minX: 1.65, maxX: 1.96, minZ: -12.74, maxZ: -12.56 },

  // Compact 4-step black metal staircase & top landing guardrails (maxZ=-9.68 keeps cz=-9.40 open)
  { minX: 2.82, maxX: 2.9, minZ: -11.72, maxZ: -9.68 }, // West rail (keeps X: 2.90..3.68 open)
  { minX: 3.68, maxX: 3.76, minZ: -10.75, maxZ: -9.68 }, // East rail/wall along stair run
  { minX: 2.82, maxX: 3.76, minZ: -11.78, maxZ: -11.66 }, // North landing parapet (behind fridge)

  // ---- #09-32 Major Furniture (Photo-Accurate & Wide Central Floor) ----
  // Product / Purchase / IT desk cluster (North-South 1.35m W x 2.50m D at 3.6, -1.65)
  { minX: 2.9, maxX: 4.3, minZ: -2.93, maxZ: -0.37 },
  // White photocopier, black shelf & Lyreco stack parked directly against Accounts & HR orange exterior wall
  { minX: 5.54, maxX: 6.24, minZ: -2.42, maxZ: -0.18 },
  // Standing brass sales gong & bell mounted flush on protruding X = 0.75 grass wall
  { minX: 0.76, maxX: 1.04, minZ: -4.55, maxZ: -3.72 },
  // Marketing 3-desk row aligned with tall black cabinet & staircase (X: 2.85..3.59, Z: -5.45..-7.95)
  { minX: 2.84, maxX: 3.6, minZ: -7.96, maxZ: -5.44 },
  // Tall black shelving cabinet immediately South of staircase foot (X: 2.94..3.54, Z: -7.95..-9.05)
  { minX: 2.92, maxX: 3.56, minZ: -9.06, maxZ: -7.94 },
  // South low dark-wood credenza + stacked lime stools, return table & orange cart (shifted East)
  { minX: 4.42, maxX: 6.4, minZ: -5.34, maxZ: -4.74 },
  { minX: 4.94, maxX: 6.38, minZ: -6.28, maxZ: -5.3 },
  // Marketing/Drafter 6-seater shifted East (X: 5.03..6.29, Z: -6.30..-9.20)
  { minX: 5.0, maxX: 6.32, minZ: -9.22, maxZ: -6.28 },
  // Low wooden cabinet + grey/pink stools tucked flush against CNY-knot North partition wall
  { minX: 4.68, maxX: 6.48, minZ: -10.7, maxZ: -10.24 },
  // Operations Team 10-seater block (5.10m x 1.30m), 3 wooden cabinets, & SO printer desk
  { minX: 5.52, maxX: 10.68, minZ: -13.68, maxZ: -12.32 },
  { minX: 3.76, maxX: 4.18, minZ: -14.95, maxZ: -11.95 },
  { minX: 5.08, maxX: 5.78, minZ: -11.4, maxZ: -10.82 },
  // Accounts & HR 6-seater cluster (shifted North for comfortable South clearance), West cabinets & NW corner
  { minX: 8.2, maxX: 10.5, minZ: -2.64, maxZ: -1.4 },
  { minX: 6.4, maxX: 6.92, minZ: -3.56, maxZ: -0.2 },
  // Lady Boss rotated N-S Desk & East cutaway shelving
  { minX: 9.08, maxX: 9.96, minZ: -6.92, maxZ: -5.24 },
  { minX: 10.98, maxX: 11.45, minZ: -7.3, maxZ: -4.9 },
  // Boss rotated N-S Desk & East cutaway shelving
  { minX: 8.92, maxX: 9.84, minZ: -10.05, maxZ: -8.25 },
  { minX: 10.96, maxX: 11.45, minZ: -10.45, maxZ: -7.85 },
  // Recessed Tea Room armchair + table + jug & North shelf/blind stand (keeps cx = 1.40 open)
  { minX: 0.08, maxX: 1.12, minZ: -9.12, maxZ: -7.55 },
  { minX: 0.08, maxX: 1.15, minZ: -10.4, maxZ: -9.98 },
  // 6x3 Black-and-white locker bank back-to-back with Tea Room partition facing grey toilet door
  { minX: 0.06, maxX: 1.9, minZ: -11.04, maxZ: -10.58 },
  // Pantry black Toshiba fridge directly behind staircase, countertop, & Happie water dispenser
  { minX: 2.98, maxX: 3.66, minZ: -12.5, maxZ: -11.78 },
  { minX: 3.04, maxX: 3.66, minZ: -14.88, maxZ: -12.6 },
  { minX: 1.88, maxX: 2.2, minZ: -13.24, maxZ: -12.86 },

  // ---- Exterior Islands ----
  // Giant Hypermarket aisles, butcher counter, POS lane, trolleys
  { minX: -10.95, maxX: -7.65, minZ: 4.2, maxZ: 4.9 },
  { minX: -10.95, maxX: -7.65, minZ: 6.1, maxZ: 6.8 },
  { minX: -12.05, maxX: -9.65, minZ: 2.3, maxZ: 3.2 },
  { minX: -6.4, maxX: -5.3, minZ: 5.05, maxZ: 7.35 },
  { minX: -6.5, maxX: -5.25, minZ: 2.7, maxZ: 3.4 },
  // Sales Counter booth + displays
  { minX: -15.2, maxX: -13.3, minZ: -3.95, maxZ: -3.15 },
  { minX: -16.25, maxX: -12.4, minZ: -5.75, maxZ: -5.35 },
  // Warehouse workbench, pallet/rack, crate
  { minX: -12.05, maxX: -9.15, minZ: -12.4, maxZ: -11.3 },
  { minX: -13.45, maxX: -12.1, minZ: -10.95, maxZ: -9.75 },
  { minX: -8.95, maxX: -7.75, minZ: -11.15, maxZ: -10.15 },
  // Reno Jobsite ladder, paint buckets, tile stack
  { minX: -21.65, maxX: -20.75, minZ: -6.6, maxZ: -5.7 },
  { minX: -23.85, maxX: -22.9, minZ: -3.75, maxZ: -3.05 },
  { minX: -24.5, maxX: -23.7, minZ: -6.05, maxZ: -5.25 },
];

export function isPointInWalkRects(x: number, z: number): boolean {
  for (const r of WALK_RECTS) {
    if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
      return true;
    }
  }
  return false;
}

export function isWalkable(
  x: number,
  z: number,
  radius = 0.22,
  phase?: HostPhase,
): boolean {
  // Center must be inside a walkable slab, and keep slight edge clearance
  if (!isPointInWalkRects(x, z)) return false;
  if (phase && isPointLockedByPhase(phase, x, z)) return false;

  for (const b of OBSTACLES) {
    if (
      x > b.minX - radius &&
      x < b.maxX + radius &&
      z > b.minZ - radius &&
      z < b.maxZ + radius
    ) {
      return false;
    }
  }
  return true;
}

/** Axis-separated sliding collision for silky smooth WASD / Arrow movement */
export function moveWithSlide(
  x: number,
  z: number,
  dx: number,
  dz: number,
  radius = 0.22,
  phase?: HostPhase,
): [number, number] {
  let nx = x;
  let nz = z;
  if (isWalkable(nx + dx, nz, radius, phase)) {
    nx += dx;
  }
  if (isWalkable(nx, nz + dz, radius, phase)) {
    nz += dz;
  }
  return [nx, nz];
}

// ------------------------------------------------------------------
// FAST 2D A* PATHFINDING GRID (cellSize = 0.40 m)
// ------------------------------------------------------------------
const GRID_MIN_X = -26.0;
const GRID_MAX_X = 12.4;
const GRID_MIN_Z = -15.6;
const GRID_MAX_Z = 9.6;
const CELL = 0.4;
const COLS = Math.ceil((GRID_MAX_X - GRID_MIN_X) / CELL);
const ROWS = Math.ceil((GRID_MAX_Z - GRID_MIN_Z) / CELL);

let walkGrid: Uint8Array | null = null;

function ensureGrid(): Uint8Array {
  if (walkGrid) return walkGrid;
  walkGrid = new Uint8Array(COLS * ROWS);
  for (let r = 0; r < ROWS; r++) {
    const cz = GRID_MIN_Z + (r + 0.5) * CELL;
    for (let c = 0; c < COLS; c++) {
      const cx = GRID_MIN_X + (c + 0.5) * CELL;
      walkGrid[r * COLS + c] = isWalkable(cx, cz, 0.2) ? 1 : 0;
    }
  }
  return walkGrid;
}

function toGrid(x: number, z: number): [number, number] {
  const c = Math.max(0, Math.min(COLS - 1, Math.floor((x - GRID_MIN_X) / CELL)));
  const r = Math.max(0, Math.min(ROWS - 1, Math.floor((z - GRID_MIN_Z) / CELL)));
  return [c, r];
}

function toWorld(c: number, r: number): [number, number] {
  return [GRID_MIN_X + (c + 0.5) * CELL, GRID_MIN_Z + (r + 0.5) * CELL];
}

function isCellOpenForPhase(grid: Uint8Array, c: number, r: number, phase?: HostPhase): boolean {
  if (grid[r * COLS + c] !== 1) return false;
  if (!phase || phase === 'FREE_ROAM' || phase === 'ACT2_FULL_SOP') return true;
  const [wx, wz] = toWorld(c, r);
  return !isPointLockedByPhase(phase, wx, wz);
}

function findNearestWalkableCell(
  grid: Uint8Array,
  c0: number,
  r0: number,
  maxRadiusCells = 6,
  phase?: HostPhase,
): [number, number] | null {
  if (isCellOpenForPhase(grid, c0, r0, phase)) return [c0, r0];
  let bestDistSq = Infinity;
  let best: [number, number] | null = null;
  for (let rad = 1; rad <= maxRadiusCells; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
        const nc = c0 + dc;
        const nr = r0 + dr;
        if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
        if (isCellOpenForPhase(grid, nc, nr, phase)) {
          const dSq = dr * dr + dc * dc;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            best = [nc, nr];
          }
        }
      }
    }
    if (best) return best;
  }
  return best;
}

function hasLineOfSight(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  phase?: HostPhase,
): boolean {
  const dist = Math.hypot(bx - ax, bz - az);
  const steps = Math.ceil(dist / 0.2);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isWalkable(ax + (bx - ax) * t, az + (bz - az) * t, 0.2, phase)) {
      return false;
    }
  }
  return true;
}

const DIRS: Array<[number, number, number]> = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.4142],
  [1, -1, 1.4142],
  [-1, 1, 1.4142],
  [-1, -1, 1.4142],
];

/**
 * Finds a clean, string-pulled walkable path from (startX, startZ) to (goalX, goalZ).
 * Snaps clicks slightly inside walls/furniture to the nearest walkable tile.
 */
export function findPath(
  startX: number,
  startZ: number,
  goalX: number,
  goalZ: number,
  phase?: HostPhase,
): Array<[number, number]> {
  if (phase && isPointLockedByPhase(phase, goalX, goalZ)) return [];

  const grid = ensureGrid();
  const [scRaw, srRaw] = toGrid(startX, startZ);
  const [gcRaw, grRaw] = toGrid(goalX, goalZ);

  const startCell = findNearestWalkableCell(grid, scRaw, srRaw, 6, phase);
  const goalCell = findNearestWalkableCell(grid, gcRaw, grRaw, 6, phase);
  if (!startCell || !goalCell) return [];

  const [sc, sr] = startCell;
  const [gc, gr] = goalCell;
  if (sc === gc && sr === gr) {
    return [isWalkable(goalX, goalZ, 0.2, phase) ? [goalX, goalZ] : toWorld(gc, gr)];
  }

  // Direct line-of-sight shortcut
  const [gxWorld, gzWorld] = isWalkable(goalX, goalZ, 0.2, phase) ? [goalX, goalZ] : toWorld(gc, gr);
  if (hasLineOfSight(startX, startZ, gxWorld, gzWorld, phase)) {
    return [[gxWorld, gzWorld]];
  }

  const total = COLS * ROWS;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  const startIdx = sr * COLS + sc;
  const goalIdx = gr * COLS + gc;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(gc - sc, gr - sr);

  const open: number[] = [startIdx];
  inOpen[startIdx] = 1;

  let found = false;
  let iterations = 0;
  while (open.length > 0 && iterations < 5500) {
    iterations++;
    let bestPos = 0;
    let current = open[0];
    let bestF = fScore[current];
    for (let i = 1; i < open.length; i++) {
      const idx = open[i];
      if (fScore[idx] < bestF) {
        bestF = fScore[idx];
        current = idx;
        bestPos = i;
      }
    }

    if (current === goalIdx) {
      found = true;
      break;
    }

    open[bestPos] = open[open.length - 1];
    open.pop();
    inOpen[current] = 0;
    closed[current] = 1;

    const cc = current % COLS;
    const cr = (current - cc) / COLS;

    for (const [dc, dr, cost] of DIRS) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const nIdx = nr * COLS + nc;
      if (closed[nIdx] || !isCellOpenForPhase(grid, nc, nr, phase)) continue;
      // Prevent diagonal corner cutting through walls
      if (dc !== 0 && dr !== 0) {
        if (
          !isCellOpenForPhase(grid, nc, cr, phase) ||
          !isCellOpenForPhase(grid, cc, nr, phase)
        ) {
          continue;
        }
      }

      const tentativeG = gScore[current] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(gc - nc, gr - nr);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (!found) return [];

  // Reconstruct raw grid path
  const raw: Array<[number, number]> = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    const cc = cur % COLS;
    const cr = (cur - cc) / COLS;
    raw.push(toWorld(cc, cr));
    cur = cameFrom[cur];
  }
  raw.reverse();
  if (raw.length > 0 && isWalkable(goalX, goalZ, 0.2, phase)) {
    raw[raw.length - 1] = [goalX, goalZ];
  }

  // String-pull to smooth out zig-zags
  if (raw.length <= 2) return raw;
  const smoothed: Array<[number, number]> = [];
  let anchorX = startX;
  let anchorZ = startZ;
  let i = 0;
  while (i < raw.length) {
    let furthest = i;
    for (let j = raw.length - 1; j > i; j--) {
      if (hasLineOfSight(anchorX, anchorZ, raw[j][0], raw[j][1], phase)) {
        furthest = j;
        break;
      }
    }
    smoothed.push(raw[furthest]);
    anchorX = raw[furthest][0];
    anchorZ = raw[furthest][1];
    i = furthest + 1;
  }

  return smoothed;
}

