import * as THREE from 'three';
import {
  createFloorDecal,
  createNpcAvatar,
  createStationBeacon,
  type StationBeaconHandle,
} from './buildAvatar';
import {
  addBox,
  addDeskSurface,
  addDioramaPlinth,
  addMonitor,
  addOfficeChair,
  addOrangeCart,
  addPlasticStool,
  addPottedPlant,
  addWallFrame,
  addWallSegment,
} from './helpers';
import type { MaterialPalette } from './materials';
import {
  createCalligraphyTexture,
  createExitSignTexture,
  createGentleReminderTexture,
  createLegateGlassDecalTexture,
  createLegateOrangeDecalTexture,
  createLyrecoBoxTexture,
  createPetraArtworkTexture,
  createShipPaintingTexture,
  createVacantSignTexture,
} from './textures';
import type { AnimatedHook, SopStationId } from './types';
import { MEZZANINE_HEIGHT, STAIR_BOUNDS } from './walkable';

export interface BuiltWorldPart {
  group: THREE.Group;
  animate: AnimatedHook[];
  beacons: Partial<Record<SopStationId, StationBeaconHandle>>;
}

export function buildOffice(materials: MaterialPalette): BuiltWorldPart {
  const group = new THREE.Group();
  group.name = 'legate-office-09-32';
  const animate: AnimatedHook[] = [];
  const beacons: Partial<Record<SopStationId, StationBeaconHandle>> = {};

  // Shared custom textured materials (textures disposed via materials.registry)
  const exitMat = new THREE.MeshBasicMaterial({ map: createExitSignTexture(materials.registry) });
  const glassDecalMat = new THREE.MeshBasicMaterial({
    map: createLegateGlassDecalTexture(materials.registry),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const orangeDecalMat = new THREE.MeshBasicMaterial({
    map: createLegateOrangeDecalTexture(materials.registry),
  });
  const lyrecoMat = new THREE.MeshLambertMaterial({
    map: createLyrecoBoxTexture(materials.registry),
  });
  const shipArtMat = new THREE.MeshLambertMaterial({
    map: createShipPaintingTexture(materials.registry),
  });
  const petraArtMat = new THREE.MeshLambertMaterial({
    map: createPetraArtworkTexture(materials.registry),
  });
  const calligraphyMat = new THREE.MeshLambertMaterial({
    map: createCalligraphyTexture(materials.registry),
  });
  const reminderMat = new THREE.MeshBasicMaterial({
    map: createGentleReminderTexture(materials.registry),
  });
  const vacantMat = new THREE.MeshBasicMaterial({
    map: createVacantSignTexture(materials.registry),
    transparent: true,
  });

  // ------------------------------------------------------------------
  // BASE DIORAMA PLINTH & FLOOR ZONES (y = 0.00, overlays y = 0.008)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, 0.0, 11.5, -15.0, 0.0, materials.vinylFloor, 0.72);

  // Private room dark grey floors (y = 0.008 to prevent z-fighting)
  const addFloorOverlay = (
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    mat: THREE.Material,
  ) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX, maxZ - minZ), mat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set((minX + maxX) * 0.5, 0.008, (minZ + maxZ) * 0.5);
    group.add(plane);
  };
  // Accounts & HR
  addFloorOverlay(6.32, 11.5, -3.61, 0.0, materials.darkFloor);
  // Lady Boss Room
  addFloorOverlay(7.92, 11.5, -7.55, -4.55, materials.darkFloor);
  // Boss Room
  addFloorOverlay(7.37, 11.5, -10.75, -7.55, materials.darkFloor);
  // Pantry & Toilet tile floor
  addFloorOverlay(0.0, 3.05, -15.0, -10.55, materials.pantryTileFloor);

  // Subtle floor zone trim near bottom of slim black metal staircase
  addBox(group, 1.05, 0.015, 0.14, materials.orangeAccent, 3.605, 0.012, -7.85);

  // Architectural floor decals (y = 0.014) keeping mid-air completely uncluttered for 30 avatars
  group.add(
    createFloorDecal(materials, '#09-32', 'Entrance', '#3B7A28', 0.95, -3.12, 1.65, 0),
    createFloorDecal(materials, 'Product / IT', undefined, '#E67E22', 3.4, -2.95, 1.85, 0),
    createFloorDecal(materials, 'Marketing', 'Central Floor', '#FB8C00', 3.55, -6.2, 2.05, 0),
    createFloorDecal(materials, 'Accounts & HR', 'Steps 3 & 6 • Synergix', '#0E8A72', 7.25, -4.1, 2.4, 0),
    createFloorDecal(materials, 'Lady Boss', undefined, '#E67E22', 8.95, -5.05, 1.65, 0),
    createFloorDecal(materials, 'Boss Room', undefined, '#8B5A32', 8.45, -8.1, 1.75, 0),
    createFloorDecal(materials, 'Tea Room', 'Pantry ↑', '#5D646B', 2.35, -7.45, 1.55, 0),
  );

  // ------------------------------------------------------------------
  // EXTERIOR CUTAWAY & FULL-HEIGHT PERIMETER WALLS (H = 2.6 or 0.6)
  // ------------------------------------------------------------------
  const WALL_H = 2.6;
  const CUT_H = 0.6;
  const T = 0.14;

  // South exterior cutaway wall (Z = 0, X: 0..11.5) — 0.6m cutaway for unobstructed SE camera!
  addWallSegment(group, 0, 0, 11.5, 0, CUT_H, T, materials.wallWhite);
  addWallSegment(group, 0.45, 0.02, 4.35, 0.02, 0.34, 0.03, orangeDecalMat, 0.16);
  addWallSegment(group, 6.75, 0.02, 11.1, 0.02, 0.34, 0.03, orangeDecalMat, 0.16);

  // Ground-level East exterior cutaway wall (X = 11.5, Z: 0..-10.75) — stops cleanly at mezzanine step-up
  addWallSegment(group, 11.5, 0, 11.5, -10.75, CUT_H, T, materials.wallWhite);
  addWallSegment(group, 0, 0, 11.5, 0, 0.05, T + 0.04, materials.slatePlinth, CUT_H);
  addWallSegment(group, 11.5, 0, 11.5, -10.75, 0.05, T + 0.04, materials.slatePlinth, CUT_H);

  // Solid architectural podium base supporting elevated Operations mezzanine (world y: 0..1.90)
  addBox(group, 8.45, MEZZANINE_HEIGHT - 0.1, 4.25, materials.slateSide, 7.275, (MEZZANINE_HEIGHT - 0.1) * 0.5, -12.875);
  addWallSegment(group, 3.05, -10.75, 4.2, -10.75, MEZZANINE_HEIGHT, T, materials.wallWhite);

  // North wall of Pantry & Toilet (Z = -15.0, X: 0..3.05) with tall Pantry window
  addWallSegment(group, 0, -15.0, 2.05, -15.0, WALL_H, T, materials.wallWhite);
  addWallSegment(group, 2.05, -15.0, 3.05, -15.0, 0.85, T, materials.wallWhite);
  addWallSegment(group, 2.05, -15.0, 3.05, -15.0, 1.45, 0.04, materials.clearGlass, 0.85);
  addWallSegment(group, 2.05, -15.0, 3.05, -15.0, 0.3, T, materials.wallWhite, 2.3);
  addBox(group, 0.06, 1.5, 0.1, materials.blackMetal, 2.08, 1.6, -15.0);
  addBox(group, 0.06, 1.5, 0.1, materials.blackMetal, 3.02, 1.6, -15.0);

  // ------------------------------------------------------------------
  // 1. ENTRANCE, STAIRCASE & SIGNATURE GRASS WALL (X: -1.64..0.00)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -1.64, 0.0, -4.2, -2.0, materials.concreteWalkway, 0.72);
  for (let s = 0; s < 5; s++) {
    const stepY = -0.14 * (s + 1);
    const stepZSouth = -1.8 + s * 0.38;
    addBox(group, 1.58, 0.14, 0.38, materials.concreteWalkway, -0.82, stepY - 0.07, stepZSouth);
    addBox(group, 1.58, 0.03, 0.07, materials.plantGreen, -0.82, stepY + 0.005, stepZSouth + 0.15);

    const stepZNorth = -4.4 - s * 0.38;
    addBox(group, 1.58, 0.14, 0.38, materials.concreteWalkway, -0.82, stepY - 0.07, stepZNorth);
    addBox(group, 1.58, 0.03, 0.07, materials.plantGreen, -0.82, stepY + 0.005, stepZNorth - 0.15);
  }
  // Black shoe rack outside entrance
  addBox(group, 0.35, 0.92, 0.85, materials.blackMetal, -1.35, 0.46, -2.28);
  addBox(group, 0.37, 0.04, 0.82, materials.slateSide, -1.35, 0.62, -2.28);
  addBox(group, 0.37, 0.04, 0.82, materials.slateSide, -1.35, 0.36, -2.28);

  // Signature Artificial Green Grass Wall along West interior wall (doorway Z: -2.57..-3.67)
  addWallSegment(group, 0, 0, 0, -2.57, WALL_H, T, materials.grassWall);
  addWallSegment(group, 0, -3.67, 0, -7.2, WALL_H, T, materials.grassWall);
  addWallSegment(group, 0, -2.57, 0, -3.67, 0.5, T, materials.grassWall, 2.1);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.1, 0, -2.57);
  doorPivot.rotation.y = 0.22;
  addBox(doorPivot, 0.06, 2.08, 1.06, materials.greyDoor, 0, 1.04, 0.53);
  addBox(doorPivot, 0.12, 0.04, 0.18, materials.chrome, 0.04, 1.02, 0.92);
  addBox(doorPivot, 0.08, 0.45, 0.14, materials.slateSide, 0, 1.25, 0.82);
  group.add(doorPivot);

  addBox(group, 0.1, 0.24, 0.62, materials.blackMetal, 0.08, 2.28, -3.12);
  const exitFaceIn = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), exitMat);
  exitFaceIn.rotation.y = Math.PI / 2;
  exitFaceIn.position.set(0.135, 2.28, -3.12);
  const exitFaceOut = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), exitMat);
  exitFaceOut.rotation.y = -Math.PI / 2;
  exitFaceOut.position.set(0.025, 2.28, -3.12);
  group.add(exitFaceIn, exitFaceOut);

  // ------------------------------------------------------------------
  // 2. PRODUCT / PURCHASE / IT (Decluttered ~15% smaller for 30 players)
  // ------------------------------------------------------------------
  addWallSegment(group, 4.83, 0, 4.83, -2.35, 1.45, T, materials.orangeAccent);

  // 6-seater double desk cluster — trimmed to 1.18m W x 2.40m D
  addDeskSurface(group, materials, 2.05, -1.6, 1.18, 2.4, materials.lightWood);
  addBox(group, 0.04, 0.26, 2.3, materials.blackMetal, 2.05, 0.87, -1.6);
  for (let i = 0; i < 3; i++) {
    const mz = -0.9 - i * 0.7;
    addMonitor(group, materials, 1.74, 0.74, mz, -Math.PI / 2);
    addOfficeChair(group, materials, 1.16, mz, Math.PI / 2, materials.blackMetal);
    addMonitor(group, materials, 2.36, 0.74, mz, Math.PI / 2);
    addOfficeChair(group, materials, 2.94, mz, -Math.PI / 2, materials.blackMetal);
  }
  addBox(group, 0.26, 0.26, 0.36, materials.cardboard, 2.05, 0.87, -1.6);

  // Copier, black shelf & 1 tight Lyreco stack tucked flush against orange wall
  addBox(group, 0.62, 0.92, 0.56, materials.whiteLocker, 4.42, 0.46, -0.58);
  addBox(group, 0.58, 0.14, 0.52, materials.slateSide, 4.42, 0.98, -0.58);
  addBox(group, 0.48, 0.08, 0.38, materials.whiteFurniture, 4.42, 1.09, -0.58);
  addBox(group, 0.34, 0.82, 0.4, materials.blackMetal, 4.46, 0.41, -1.25);
  for (let layer = 0; layer < 3; layer++) {
    addBox(group, 0.38, 0.24, 0.3, lyrecoMat, 4.42, 0.12 + layer * 0.24, -1.92);
  }

  // Orange rolling cart tucked flush in South corner East of orange wall
  addOrangeCart(group, materials, 5.14, -0.45, 0);

  // ------------------------------------------------------------------
  // 3. CENTRAL OPEN FLOOR — MARKETING & DRAFTER (Wide boulevards!)
  // ------------------------------------------------------------------
  // Marketing 3-desk single row — trimmed to 0.72m W x 2.20m D
  addDeskSurface(group, materials, 1.45, -5.6, 0.72, 2.2, materials.lightWood);
  addBox(group, 0.04, 0.4, 0.7, materials.whiteFurniture, 1.11, 0.94, -4.9);
  addBox(group, 0.04, 0.4, 0.7, materials.blackMetal, 1.11, 0.94, -5.6);
  addBox(group, 0.04, 0.4, 0.7, materials.limeStool, 1.11, 0.94, -6.3);
  for (const dz of [-4.9, -5.6, -6.3]) {
    addMonitor(group, materials, 1.3, 0.74, dz, Math.PI * 0.5);
    addOfficeChair(group, materials, 2.02, dz, -Math.PI * 0.5, materials.blackMetal);
  }

  // Marketing/Drafter 6-seater double desk cluster — trimmed to 1.24m W x 2.18m D
  addDeskSurface(group, materials, 5.58, -8.35, 1.24, 2.18, materials.lightWood);
  addBox(group, 0.04, 0.32, 2.08, materials.giantYellow, 5.58, 0.9, -8.35);
  for (let i = 0; i < 3; i++) {
    const dz = -7.67 - i * 0.68;
    addMonitor(group, materials, 5.24, 0.74, dz, -Math.PI / 2);
    addOfficeChair(group, materials, 4.72, dz, Math.PI / 2, materials.blackMetal);
    addMonitor(group, materials, 5.92, 0.74, dz, Math.PI / 2);
    addOfficeChair(group, materials, 6.44, dz, -Math.PI / 2, materials.blackMetal);
  }
  addBox(group, 0.32, 0.3, 0.34, materials.cardboard, 5.8, 0.89, -7.45);
  addBox(group, 0.28, 0.24, 0.28, materials.cardboard, 5.32, 0.86, -7.45);

  // Slim low credenza tucked flush against Lady Boss frosted glass wall
  addBox(group, 0.42, 0.62, 1.15, materials.mediumWood, 7.62, 0.31, -6.65);
  addBox(group, 0.46, 0.04, 1.19, materials.darkDesk, 7.62, 0.64, -6.65);
  addBox(group, 0.26, 0.22, 0.34, lyrecoMat, 7.62, 0.75, -6.45);

  // Stacked Lime-Green, Grey & Pink Stools tucked flush against North partition wall
  for (let s = 0; s < 5; s++) {
    addPlasticStool(group, 4.55, s * 0.09, -10.35, materials.limeStool);
  }
  addPlasticStool(group, 4.95, 0, -10.42, materials.greyStool);
  addPlasticStool(group, 5.32, 0, -10.42, materials.pinkStool);

  addPottedPlant(group, materials, 7.12, -7.5, 1.0);

  // North partition wall behind Central Floor with 3 Red CNY Knots
  addWallSegment(group, 4.2, -10.75, 7.37, -10.75, WALL_H, T, materials.wallWhite);
  addWallSegment(group, 4.2, -10.75, 11.5, -10.75, 0.05, T + 0.04, materials.slatePlinth, WALL_H);
  const knotOffsets: Array<[number, number]> = [
    [5.15, 1.72],
    [5.8, 2.02],
    [6.45, 1.72],
  ];
  for (const [kx, ky] of knotOffsets) {
    const knot = new THREE.Group();
    knot.position.set(kx, ky, -10.64);
    const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.04), materials.cnyRed);
    diamond.rotation.z = Math.PI / 4;
    const center = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.055), materials.gold);
    center.rotation.z = Math.PI / 4;
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.36, 8), materials.cnyRed);
    tassel.position.y = -0.36;
    const stringTop = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.02), materials.cnyRed);
    stringTop.position.y = 0.25;
    knot.add(diamond, center, tassel, stringTop);
    group.add(knot);
  }

  // ------------------------------------------------------------------
  // 3B. SLIM BLACK METAL STAIRCASE (1.05m wide, X: 3.08..4.13, Z: -7.85 -> -10.75)
  // ------------------------------------------------------------------
  const stairCenterX = (STAIR_BOUNDS.minX + STAIR_BOUNDS.maxX) * 0.5;
  const stairRun = STAIR_BOUNDS.bottomZ - STAIR_BOUNDS.topZ;
  const stairLen = Math.hypot(stairRun, MEZZANINE_HEIGHT);
  const stairSlopeAngle = Math.atan2(MEZZANINE_HEIGHT, stairRun);
  const stairMidZ = (STAIR_BOUNDS.bottomZ + STAIR_BOUNDS.topZ) * 0.5;
  const stairMidY = MEZZANINE_HEIGHT * 0.5;

  const stepCount = 10;
  const stepRise = MEZZANINE_HEIGHT / stepCount;
  const stepRun = stairRun / stepCount;
  for (let i = 0; i < stepCount; i++) {
    const stepTopY = (i + 1) * stepRise;
    const stepZ = STAIR_BOUNDS.bottomZ - (i + 0.5) * stepRun;
    addBox(group, 0.94, 0.055, stepRun - 0.01, materials.blackMetal, stairCenterX, stepTopY - 0.0275, stepZ);
    addBox(group, 0.86, 0.012, stepRun * 0.68, materials.slateSide, stairCenterX, stepTopY + 0.002, stepZ);
  }

  const railHeight = 0.88;
  for (const sx of [STAIR_BOUNDS.minX + 0.035, STAIR_BOUNDS.maxX - 0.035]) {
    const stringer = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.17, stairLen),
      materials.blackMetal,
    );
    stringer.position.set(sx, stairMidY - 0.06, stairMidZ);
    stringer.rotation.x = stairSlopeAngle;
    group.add(stringer);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, stairLen + 0.08),
      materials.blackMetal,
    );
    rail.position.set(sx, stairMidY + railHeight, stairMidZ);
    rail.rotation.x = stairSlopeAngle;
    group.add(rail);

    for (let b = 0; b <= 3; b++) {
      const t = b / 3;
      const bz = STAIR_BOUNDS.bottomZ - t * stairRun;
      const by = t * MEZZANINE_HEIGHT;
      addBox(group, 0.04, railHeight, 0.04, materials.blackMetal, sx, by + railHeight * 0.5, bz);
    }

    for (const lz of [-9.6, -10.65]) {
      const t = (STAIR_BOUNDS.bottomZ - lz) / stairRun;
      const supportH = t * MEZZANINE_HEIGHT;
      addBox(group, 0.065, supportH, 0.065, materials.blackMetal, sx, supportH * 0.5, lz);
    }
  }
  addBox(group, 0.12, 0.92, 0.08, materials.blackMetal, 4.16, MEZZANINE_HEIGHT + 0.46, -10.75);

  // ------------------------------------------------------------------
  // 4. OPERATIONS TEAM MEZZANINE (y = 2.0m) [SOP STEP 2]
  // ------------------------------------------------------------------
  addWallSegment(group, 3.05, -10.75, 3.05, -15.0, MEZZANINE_HEIGHT + WALL_H, T, materials.wallWhite);
  addWallSegment(group, 7.37, -10.75, 11.5, -10.75, WALL_H, T, materials.wallWhite);

  const opsMezz = new THREE.Group();
  opsMezz.name = 'operations-mezzanine';
  opsMezz.position.y = MEZZANINE_HEIGHT;
  group.add(opsMezz);

  addBox(opsMezz, 8.45, 0.2, 4.25, materials.slateSide, 7.275, -0.11, -12.875);
  const opsFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.45, 4.25), materials.vinylFloor);
  opsFloor.rotation.x = -Math.PI / 2;
  opsFloor.position.set(7.275, 0, -12.875);
  opsMezz.add(opsFloor);

  // Flat architectural floor decal inside mezzanine
  opsMezz.add(
    createFloorDecal(materials, 'Operations', 'Step 2 • Print SO', '#FB8C00', 7.35, -11.35, 2.55, 0, 0.014),
  );

  addWallSegment(opsMezz, 11.5, -10.75, 11.5, -15.0, CUT_H, T, materials.wallWhite);
  addWallSegment(opsMezz, 11.5, -10.75, 11.5, -15.0, 0.05, T + 0.04, materials.slatePlinth, CUT_H);

  addWallSegment(opsMezz, 3.05, -15.0, 11.5, -15.0, 0.72, T, materials.wallWhite);
  addWallSegment(opsMezz, 3.05, -15.0, 11.5, -15.0, 1.56, 0.04, materials.clearGlass, 0.72);
  addWallSegment(opsMezz, 3.05, -15.0, 11.5, -15.0, 0.32, T, materials.wallWhite, 2.28);
  for (let mx = 3.05; mx <= 11.51; mx += 1.4) {
    addBox(opsMezz, 0.06, 1.62, 0.1, materials.blackMetal, mx, 1.5, -15.0);
  }
  addBox(opsMezz, 8.45, 0.06, 0.1, materials.blackMetal, 7.275, 0.72, -15.0);
  addBox(opsMezz, 8.45, 0.06, 0.1, materials.blackMetal, 7.275, 2.28, -15.0);

  // Elevated AC Ledge
  addBox(opsMezz, 8.45, 0.36, 1.25, materials.slateSide, 7.275, -0.19, -15.625);
  const acFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.45, 1.25), materials.concreteWalkway);
  acFloor.rotation.x = -Math.PI / 2;
  acFloor.position.set(7.275, 0, -15.625);
  opsMezz.add(acFloor);
  addWallSegment(opsMezz, 3.05, -16.25, 11.5, -16.25, 0.25, 0.12, materials.walkwayCurb);
  for (let i = 0; i < 4; i++) {
    const ux = 4.2 + i * 1.9;
    addBox(opsMezz, 0.92, 0.72, 0.42, materials.whiteLocker, ux, 0.36, -15.65);
    const fan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.05, 12),
      materials.blackMetal,
    );
    fan.rotation.x = Math.PI / 2;
    fan.position.set(ux - 0.14, 0.38, -15.42);
    opsMezz.add(fan);
    addBox(opsMezz, 0.08, 0.45, 0.08, materials.chrome, ux + 0.3, 0.3, -15.4);
  }

  // 3 Wooden Cabinets
  for (const cz of [-12.15, -13.38, -14.55]) {
    addBox(opsMezz, 0.38, 1.22, 1.12, materials.mediumWood, 3.3, 0.61, cz);
    addBox(opsMezz, 0.4, 0.04, 1.14, materials.darkDesk, 3.3, 1.23, cz);
    addBox(opsMezz, 0.03, 0.18, 0.03, materials.blackMetal, 3.5, 0.85, cz - 0.1);
    addBox(opsMezz, 0.03, 0.18, 0.03, materials.blackMetal, 3.5, 0.85, cz + 0.1);
  }

  // Central 10-seater desk block — trimmed ~13% to 5.20m x 1.30m
  addDeskSurface(opsMezz, materials, 7.75, -12.95, 5.2, 1.3, materials.lightWood);
  addBox(opsMezz, 5.1, 0.26, 0.04, materials.slateSide, 7.75, 0.87, -12.95);

  const opsChairCount = 10;
  const chairSeatGeo = new THREE.BoxGeometry(0.42, 0.07, 0.4);
  const chairBackGeo = new THREE.BoxGeometry(0.38, 0.44, 0.07);
  const chairStemGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.42, 6);
  const instSeats = new THREE.InstancedMesh(chairSeatGeo, materials.blackMetal, opsChairCount);
  const instBacks = new THREE.InstancedMesh(chairBackGeo, materials.blackMetal, opsChairCount);
  const instStems = new THREE.InstancedMesh(chairStemGeo, materials.blackMetal, opsChairCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 5; i++) {
    const ox = 5.75 + i * 1.0;
    addMonitor(opsMezz, materials, ox, 0.74, -13.28, Math.PI);
    addMonitor(opsMezz, materials, ox, 0.74, -12.62, 0);

    dummy.position.set(ox, 0.43, -13.85);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    instSeats.setMatrixAt(i, dummy.matrix);
    dummy.position.set(ox, 0.67, -14.04);
    dummy.updateMatrix();
    instBacks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(ox, 0.21, -13.85);
    dummy.updateMatrix();
    instStems.setMatrixAt(i, dummy.matrix);

    dummy.position.set(ox, 0.43, -12.05);
    dummy.rotation.set(0, Math.PI, 0);
    dummy.updateMatrix();
    instSeats.setMatrixAt(i + 5, dummy.matrix);
    dummy.position.set(ox, 0.67, -11.86);
    dummy.updateMatrix();
    instBacks.setMatrixAt(i + 5, dummy.matrix);
    dummy.position.set(ox, 0.21, -12.05);
    dummy.updateMatrix();
    instStems.setMatrixAt(i + 5, dummy.matrix);
  }
  instSeats.instanceMatrix.needsUpdate = true;
  instBacks.instanceMatrix.needsUpdate = true;
  instStems.instanceMatrix.needsUpdate = true;
  opsMezz.add(instSeats, instBacks, instStems);

  // Strictly 1 key NPC for Operations station
  const opsNpc = createNpcAvatar(materials, 'orange', { seated: true });
  opsNpc.position.set(6.75, 0, -13.85);
  opsMezz.add(opsNpc);

  // Highlighted SO Printer / Dispatch Desk (SOP Step 2)
  addBox(opsMezz, 0.62, 0.68, 0.48, materials.whiteLocker, 5.16, 0.34, -11.1);
  addBox(opsMezz, 0.48, 0.24, 0.38, materials.blackMetal, 5.16, 0.8, -11.1);
  addBox(opsMezz, 0.32, 0.04, 0.26, materials.whiteFurniture, 5.16, 0.94, -11.0);
  const opsBeacon = createStationBeacon(
    materials,
    4.55,
    -11.65,
    0xfb8c00,
    0.72,
    'STEP 2 • PRINT SO',
    '#FB8C00',
  );
  opsMezz.add(opsBeacon.group);
  animate.push(opsBeacon.animate);
  beacons.operations = opsBeacon;

  // ------------------------------------------------------------------
  // 5. ACCOUNTS & HR ROOM [SOP STEPS 3 & 6]
  // ------------------------------------------------------------------
  addWallSegment(group, 6.32, 0, 6.32, -1.91, 1.45, T, materials.wallWhite);
  addWallSegment(group, 7.9, -3.61, 11.5, -3.61, WALL_H, T, materials.wallWhite);

  // 6-seater desk cluster — trimmed ~14% to 2.24m x 1.18m
  addDeskSurface(group, materials, 9.15, -1.78, 2.24, 1.18, materials.lightWood);
  addBox(group, 2.16, 0.22, 0.04, materials.darkDesk, 9.15, 0.85, -1.78);
  for (let i = 0; i < 3; i++) {
    const ax = 8.4 + i * 0.75;
    addMonitor(
      group,
      materials,
      ax,
      0.74,
      -2.06,
      Math.PI,
      i === 0 ? materials.synergixGlow : materials.screenGlow,
    );
    addMonitor(group, materials, ax, 0.74, -1.5, 0);
    addOfficeChair(group, materials, ax, -1.04, Math.PI, materials.blackMetal);
    addOfficeChair(group, materials, ax, -2.52, 0, materials.blackMetal);
  }
  // Strictly 1 key NPC for Accounts & HR
  const accNpc = createNpcAvatar(materials, 'red', { seated: true });
  accNpc.position.set(9.15, 0, -1.04);
  accNpc.rotation.y = Math.PI;
  group.add(accNpc);

  // Tall black-and-wood glass cabinets tucked slightly tighter along North wall
  for (let i = 0; i < 4; i++) {
    const cx = 8.5 + i * 0.82;
    addBox(group, 0.78, 2.15, 0.36, materials.blackMetal, cx, 1.075, -3.36);
    addBox(group, 0.72, 1.98, 0.04, materials.mediumWood, cx, 1.07, -3.17);
    addBox(group, 0.54, 1.72, 0.05, materials.clearGlass, cx, 1.12, -3.14);
    addBox(group, 0.5, 0.22, 0.1, materials.cnyRed, cx, 1.48, -3.26);
    addBox(group, 0.5, 0.22, 0.1, materials.blueJug, cx, 1.12, -3.26);
  }

  // Grey 4-drawer metal filing cabinet + tucked orange cart & lime stool flush against West wall
  addBox(group, 0.52, 1.28, 0.58, materials.greyStool, 6.72, 0.64, -0.42);
  for (let d = 0; d < 4; d++) {
    addBox(group, 0.54, 0.04, 0.16, materials.chrome, 6.72, 0.25 + d * 0.3, -0.42);
  }
  addPlasticStool(group, 6.72, 0, -0.82, materials.limeStool);
  addOrangeCart(group, materials, 6.72, -1.24, 0);

  // Small white shelf with mini green plants
  addBox(group, 0.14, 0.06, 1.1, materials.whiteFurniture, 6.45, 1.18, -0.95);
  for (let p = 0; p < 3; p++) {
    addPottedPlant(group, materials, 6.47, -0.62 - p * 0.32, 0.24, 1.21);
  }

  // Highlighted glowing Synergix Terminal & Invoicing Counter (SOP Steps 3 & 6)
  const accBeacon = createStationBeacon(
    materials,
    8.0,
    -2.85,
    0x0e8a72,
    0.68,
    'ACCOUNTS • SYNERGIX',
    '#0E8A72',
  );
  group.add(accBeacon.group);
  animate.push(accBeacon.animate);
  beacons.accounts_hr = accBeacon;

  // ------------------------------------------------------------------
  // 6. LADY BOSS & BOSS ROOMS (Middle-Right, Frosted Glass Fronts)
  // ------------------------------------------------------------------
  addWallSegment(group, 7.92, -4.55, 11.5, -4.55, 1.35, T, materials.wallWhite);
  addWallSegment(group, 7.37, -7.55, 11.5, -7.55, 1.45, T, materials.wallWhite);

  addWallSegment(group, 7.92, -5.8, 7.92, -7.55, 2.25, 0.05, materials.frostedGlass);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.92, 1.15, -5.8);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.92, 1.15, -7.55);
  addWallSegment(group, 7.92, -4.55, 7.92, -7.55, 0.14, 0.1, materials.wallWhite, 2.25);
  const lbDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.42), glassDecalMat);
  lbDecal.rotation.y = Math.PI / 2;
  lbDecal.position.set(7.96, 1.25, -6.68);
  group.add(lbDecal);

  // Lady Boss Desk — trimmed ~12% to 1.62m x 0.80m (filler NPC removed)
  addDeskSurface(group, materials, 9.65, -6.02, 1.62, 0.8, materials.lightWood);
  addBox(group, 0.78, 0.015, 0.44, materials.blackMetal, 9.65, 0.745, -6.02);
  addBox(group, 0.22, 0.04, 0.3, materials.cnyRed, 9.45, 0.77, -6.04);
  addOfficeChair(group, materials, 9.65, -6.7, 0, materials.orangeAccent, true);
  addOfficeChair(group, materials, 9.24, -5.28, Math.PI, materials.orangeAccent, true);
  addOfficeChair(group, materials, 10.06, -5.28, Math.PI, materials.orangeAccent, true);
  addBox(group, 2.6, 1.85, 0.36, materials.blackMetal, 9.95, 0.925, -7.3);
  addBox(group, 0.75, 0.95, 0.04, materials.mediumWood, 9.1, 0.55, -7.1);
  addBox(group, 0.75, 0.95, 0.04, materials.mediumWood, 10.8, 0.55, -7.1);

  // Boss Room
  addWallSegment(group, 7.37, -8.8, 7.37, -10.75, 2.25, 0.05, materials.frostedGlass);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.37, 1.15, -8.8);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.37, 1.15, -10.75);
  addWallSegment(group, 7.37, -7.55, 7.37, -10.75, 0.14, 0.1, materials.wallWhite, 2.25);
  const bDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.46), glassDecalMat);
  bDecal.rotation.y = Math.PI / 2;
  bDecal.position.set(7.41, 1.25, -9.78);
  group.add(bDecal);

  // Boss Executive Desk — trimmed ~12% to 1.75m x 0.84m
  addDeskSurface(group, materials, 9.45, -9.15, 1.75, 0.84, materials.darkDesk);
  addBox(group, 1.77, 0.05, 0.08, materials.mediumWood, 9.45, 0.72, -8.74);
  addBox(group, 0.32, 0.06, 0.24, materials.whiteFurniture, 9.3, 0.77, -9.15);
  addOfficeChair(group, materials, 9.45, -9.84, 0, materials.cognacLeather, true);
  addOfficeChair(group, materials, 9.0, -8.42, Math.PI, materials.brownLeather, true);
  addOfficeChair(group, materials, 9.9, -8.42, Math.PI, materials.brownLeather, true);
  addBox(group, 2.8, 1.95, 0.38, materials.blackMetal, 9.8, 0.975, -10.48);
  addBox(group, 2.68, 0.05, 0.4, materials.mediumWood, 9.8, 1.95, -10.48);
  addBox(group, 0.16, 0.26, 0.16, materials.gold, 10.6, 1.48, -10.38);
  addWallFrame(group, 0.42, 0.96, materials.darkDesk, calligraphyMat, 8.05, 1.65, -10.64, 0);
  addWallFrame(group, 0.42, 0.96, materials.darkDesk, calligraphyMat, 8.6, 1.65, -10.64, 0);
  addWallFrame(group, 0.78, 0.96, materials.gold, petraArtMat, 10.95, 1.45, -10.64, 0);

  // ------------------------------------------------------------------
  // 7. STORAGE / TEA ROOM, PANTRY & TOILET (X: 0..3.05, Z: -7.2..-15.0)
  // ------------------------------------------------------------------
  addWallSegment(group, 0, -7.2, 0, -10.55, WALL_H, T, materials.wallConcrete);
  addWallSegment(group, 0, -10.55, 0, -15.0, WALL_H, T, materials.wallWhite);
  addWallSegment(group, 0, -10.55, 2.0, -10.55, 1.85, T, materials.wallConcrete);

  addWallFrame(group, 1.18, 0.74, materials.gold, shipArtMat, 0.1, 1.68, -8.85, Math.PI / 2);

  addBox(group, 0.52, 2.25, 0.52, materials.whiteFurniture, 0.36, 1.125, -7.58);
  addBox(group, 0.78, 0.06, 1.24, materials.blackMetal, 1.38, 0.66, -8.8);
  for (const lz of [-8.28, -9.32]) {
    addBox(group, 0.72, 0.64, 0.05, materials.blackMetal, 1.38, 0.32, lz);
  }
  addBox(group, 0.42, 0.04, 0.56, materials.mediumWood, 1.38, 0.71, -8.82);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 10), materials.chrome);
  kettle.position.set(1.42, 0.82, -8.62);
  group.add(kettle);
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.42, 12), materials.blueJug);
  jug.position.set(1.38, 0.21, -7.9);
  const jugNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.08, 10), materials.blueJug);
  jugNeck.position.set(1.38, 0.46, -7.9);
  group.add(jug, jugNeck);
  addBox(group, 0.68, 0.38, 0.68, materials.blackMetal, 0.56, 0.26, -8.8);
  addBox(group, 0.14, 0.62, 0.68, materials.blackMetal, 0.28, 0.48, -8.8);
  addBox(group, 0.82, 1.32, 0.36, materials.whiteFurniture, 0.55, 0.66, -10.22);
  addBox(group, 0.58, 1.62, 0.42, materials.darkDesk, 1.48, 0.81, -10.18);

  // Pantry
  addBox(group, 0.64, 1.82, 0.72, materials.blackMetal, 2.66, 0.91, -11.88);
  const reminder = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.36), reminderMat);
  reminder.rotation.y = -Math.PI / 2;
  reminder.position.set(2.33, 1.35, -11.88);
  const reminderFront = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.36), reminderMat);
  reminderFront.position.set(2.66, 1.35, -11.51);
  group.add(reminder, reminderFront);
  addBox(group, 0.32, 1.12, 0.32, materials.whiteFurniture, 2.22, 0.56, -10.92);
  addBox(group, 0.28, 0.14, 0.04, materials.blackMetal, 2.22, 0.88, -10.74);
  addBox(group, 0.58, 0.86, 1.65, materials.mediumWood, 2.68, 0.43, -13.92);
  addBox(group, 0.62, 0.05, 1.68, materials.whiteFurniture, 2.68, 0.88, -13.92);
  addBox(group, 0.36, 0.26, 0.46, materials.blackMetal, 2.68, 1.03, -13.48);
  addBox(group, 0.28, 0.3, 0.28, materials.blackMetal, 2.68, 1.05, -14.2);

  // Toilet
  addBox(group, 0.44, 1.56, 1.35, materials.blackMetal, 0.3, 0.78, -11.42);
  const lockerDoorGeo = new THREE.BoxGeometry(0.03, 0.42, 0.36);
  const instLockers = new THREE.InstancedMesh(lockerDoorGeo, materials.whiteLocker, 9);
  let li = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      dummy.position.set(0.53, 0.32 + row * 0.48, -10.98 - col * 0.42);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      instLockers.setMatrixAt(li++, dummy.matrix);
    }
  }
  instLockers.instanceMatrix.needsUpdate = true;
  group.add(instLockers);

  addWallSegment(group, 0, -12.65, 1.05, -12.65, 1.75, T, materials.wallWhite);
  addWallSegment(group, 1.85, -12.65, 2.05, -12.65, 1.75, T, materials.wallWhite);
  addWallSegment(group, 2.05, -10.55, 2.05, -15.0, 1.75, T, materials.wallWhite);
  const wcDoor = new THREE.Group();
  wcDoor.position.set(1.05, 0, -12.65);
  wcDoor.rotation.y = 0.72;
  addBox(wcDoor, 0.8, 2.0, 0.05, materials.greyDoor, 0.4, 1.0, 0);
  group.add(wcDoor);
  const vacantSign = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.4), vacantMat);
  vacantSign.position.set(1.94, 1.25, -12.56);
  group.add(vacantSign);
  addBox(group, 0.38, 0.46, 0.22, materials.whiteFurniture, 0.65, 0.45, -14.65);
  addBox(group, 0.36, 0.36, 0.46, materials.whiteFurniture, 0.65, 0.18, -14.32);

  return { group, animate, beacons };
}
