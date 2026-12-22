import type { ZoneDef, ZoneId } from './types';

export const PLAYER_SPAWN: [number, number] = [1.05, -3.25];

export const ZONES: ZoneDef[] = [
  {
    id: 'entrance',
    label: 'Entrance & Staircase',
    subtitle: 'T-Space @ Tampines #09-32',
    badgeColor: '#3B7A28',
    focusPos: [-0.85, -3.12],
    bounds: { minX: -1.64, maxX: 0.25, minZ: -6.4, maxZ: 0.2 },
  },
  {
    id: 'product_it',
    label: 'Product / Purchase / IT',
    subtitle: 'Intern & Part-Time Corner',
    badgeColor: '#E67E22',
    focusPos: [1.85, -2.45],
    bounds: { minX: 0.0, maxX: 6.32, minZ: -3.72, maxZ: 0.0 },
  },
  {
    id: 'central_marketing',
    label: 'Marketing & Drafter',
    subtitle: '#09-32 Central Open Floor',
    badgeColor: '#FB8C00',
    focusPos: [2.48, -6.55],
    bounds: { minX: 0.0, maxX: 7.37, minZ: -10.75, maxZ: -3.72 },
  },
  {
    id: 'operations',
    label: 'Operations Team',
    subtitle: 'Print SOs (2–3 Days Out)',
    badgeColor: '#FB8C00',
    sopTag: 'SOP Step 2',
    focusPos: [4.55, -11.55],
    bounds: { minX: 3.7, maxX: 11.5, minZ: -15.0, maxZ: -10.75 },
  },
  {
    id: 'accounts_hr',
    label: 'Accounts & HR',
    subtitle: 'Deposit, Synergix & Invoice',
    badgeColor: '#0E8A72',
    sopTag: 'SOP Steps 3 & 6',
    focusPos: [7.55, -2.95],
    bounds: { minX: 6.32, maxX: 11.5, minZ: -3.61, maxZ: 0.0 },
  },
  {
    id: 'lady_boss',
    label: 'Lady Boss Room',
    subtitle: '#09-32 Executive Suite',
    badgeColor: '#E67E22',
    focusPos: [8.35, -5.3],
    bounds: { minX: 7.92, maxX: 11.5, minZ: -7.55, maxZ: -4.55 },
  },
  {
    id: 'boss',
    label: 'Boss Room',
    subtitle: '#09-32 Executive Suite',
    badgeColor: '#8B5A32',
    focusPos: [8.15, -8.3],
    bounds: { minX: 7.37, maxX: 11.5, minZ: -10.75, maxZ: -7.55 },
  },
  {
    id: 'tea_room',
    label: 'Storage / Tea Room',
    subtitle: '#09-32 Lounge & Stairs',
    badgeColor: '#5D646B',
    focusPos: [2.15, -9.25],
    bounds: { minX: 0.0, maxX: 3.7, minZ: -10.55, maxZ: -7.2 },
  },
  {
    id: 'pantry_toilet',
    label: 'Pantry & Toilet',
    subtitle: 'Fridge, Happie & 6×3 Lockers',
    badgeColor: '#2C7A4B',
    focusPos: [2.25, -12.2],
    bounds: { minX: 0.0, maxX: 3.7, minZ: -15.0, maxZ: -10.55 },
  },
  {
    id: 'giant',
    label: 'Giant Hypermarket @ Tampines',
    subtitle: 'Warm-Up Mental Model',
    badgeColor: '#2E7D32',
    sopTag: 'Act 1',
    focusPos: [-8.0, 3.3],
    bounds: { minX: -12.5, maxX: -4.5, minZ: 2.0, maxZ: 9.0 },
    isExterior: true,
  },
  {
    id: 'sales_counter',
    label: 'Sales / Field Counter',
    subtitle: 'Create Sales Order & Drawings',
    badgeColor: '#FB8C00',
    sopTag: 'SOP Step 1',
    focusPos: [-12.7, -3.2],
    bounds: { minX: -17.0, maxX: -11.5, minZ: -6.0, maxZ: -1.0 },
    isExterior: true,
  },
  {
    id: 'warehouse',
    label: 'Warehouse / Production',
    subtitle: 'Work Order & Fabrication',
    badgeColor: '#D97706',
    sopTag: 'SOP Step 4',
    focusPos: [-9.2, -10.2],
    bounds: { minX: -14.0, maxX: -7.0, minZ: -14.5, maxZ: -8.5 },
    isExterior: true,
  },
  {
    id: 'reno_jobsite',
    label: 'Reno Jobsite (HDB Unit)',
    subtitle: 'Install & WhatsApp e-DO',
    badgeColor: '#25D366',
    sopTag: 'SOP Step 5',
    focusPos: [-20.5, -4.5],
    bounds: { minX: -25.0, maxX: -19.0, minZ: -7.5, maxZ: -2.0 },
    isExterior: true,
  },
  {
    id: 'walkway',
    label: 'Exterior Walkway',
    subtitle: 'T-Space Skybridge Hub',
    badgeColor: '#4D5560',
    focusPos: [-8.0, -3.2],
    bounds: { minX: -19.2, maxX: -1.64, minZ: -8.6, maxZ: 2.2 },
    isExterior: true,
  },
];

const ZONE_MAP = new Map<ZoneId, ZoneDef>(ZONES.map((z) => [z.id, z]));

export function getZoneById(id: ZoneId): ZoneDef | undefined {
  return ZONE_MAP.get(id);
}

/**
 * Returns the most specific zone containing (x, z).
 * Specific interior rooms and islands are checked before the walkway fallback.
 */
export function getZoneAt(x: number, z: number): ZoneDef | null {
  for (const zone of ZONES) {
    if (zone.id === 'walkway') continue;
    const { minX, maxX, minZ, maxZ } = zone.bounds;
    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
      return zone;
    }
  }

  const walkway = ZONE_MAP.get('walkway');
  if (walkway) {
    const { minX, maxX, minZ, maxZ } = walkway.bounds;
    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
      return walkway;
    }
  }

  return null;
}

export const QUICK_JUMP_INTERIOR_IDS: ZoneId[] = [
  'entrance',
  'product_it',
  'central_marketing',
  'operations',
  'accounts_hr',
  'lady_boss',
  'boss',
  'tea_room',
  'pantry_toilet',
];

export const QUICK_JUMP_EXTERIOR_IDS: ZoneId[] = [
  'giant',
  'sales_counter',
  'warehouse',
  'reno_jobsite',
];
