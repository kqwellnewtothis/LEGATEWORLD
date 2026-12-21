import { isPointLockedByPhase } from '../state/sopState';
import type { HostPhase, ObstacleBox, WalkRect } from './types';

export const MEZZANINE_HEIGHT = 2.0;

export const OPS_MEZZ_BOUNDS = {
  minX: 3.05,
  maxX: 11.5,
  minZ: -15.0,
  maxZ: -10.75,
} as const;

export const STAIR_BOUNDS = {
  minX: 3.08,
  maxX: 4.13,
  bottomZ: -7.85,
  topZ: -10.75,
} as const;

/**
 * Returns the walkable floor height Y at world position (x, z):
 * - 2.0 inside the Operations Team mezzanine
 * - Linearly interpolated 0 -> 2.0 along the black metal staircase
 * - 0 everywhere else (ground floor & exterior islands)
 */
export function getFloorHeight(x: number, z: number): number {
  if (
    x >= OPS_MEZZ_BOUNDS.minX &&
    x <= OPS_MEZZ_BOUNDS.maxX &&
    z >= OPS_MEZZ_BOUNDS.minZ &&
    z <= OPS_MEZZ_BOUNDS.maxZ
  ) {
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
  // Entrance doorway bridge (exact cutout Z: -2.57..-3.67)
  { minX: -0.25, maxX: 0.25, minZ: -3.65, maxZ: -2.59 },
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

  // West Grass Wall with Entrance Doorway OPEN at Z: -2.57..-3.67
  { minX: -0.1, maxX: 0.12, minZ: -2.57, maxZ: 0.1 },
  { minX: -0.1, maxX: 0.12, minZ: -15.1, maxZ: -3.67 },

  // ---- Interior Room Partition Walls (doorways open!) ----
  // Product/IT orange accent partition wall (open above Z: -2.35)
  { minX: 4.74, maxX: 4.92, minZ: -2.35, maxZ: 0.0 },
  // Accounts & HR West wall (1.70 m doorway OPEN at Z: -1.91..-3.61)
  { minX: 6.23, maxX: 6.41, minZ: -1.91, maxZ: 0.0 },
  // Accounts & HR North wall (gap OPEN at X: 6.32..7.90)
  { minX: 7.9, maxX: 11.5, minZ: -3.7, maxZ: -3.52 },
  // Lady Boss South wall
  { minX: 7.92, maxX: 11.5, minZ: -4.64, maxZ: -4.46 },
  // Lady Boss West frosted glass (doorway OPEN at Z: -4.8..-5.8)
  { minX: 7.84, maxX: 8.0, minZ: -7.55, maxZ: -5.8 },
  // Shared Boss / Lady Boss wall
  { minX: 7.37, maxX: 11.5, minZ: -7.64, maxZ: -7.46 },
  // Boss West frosted glass (doorway OPEN at Z: -7.8..-8.8)
  { minX: 7.29, maxX: 7.45, minZ: -10.75, maxZ: -8.8 },
  // Operations South wall (slim stair doorway OPEN at X: 3.08..4.13)
  { minX: 4.2, maxX: 11.5, minZ: -10.84, maxZ: -10.66 },
  // Operations West wall (separates Pantry)
  { minX: 2.96, maxX: 3.14, minZ: -15.0, maxZ: -10.75 },
  // Tea Room / Toilet partial wall
  { minX: 0.0, maxX: 2.0, minZ: -10.64, maxZ: -10.46 },
  // Toilet east wall & stall wall (door open at X: 1.05..1.85)
  { minX: 1.96, maxX: 2.14, minZ: -15.0, maxZ: -10.55 },
  { minX: 0.0, maxX: 1.05, minZ: -12.74, maxZ: -12.56 },

  // Slim 1.05m black metal staircase side handrails (keeps X: 3.08..4.13 wide open)
  { minX: 2.98, maxX: 3.08, minZ: -10.75, maxZ: -7.85 },
  { minX: 4.13, maxX: 4.23, minZ: -10.75, maxZ: -7.85 },

  // ---- #09-32 Major Furniture (Trimmed ~12–15% & Props Tucked Flush) ----
  // Product / Purchase / IT desk cluster (1.18m W x 2.40m D)
  { minX: 1.42, maxX: 2.68, minZ: -2.84, maxZ: -0.36 },
  // Copier, black shelf & Lyreco stack tucked flush against orange wall
  { minX: 4.08, maxX: 4.78, minZ: -2.14, maxZ: -0.26 },
  // Orange rolling cart tucked flush on East side of Product/IT orange wall
  { minX: 4.9, maxX: 5.4, minZ: -0.75, maxZ: -0.15 },
  // Central Marketing 3-desk row (0.72m W x 2.20m D)
  { minX: 1.04, maxX: 1.86, minZ: -6.75, maxZ: -4.45 },
  // Central Marketing/Drafter 6-seater (1.24m W x 2.18m D)
  { minX: 4.92, maxX: 6.24, minZ: -9.48, maxZ: -7.22 },
  // Low credenza tucked flush along Lady Boss frosted glass
  { minX: 7.38, maxX: 7.86, minZ: -7.25, maxZ: -6.04 },
  // Stacked stools tucked flush against North partition wall
  { minX: 4.3, maxX: 5.55, minZ: -10.68, maxZ: -10.12 },
  // Operations Team 10-seater block (5.20m x 1.30m), 3 wooden cabinets, & printer desk
  { minX: 5.1, maxX: 10.4, minZ: -13.64, maxZ: -12.26 },
  { minX: 3.08, maxX: 3.5, minZ: -14.95, maxZ: -11.55 },
  { minX: 4.82, maxX: 5.52, minZ: -11.4, maxZ: -10.82 },
  // Accounts & HR 6-seater cluster (2.24m x 1.18m), glass cabinets, filing cabinet + tucked cart/stool
  { minX: 7.98, maxX: 10.32, minZ: -2.41, maxZ: -1.15 },
  { minX: 8.1, maxX: 11.4, minZ: -3.56, maxZ: -3.14 },
  { minX: 6.4, maxX: 7.02, minZ: -1.48, maxZ: -0.12 },
  // Lady Boss Desk (1.62m x 0.80m) & shelving
  { minX: 8.8, maxX: 10.5, minZ: -6.46, maxZ: -5.58 },
  { minX: 8.65, maxX: 11.25, minZ: -7.5, maxZ: -7.08 },
  // Boss Desk (1.75m x 0.84m) & shelving
  { minX: 8.54, maxX: 10.36, minZ: -9.6, maxZ: -8.7 },
  { minX: 8.4, maxX: 11.2, minZ: -10.68, maxZ: -10.26 },
  // Tea Room table, chair, shelf
  { minX: 0.25, maxX: 1.78, minZ: -9.45, maxZ: -8.15 },
  { minX: 0.1, maxX: 0.65, minZ: -7.88, maxZ: -7.28 },
  { minX: 0.12, maxX: 1.82, minZ: -10.48, maxZ: -9.96 },
  // Pantry fridge & countertop
  { minX: 2.34, maxX: 3.0, minZ: -12.26, maxZ: -11.5 },
  { minX: 2.38, maxX: 3.0, minZ: -14.78, maxZ: -13.06 },
  // Toilet lockers
  { minX: 0.08, maxX: 0.56, minZ: -12.12, maxZ: -10.72 },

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

