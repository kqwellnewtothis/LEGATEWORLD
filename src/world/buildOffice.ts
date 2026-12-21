import * as THREE from 'three';
import { createNpcAvatar, createStationBeacon, createWorldLabel } from './buildAvatar';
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
  createLegateGlassDecalTexture,
  createLegateOrangeDecalTexture,
  createLyrecoBoxTexture,
  createGentleReminderTexture,
  createPetraArtworkTexture,
  createShipPaintingTexture,
  createVacantSignTexture,
} from './textures';
import type { AnimatedHook } from './types';
import { MEZZANINE_HEIGHT, STAIR_BOUNDS } from './walkable';

export interface BuiltWorldPart {
  group: THREE.Group;
  animate: AnimatedHook[];
}

export function buildOffice(materials: MaterialPalette): BuiltWorldPart {
  const group = new THREE.Group();
  group.name = 'legate-office-09-32';
  const animate: AnimatedHook[] = [];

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

  // ------------------------------------------------------------------
  // EXTERIOR CUTAWAY & FULL-HEIGHT PERIMETER WALLS (H = 2.6 or 0.6)
  // ------------------------------------------------------------------
  const WALL_H = 2.6;
  const CUT_H = 0.6;
  const T = 0.14;

  // South exterior cutaway wall (Z = 0, X: 0..11.5) — 0.6m cutaway for unobstructed SE camera!
  addWallSegment(group, 0, 0, 11.5, 0, CUT_H, T, materials.wallWhite);
  // Subtle orange Legate window decal bands on South cutaway windows (Product/IT & Accounts)
  addWallSegment(group, 0.45, 0.02, 4.35, 0.02, 0.34, 0.03, orangeDecalMat, 0.16);
  addWallSegment(group, 6.75, 0.02, 11.1, 0.02, 0.34, 0.03, orangeDecalMat, 0.16);

  // Ground-level East exterior cutaway wall (X = 11.5, Z: 0..-10.75) — stops cleanly at mezzanine step-up
  addWallSegment(group, 11.5, 0, 11.5, -10.75, CUT_H, T, materials.wallWhite);
  // Dark window sill cap along ground-level East & South cutaways
  addWallSegment(group, 0, 0, 11.5, 0, 0.05, T + 0.04, materials.slatePlinth, CUT_H);
  addWallSegment(group, 11.5, 0, 11.5, -10.75, 0.05, T + 0.04, materials.slatePlinth, CUT_H);

  // Solid architectural podium base supporting elevated Operations mezzanine (world y: 0..1.90)
  addBox(group, 8.45, MEZZANINE_HEIGHT - 0.1, 4.25, materials.slateSide, 7.275, (MEZZANINE_HEIGHT - 0.1) * 0.5, -12.875);
  // Recessed white fascia wall under the slim stair landing (X: 3.05..4.20, Z: -10.75) so no hollow gap shows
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
  // Landing slab at y = 0 directly outside entrance door
  addDioramaPlinth(group, materials, -1.64, 0.0, -4.2, -2.0, materials.concreteWalkway, 0.72);
  // Staircase flights going down South & North with green stair-nosing accent (matches Photo 1!)
  for (let s = 0; s < 5; s++) {
    const stepY = -0.14 * (s + 1);
    const stepZSouth = -1.8 + s * 0.38;
    addBox(group, 1.58, 0.14, 0.38, materials.concreteWalkway, -0.82, stepY - 0.07, stepZSouth);
    addBox(group, 1.58, 0.03, 0.07, materials.plantGreen, -0.82, stepY + 0.005, stepZSouth + 0.15);

    const stepZNorth = -4.4 - s * 0.38;
    addBox(group, 1.58, 0.14, 0.38, materials.concreteWalkway, -0.82, stepY - 0.07, stepZNorth);
    addBox(group, 1.58, 0.03, 0.07, materials.plantGreen, -0.82, stepY + 0.005, stepZNorth - 0.15);
  }
  // Black shoe rack outside entrance (Photo 1 right side)
  addBox(group, 0.35, 0.92, 0.85, materials.blackMetal, -1.35, 0.46, -2.28);
  addBox(group, 0.37, 0.04, 0.82, materials.slateSide, -1.35, 0.62, -2.28);
  addBox(group, 0.37, 0.04, 0.82, materials.slateSide, -1.35, 0.36, -2.28);

  // Signature Artificial Green Grass Wall along West interior wall (X = 0, Z: 0..-7.20)
  // Doorway cutout strictly open at Z: -2.57 to -3.67 (1.10 m wide)
  addWallSegment(group, 0, 0, 0, -2.57, WALL_H, T, materials.grassWall);
  addWallSegment(group, 0, -3.67, 0, -7.2, WALL_H, T, materials.grassWall);
  // Lintel above entrance doorway
  addWallSegment(group, 0, -2.57, 0, -3.67, 0.5, T, materials.grassWall, 2.1);

  // Grey entrance door swung gently back toward South grass wall to keep Product/IT chairs clear
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.1, 0, -2.57);
  doorPivot.rotation.y = 0.22;
  addBox(doorPivot, 0.06, 2.08, 1.06, materials.greyDoor, 0, 1.04, 0.53);
  addBox(doorPivot, 0.12, 0.04, 0.18, materials.chrome, 0.04, 1.02, 0.92);
  addBox(doorPivot, 0.08, 0.45, 0.14, materials.slateSide, 0, 1.25, 0.82); // small vision slit
  group.add(doorPivot);

  // Glowing green EXIT sign above entrance door (both sides visible)
  addBox(group, 0.1, 0.24, 0.62, materials.blackMetal, 0.08, 2.28, -3.12);
  const exitFaceIn = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), exitMat);
  exitFaceIn.rotation.y = Math.PI / 2;
  exitFaceIn.position.set(0.135, 2.28, -3.12);
  const exitFaceOut = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), exitMat);
  exitFaceOut.rotation.y = -Math.PI / 2;
  exitFaceOut.position.set(0.025, 2.28, -3.12);
  group.add(exitFaceIn, exitFaceOut);

  // ------------------------------------------------------------------
  // 2. PRODUCT / PURCHASE / IT / INTERN / PART-TIME (X: 0..4.83, Z: 0..-3.72)
  // ------------------------------------------------------------------
  // Bright orange accent wall on East side of zone (cutaway 1.45m so desks stay visible)
  addWallSegment(group, 4.83, 0, 4.83, -2.35, 1.45, T, materials.orangeAccent);

  // 6-seater double desk cluster — rotated 90° North-South (1.38m W x 2.80m D)
  addDeskSurface(group, materials, 2.15, -1.68, 1.38, 2.8, materials.lightWood);
  // Subtle North-South center divider
  addBox(group, 0.04, 0.28, 2.7, materials.blackMetal, 2.15, 0.88, -1.68);
  // 6 monitors & 6 chairs facing each other across the N-S divider
  for (let i = 0; i < 3; i++) {
    const mz = -0.83 - i * 0.85;
    // West side: chair faces East (+PI/2), monitor screen faces West (-PI/2) toward chair
    addMonitor(group, materials, 1.82, 0.74, mz, -Math.PI / 2);
    addOfficeChair(group, materials, 1.06, mz, Math.PI / 2, materials.blackMetal);
    // East side: chair faces West (-PI/2), monitor screen faces East (+PI/2) toward chair
    addMonitor(group, materials, 2.48, 0.74, mz, Math.PI / 2);
    addOfficeChair(group, materials, 3.24, mz, -Math.PI / 2, materials.blackMetal);
  }
  // 3 NPC colleagues in red & orange Legate polo shirts (Photo 1!)
  const pNpc1 = createNpcAvatar(materials, 'red', { seated: true });
  pNpc1.position.set(1.06, 0, -0.83);
  pNpc1.rotation.y = Math.PI / 2;
  const pNpc2 = createNpcAvatar(materials, 'red', { seated: true });
  pNpc2.position.set(3.24, 0, -1.68);
  pNpc2.rotation.y = -Math.PI / 2;
  const pNpc3 = createNpcAvatar(materials, 'orange');
  pNpc3.position.set(2.55, 0, -3.32);
  pNpc3.rotation.y = 0;
  group.add(pNpc1, pNpc2, pNpc3);

  // Office photocopier/printer beside orange wall
  addBox(group, 0.68, 0.92, 0.62, materials.whiteLocker, 4.32, 0.46, -0.65);
  addBox(group, 0.64, 0.14, 0.58, materials.slateSide, 4.32, 0.98, -0.65);
  addBox(group, 0.52, 0.08, 0.42, materials.whiteFurniture, 4.32, 1.09, -0.65);
  // Black rolling shelf/speaker next to copier
  addBox(group, 0.36, 0.82, 0.42, materials.blackMetal, 4.32, 0.41, -1.42);

  // Stacked blue-and-white Lyreco A4 paper boxes in front of orange wall (2 columns of 3 boxes)
  for (const bx of [3.85, 4.32]) {
    for (let layer = 0; layer < 3; layer++) {
      addBox(group, 0.38, 0.24, 0.3, lyrecoMat, bx, 0.12 + layer * 0.24, -2.18);
    }
  }
  // Small supply box centered on desk
  addBox(group, 0.28, 0.3, 0.42, materials.cardboard, 2.15, 0.89, -1.68);

  // ------------------------------------------------------------------
  // 3. CENTRAL OPEN FLOOR — MARKETING & DRAFTER (X: 0..7.37, Z: -3.72..-10.75)
  // ------------------------------------------------------------------
  // Marketing 3-desk single row — shifted East away from grass wall (0.85m W x 2.55m D)
  addDeskSurface(group, materials, 1.55, -5.65, 0.85, 2.55, materials.lightWood);
  // Privacy divider screens along West edge (white, black, lime-green accents matching Photo 2!)
  addBox(group, 0.04, 0.42, 0.81, materials.whiteFurniture, 1.15, 0.95, -4.82);
  addBox(group, 0.04, 0.42, 0.81, materials.blackMetal, 1.15, 0.95, -5.65);
  addBox(group, 0.04, 0.42, 0.81, materials.limeStool, 1.15, 0.95, -6.48);
  for (const dz of [-4.82, -5.65, -6.48]) {
    addMonitor(group, materials, 1.4, 0.74, dz, Math.PI * 0.5);
    addOfficeChair(group, materials, 2.22, dz, -Math.PI * 0.5, materials.blackMetal);
  }

  // Marketing/Drafter 6-seater double desk cluster — moved North across from Boss's room (1.45m W x 2.55m D)
  addDeskSurface(group, materials, 5.55, -8.35, 1.45, 2.55, materials.lightWood);
  addBox(group, 0.04, 0.34, 2.45, materials.giantYellow, 5.55, 0.91, -8.35);
  for (let i = 0; i < 3; i++) {
    const dz = -7.55 - i * 0.8;
    // West side: chair faces East (+PI/2), monitor screen faces West (-PI/2) toward chair
    addMonitor(group, materials, 5.18, 0.74, dz, -Math.PI / 2);
    addOfficeChair(group, materials, 4.58, dz, Math.PI / 2, materials.blackMetal);
    // East side: chair faces West (-PI/2), monitor screen faces East (+PI/2) toward chair
    addMonitor(group, materials, 5.92, 0.74, dz, Math.PI / 2);
    addOfficeChair(group, materials, 6.52, dz, -Math.PI / 2, materials.blackMetal);
  }
  // Cardboard boxes tucked neatly on South end of Drafter cluster (no overhang)
  addBox(group, 0.4, 0.38, 0.42, materials.cardboard, 5.82, 0.93, -7.32);
  addBox(group, 0.34, 0.3, 0.34, materials.cardboard, 5.26, 0.89, -7.3);

  // Low dark wood credenza + Lyreco box neatly along Lady Boss frosted glass wall (clear of doors & desks)
  addBox(group, 0.54, 0.62, 1.3, materials.mediumWood, 7.52, 0.31, -6.65);
  addBox(group, 0.58, 0.04, 1.34, materials.darkDesk, 7.52, 0.64, -6.65);
  addBox(group, 0.28, 0.24, 0.38, lyrecoMat, 7.52, 0.76, -6.42);
  addOrangeCart(group, materials, 5.4, -5.95, 0.2);

  // Stacked Lime-Green Plastic Stools Easter Egg (clear of slim stair approach)
  for (let s = 0; s < 5; s++) {
    addPlasticStool(group, 4.62, s * 0.09, -5.85, materials.limeStool);
  }
  addPlasticStool(group, 4.22, 0, -5.72, materials.greyStool);
  addPlasticStool(group, 4.0, 0, -5.48, materials.pinkStool);

  // Potted green plant beside frosted glass pillar of Boss/Lady Boss
  addPottedPlant(group, materials, 7.1, -7.5, 1.05);

  // North partition wall behind Central Floor (Z = -10.75, X: 4.20..7.37) with 3 Red CNY Knots!
  // Also forms the 0.60m cutaway South parapet for the elevated Operations mezzanine (y = 2.0..2.6)!
  addWallSegment(group, 4.2, -10.75, 7.37, -10.75, WALL_H, T, materials.wallWhite);
  addWallSegment(group, 4.2, -10.75, 11.5, -10.75, 0.05, T + 0.04, materials.slatePlinth, WALL_H);
  const knotOffsets: Array<[number, number]> = [
    [5.15, 1.72],
    [5.8, 2.02], // middle one higher (Photo 2!)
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
  // 3B. SLIM BLACK METAL STAIRCASE (1.05m wide, X: 3.08..4.13, Z: -7.85 -> -10.75, y: 0 -> 2.0)
  // ------------------------------------------------------------------
  const stairCenterX = (STAIR_BOUNDS.minX + STAIR_BOUNDS.maxX) * 0.5; // 3.605
  const stairRun = STAIR_BOUNDS.bottomZ - STAIR_BOUNDS.topZ; // 2.90
  const stairLen = Math.hypot(stairRun, MEZZANINE_HEIGHT);
  const stairSlopeAngle = Math.atan2(MEZZANINE_HEIGHT, stairRun); // +X rotation tilts -Z UP to +Y
  const stairMidZ = (STAIR_BOUNDS.bottomZ + STAIR_BOUNDS.topZ) * 0.5; // -9.30
  const stairMidY = MEZZANINE_HEIGHT * 0.5; // 1.0

  // 10 crisp slim black metal steps with subtle slate anti-slip tread caps
  const stepCount = 10;
  const stepRise = MEZZANINE_HEIGHT / stepCount;
  const stepRun = stairRun / stepCount;
  for (let i = 0; i < stepCount; i++) {
    const stepTopY = (i + 1) * stepRise;
    const stepZ = STAIR_BOUNDS.bottomZ - (i + 0.5) * stepRun;
    addBox(group, 0.94, 0.055, stepRun - 0.01, materials.blackMetal, stairCenterX, stepTopY - 0.0275, stepZ);
    addBox(group, 0.86, 0.012, stepRun * 0.68, materials.slateSide, stairCenterX, stepTopY + 0.002, stepZ);
  }

  // 2 angled black metal side stringers + 2 angled handrails + balusters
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

    // 4 upright balusters connecting stringer to handrail
    for (let b = 0; b <= 3; b++) {
      const t = b / 3;
      const bz = STAIR_BOUNDS.bottomZ - t * stairRun;
      const by = t * MEZZANINE_HEIGHT;
      addBox(group, 0.04, railHeight, 0.04, materials.blackMetal, sx, by + railHeight * 0.5, bz);
    }

    // Vertical structural support legs down to ground y = 0
    for (const lz of [-9.6, -10.65]) {
      const t = (STAIR_BOUNDS.bottomZ - lz) / stairRun;
      const supportH = t * MEZZANINE_HEIGHT;
      addBox(group, 0.065, supportH, 0.065, materials.blackMetal, sx, supportH * 0.5, lz);
    }
  }
  // Short top landing handrail post linking East rail cleanly into Operations South parapet
  addBox(group, 0.12, 0.92, 0.08, materials.blackMetal, 4.16, MEZZANINE_HEIGHT + 0.46, -10.75);

  // ------------------------------------------------------------------
  // 4. OPERATIONS TEAM MEZZANINE (X: 3.05..11.50, Z: -10.75..-15.00, y = 2.0m) [SOP STEP 2]
  // ------------------------------------------------------------------
  // Continuous full-height West wall separating Pantry (y = 0) from Operations (y = 2.0..4.6)
  addWallSegment(group, 3.05, -10.75, 3.05, -15.0, MEZZANINE_HEIGHT + WALL_H, T, materials.wallWhite);
  // Continuous South wall separating Boss Room (y = 0..2.6) from Operations mezzanine (y = 2.0..2.6 parapet)
  addWallSegment(group, 7.37, -10.75, 11.5, -10.75, WALL_H, T, materials.wallWhite);

  const opsMezz = new THREE.Group();
  opsMezz.name = 'operations-mezzanine';
  opsMezz.position.y = MEZZANINE_HEIGHT;
  group.add(opsMezz);

  // Mezzanine floor slab (local y = -0.11) + crisp vinyl floor surface (local y = 0.00)
  addBox(opsMezz, 8.45, 0.2, 4.25, materials.slateSide, 7.275, -0.11, -12.875);
  const opsFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.45, 4.25), materials.vinylFloor);
  opsFloor.rotation.x = -Math.PI / 2;
  opsFloor.position.set(7.275, 0, -12.875);
  opsMezz.add(opsFloor);

  // East cutaway parapet wall above mezzanine (local y: 0..0.6)
  addWallSegment(opsMezz, 11.5, -10.75, 11.5, -15.0, CUT_H, T, materials.wallWhite);
  addWallSegment(opsMezz, 11.5, -10.75, 11.5, -15.0, 0.05, T + 0.04, materials.slatePlinth, CUT_H);

  // North wall of Operations Team (Z = -15.0, X: 3.05..11.5) with full-length windows facing AC ledge
  addWallSegment(opsMezz, 3.05, -15.0, 11.5, -15.0, 0.72, T, materials.wallWhite);
  addWallSegment(opsMezz, 3.05, -15.0, 11.5, -15.0, 1.56, 0.04, materials.clearGlass, 0.72);
  addWallSegment(opsMezz, 3.05, -15.0, 11.5, -15.0, 0.32, T, materials.wallWhite, 2.28);
  for (let mx = 3.05; mx <= 11.51; mx += 1.4) {
    addBox(opsMezz, 0.06, 1.62, 0.1, materials.blackMetal, mx, 1.5, -15.0);
  }
  addBox(opsMezz, 8.45, 0.06, 0.1, materials.blackMetal, 7.275, 0.72, -15.0);
  addBox(opsMezz, 8.45, 0.06, 0.1, materials.blackMetal, 7.275, 2.28, -15.0);

  // Elevated AC Ledge outside Operations Team (no mid-air ground drop shadow)
  addBox(opsMezz, 8.45, 0.36, 1.25, materials.slateSide, 7.275, -0.19, -15.625);
  const acFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.45, 1.25), materials.concreteWalkway);
  acFloor.rotation.x = -Math.PI / 2;
  acFloor.position.set(7.275, 0, -15.625);
  opsMezz.add(acFloor);
  addWallSegment(opsMezz, 3.05, -16.25, 11.5, -16.25, 0.25, 0.12, materials.walkwayCurb);
  // 4 AC outdoor condenser units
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

  // 3 Wooden Cabinets (slimmer 0.38m deep & shifted North for generous slim-stair landing)
  const cabZs = [-12.15, -13.38, -14.55];
  for (const cz of cabZs) {
    addBox(opsMezz, 0.38, 1.22, 1.12, materials.mediumWood, 3.3, 0.61, cz);
    addBox(opsMezz, 0.4, 0.04, 1.14, materials.darkDesk, 3.3, 1.23, cz);
    addBox(opsMezz, 0.03, 0.18, 0.03, materials.blackMetal, 3.5, 0.85, cz - 0.1);
    addBox(opsMezz, 0.03, 0.18, 0.03, materials.blackMetal, 3.5, 0.85, cz + 0.1);
  }

  // Central 10-seater desk block (A1-A5 top row, A6-A10 bottom row: 6.00m x 1.50m)
  addDeskSurface(opsMezz, materials, 7.65, -12.9, 6.0, 1.5, materials.lightWood);
  addBox(opsMezz, 5.9, 0.28, 0.04, materials.slateSide, 7.65, 0.88, -12.9);

  // Instanced chairs & monitors (every monitor faces its seated chair!)
  const opsChairCount = 10;
  const chairSeatGeo = new THREE.BoxGeometry(0.46, 0.08, 0.44);
  const chairBackGeo = new THREE.BoxGeometry(0.42, 0.48, 0.08);
  const chairStemGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.44, 6);
  const instSeats = new THREE.InstancedMesh(chairSeatGeo, materials.blackMetal, opsChairCount);
  const instBacks = new THREE.InstancedMesh(chairBackGeo, materials.blackMetal, opsChairCount);
  const instStems = new THREE.InstancedMesh(chairStemGeo, materials.blackMetal, opsChairCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 5; i++) {
    const ox = 5.25 + i * 1.2;
    // A1-A5 North monitors face North (Math.PI) toward North chairs at Z=-13.92
    addMonitor(opsMezz, materials, ox, 0.74, -13.28, Math.PI);
    // A6-A10 South monitors face South (0) toward South chairs at Z=-11.88
    addMonitor(opsMezz, materials, ox, 0.74, -12.52, 0);

    // Top row A1-A5
    dummy.position.set(ox, 0.44, -13.92);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    instSeats.setMatrixAt(i, dummy.matrix);
    dummy.position.set(ox, 0.7, -14.13);
    dummy.updateMatrix();
    instBacks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(ox, 0.22, -13.92);
    dummy.updateMatrix();
    instStems.setMatrixAt(i, dummy.matrix);

    // Bottom row A6-A10
    dummy.position.set(ox, 0.44, -11.88);
    dummy.rotation.set(0, Math.PI, 0);
    dummy.updateMatrix();
    instSeats.setMatrixAt(i + 5, dummy.matrix);
    dummy.position.set(ox, 0.7, -11.67);
    dummy.updateMatrix();
    instBacks.setMatrixAt(i + 5, dummy.matrix);
    dummy.position.set(ox, 0.22, -11.88);
    dummy.updateMatrix();
    instStems.setMatrixAt(i + 5, dummy.matrix);
  }
  instSeats.instanceMatrix.needsUpdate = true;
  instBacks.instanceMatrix.needsUpdate = true;
  instStems.instanceMatrix.needsUpdate = true;
  opsMezz.add(instSeats, instBacks, instStems);

  // 2 Ops NPCs on mezzanine
  const opsNpc1 = createNpcAvatar(materials, 'orange', { seated: true });
  opsNpc1.position.set(6.45, 0, -13.92);
  const opsNpc2 = createNpcAvatar(materials, 'red', { seated: true });
  opsNpc2.position.set(8.85, 0, -11.88);
  opsNpc2.rotation.y = Math.PI;
  opsMezz.add(opsNpc1, opsNpc2);

  // Highlighted SO Printer / Dispatch Desk (SOP Step 2) clear of stair exit
  addBox(opsMezz, 0.62, 0.68, 0.48, materials.whiteLocker, 5.16, 0.34, -11.1);
  addBox(opsMezz, 0.48, 0.24, 0.38, materials.blackMetal, 5.16, 0.8, -11.1);
  addBox(opsMezz, 0.32, 0.04, 0.26, materials.whiteFurniture, 5.16, 0.94, -11.0);
  const opsBeacon = createStationBeacon(4.55, -11.65, 0xfb8c00, 0.72);
  opsMezz.add(opsBeacon.group);
  animate.push(opsBeacon.animate);
  opsMezz.add(
    createWorldLabel(materials, '2 • Operations Team', 'Print SO (2–3 Days)', '#FB8C00', 7.3, 3.25, -13.2, 0.82),
  );

  // ------------------------------------------------------------------
  // 5. ACCOUNTS & HR ROOM (X: 6.32..11.50, Z: 0..-3.61) [SOP STEPS 3 & 6]
  // ------------------------------------------------------------------
  // West cutaway wall (Z: 0..-1.91, leaves open 1.70 m doorway at Z: -1.91..-3.61!)
  addWallSegment(group, 6.32, 0, 6.32, -1.91, 1.45, T, materials.wallWhite);
  // North full wall behind glass cabinets (X: 7.90..11.50)
  addWallSegment(group, 7.9, -3.61, 11.5, -3.61, WALL_H, T, materials.wallWhite);

  // 6-seater desk cluster inside Accounts & HR
  addDeskSurface(group, materials, 8.9, -1.78, 2.6, 1.38, materials.lightWood);
  addBox(group, 2.5, 0.22, 0.04, materials.darkDesk, 8.9, 0.85, -1.78);
  for (let i = 0; i < 3; i++) {
    const ax = 8.05 + i * 0.85;
    // North monitors face North (Math.PI) toward North chairs at Z=-2.62
    addMonitor(
      group,
      materials,
      ax,
      0.74,
      -2.08,
      Math.PI,
      i === 0 ? materials.synergixGlow : materials.screenGlow,
    );
    // South monitors face South (0) toward South chairs at Z=-0.94
    addMonitor(group, materials, ax, 0.74, -1.48, 0);
    addOfficeChair(group, materials, ax, -0.94, Math.PI, materials.blackMetal);
    addOfficeChair(group, materials, ax, -2.62, 0, materials.blackMetal);
  }
  const accNpc = createNpcAvatar(materials, 'red', { seated: true });
  accNpc.position.set(8.9, 0, -0.94);
  accNpc.rotation.y = Math.PI;
  group.add(accNpc);

  // Tall black-and-wood glass cabinets along North wall (4 bays matching WhatsApp Photo 3)
  for (let i = 0; i < 4; i++) {
    const cx = 8.5 + i * 0.82;
    addBox(group, 0.78, 2.15, 0.42, materials.blackMetal, cx, 1.075, -3.32);
    addBox(group, 0.72, 1.98, 0.04, materials.mediumWood, cx, 1.07, -3.1);
    addBox(group, 0.54, 1.72, 0.05, materials.clearGlass, cx, 1.12, -3.07);
    // Tiny binder rows peeking inside glass cabinet
    addBox(group, 0.5, 0.22, 0.1, materials.cnyRed, cx, 1.48, -3.2);
    addBox(group, 0.5, 0.22, 0.1, materials.blueJug, cx, 1.12, -3.2);
  }

  // Grey 4-drawer metal filing cabinet (South-West corner)
  addBox(group, 0.54, 1.28, 0.62, materials.greyStool, 6.72, 0.64, -0.45);
  for (let d = 0; d < 4; d++) {
    addBox(group, 0.56, 0.04, 0.18, materials.chrome, 6.72, 0.25 + d * 0.3, -0.45);
  }

  // Orange rolling document cart right inside entry gap + lime-green stool
  addOrangeCart(group, materials, 6.75, -2.02, -0.2);
  addPlasticStool(group, 7.12, 0, -1.06, materials.limeStool);

  // Small white shelf with mini green plants above desk line on West wall
  addBox(group, 0.14, 0.06, 1.1, materials.whiteFurniture, 6.45, 1.18, -0.95);
  for (let p = 0; p < 3; p++) {
    addPottedPlant(group, materials, 6.47, -0.62 - p * 0.32, 0.24, 1.21);
  }

  // Highlighted glowing Synergix Terminal & Invoicing Counter (SOP Steps 3 & 6)
  const accBeacon = createStationBeacon(8.0, -2.85, 0x0e8a72, 0.68);
  group.add(accBeacon.group);
  animate.push(accBeacon.animate);
  group.add(
    createWorldLabel(materials, '3 & 6 • Accounts & HR', 'Synergix & Invoice', '#0E8A72', 9.0, 2.95, -1.7, 0.8),
  );

  // ------------------------------------------------------------------
  // 6. LADY BOSS & BOSS ROOMS (Middle-Right, Frosted Glass Fronts)
  // ------------------------------------------------------------------
  // Lady Boss Room (X: 7.92..11.50, Z: -4.55..-7.55)
  addWallSegment(group, 7.92, -4.55, 11.5, -4.55, 1.35, T, materials.wallWhite);
  // Shared partition between Lady Boss and Boss (cutaway 1.45m so both interiors stay readable)
  addWallSegment(group, 7.37, -7.55, 11.5, -7.55, 1.45, T, materials.wallWhite);

  // Frosted glass front for Lady Boss (X = 7.92, doorway open at Z: -4.8..-5.8!)
  addWallSegment(group, 7.92, -5.8, 7.92, -7.55, 2.25, 0.05, materials.frostedGlass);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.92, 1.15, -5.8);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.92, 1.15, -7.55);
  addWallSegment(group, 7.92, -4.55, 7.92, -7.55, 0.14, 0.1, materials.wallWhite, 2.25);
  const lbDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.42), glassDecalMat);
  lbDecal.rotation.y = Math.PI / 2;
  lbDecal.position.set(7.96, 1.25, -6.68);
  group.add(lbDecal);

  // Lady Boss Desk (light wood), black desk mat, red binder & 3 bright orange executive chairs!
  addDeskSurface(group, materials, 9.65, -6.02, 1.85, 0.92, materials.lightWood);
  addBox(group, 0.85, 0.015, 0.48, materials.blackMetal, 9.65, 0.745, -6.02);
  addBox(group, 0.24, 0.04, 0.32, materials.cnyRed, 9.45, 0.77, -6.04);
  addOfficeChair(group, materials, 9.65, -6.78, 0, materials.orangeAccent, true);
  addOfficeChair(group, materials, 9.2, -5.18, Math.PI, materials.orangeAccent, true);
  addOfficeChair(group, materials, 10.1, -5.18, Math.PI, materials.orangeAccent, true);
  // Black-and-wood shelving along North wall of Lady Boss room
  addBox(group, 2.6, 1.85, 0.36, materials.blackMetal, 9.95, 0.925, -7.3);
  addBox(group, 0.75, 0.95, 0.04, materials.mediumWood, 9.1, 0.55, -7.1);
  addBox(group, 0.75, 0.95, 0.04, materials.mediumWood, 10.8, 0.55, -7.1);
  const lbNpc = createNpcAvatar(materials, 'white', { seated: true, hairColor: 0x3b261b });
  lbNpc.position.set(9.65, 0, -6.78);
  group.add(lbNpc);

  // Boss Room (X: 7.37..11.50, Z: -7.55..-10.75)
  // Frosted glass front for Boss (X = 7.37, doorway open at Z: -7.8..-8.8!)
  addWallSegment(group, 7.37, -8.8, 7.37, -10.75, 2.25, 0.05, materials.frostedGlass);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.37, 1.15, -8.8);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.37, 1.15, -10.75);
  addWallSegment(group, 7.37, -7.55, 7.37, -10.75, 0.14, 0.1, materials.wallWhite, 2.25);
  const bDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.46), glassDecalMat);
  bDecal.rotation.y = Math.PI / 2;
  bDecal.position.set(7.41, 1.25, -9.78);
  group.add(bDecal);

  // Boss Executive Desk (dark charcoal with warm wood edge) & 3 brown leather chairs
  addDeskSurface(group, materials, 9.45, -9.15, 2.0, 0.96, materials.darkDesk);
  addBox(group, 2.02, 0.05, 0.08, materials.mediumWood, 9.45, 0.72, -8.68);
  addBox(group, 0.35, 0.06, 0.25, materials.whiteFurniture, 9.3, 0.77, -9.15);
  addOfficeChair(group, materials, 9.45, -9.92, 0, materials.cognacLeather, true);
  addOfficeChair(group, materials, 8.95, -8.32, Math.PI, materials.brownLeather, true);
  addOfficeChair(group, materials, 9.95, -8.32, Math.PI, materials.brownLeather, true);
  // Black-and-wood shelving along North wall of Boss Room
  addBox(group, 2.8, 1.95, 0.38, materials.blackMetal, 9.8, 0.975, -10.48);
  addBox(group, 2.68, 0.05, 0.4, materials.mediumWood, 9.8, 1.95, -10.48);
  addBox(group, 0.16, 0.26, 0.16, materials.gold, 10.6, 1.48, -10.38);
  // Framed Chinese calligraphy scrolls on North wall (facing South/camera)
  addWallFrame(group, 0.42, 0.96, materials.darkDesk, calligraphyMat, 8.05, 1.65, -10.64, 0);
  addWallFrame(group, 0.42, 0.96, materials.darkDesk, calligraphyMat, 8.6, 1.65, -10.64, 0);
  // Framed Petra artwork on Boss partition wall (facing camera)
  addWallFrame(group, 0.78, 0.96, materials.gold, petraArtMat, 10.95, 1.45, -10.64, 0);

  // Subtle room labels for executive rooms
  group.add(
    createWorldLabel(materials, 'Lady Boss', undefined, '#E67E22', 9.75, 2.55, -6.0, 0.56),
    createWorldLabel(materials, 'Boss Room', undefined, '#8B5A32', 9.6, 2.8, -9.3, 0.56),
  );

  // ------------------------------------------------------------------
  // 7. STORAGE / TEA ROOM, PANTRY & TOILET (X: 0..3.05, Z: -7.2..-15.0)
  // ------------------------------------------------------------------
  // Textured concrete-effect West wall for Tea Room (Z: -7.2..-10.55)
  addWallSegment(group, 0, -7.2, 0, -10.55, WALL_H, T, materials.wallConcrete);
  // West wall of Toilet (Z: -10.55..-15.0)
  addWallSegment(group, 0, -10.55, 0, -15.0, WALL_H, T, materials.wallWhite);
  // Partial concrete wall between Tea Room & Toilet (cutaway 1.85m so lockers/fridge peek cleanly)
  addWallSegment(group, 0, -10.55, 2.0, -10.55, 1.85, T, materials.wallConcrete);

  // Gold-framed ship painting on West concrete wall (Photo 5 & 6!)
  addWallFrame(group, 1.18, 0.74, materials.gold, shipArtMat, 0.1, 1.68, -8.85, Math.PI / 2);

  // Tall white corner storage cabinet
  addBox(group, 0.52, 2.25, 0.52, materials.whiteFurniture, 0.36, 1.125, -7.58);
  // Black slatted tea-brewing table + kettle + wooden tea tray + blue water jug
  addBox(group, 0.78, 0.06, 1.24, materials.blackMetal, 1.38, 0.66, -8.8);
  for (const lz of [-8.28, -9.32]) {
    addBox(group, 0.72, 0.64, 0.05, materials.blackMetal, 1.38, 0.32, lz);
  }
  // Kettle & tray
  addBox(group, 0.42, 0.04, 0.56, materials.mediumWood, 1.38, 0.71, -8.82);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 10), materials.chrome);
  kettle.position.set(1.42, 0.82, -8.62);
  group.add(kettle);
  // Blue water jug Easter egg
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.42, 12), materials.blueJug);
  jug.position.set(1.38, 0.21, -7.9);
  const jugNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.08, 10), materials.blueJug);
  jugNeck.position.set(1.38, 0.46, -7.9);
  group.add(jug, jugNeck);
  // Black armchair
  addBox(group, 0.68, 0.38, 0.68, materials.blackMetal, 0.56, 0.26, -8.8);
  addBox(group, 0.14, 0.62, 0.68, materials.blackMetal, 0.28, 0.48, -8.8);
  // White shelf + tall dark blind display stand along North edge of Tea Room
  addBox(group, 0.82, 1.32, 0.36, materials.whiteFurniture, 0.55, 0.66, -10.22);
  addBox(group, 0.58, 1.62, 0.42, materials.darkDesk, 1.48, 0.81, -10.18);

  // PANTRY (X: 2.05..3.05, Z: -10.55..-15.0)
  // Black Toshiba fridge with colorful "GENTLE REMINDER" smiley magnet sign (Photo 4!)
  addBox(group, 0.64, 1.82, 0.72, materials.blackMetal, 2.66, 0.91, -11.88);
  const reminder = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.36), reminderMat);
  reminder.rotation.y = -Math.PI / 2;
  reminder.position.set(2.33, 1.35, -11.88);
  const reminderFront = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.36), reminderMat);
  reminderFront.position.set(2.66, 1.35, -11.51);
  group.add(reminder, reminderFront);
  // White Happie water dispenser (Photo 3 & 4!)
  addBox(group, 0.32, 1.12, 0.32, materials.whiteFurniture, 2.22, 0.56, -10.92);
  addBox(group, 0.28, 0.14, 0.04, materials.blackMetal, 2.22, 0.88, -10.74);
  // Wood lower pantry cabinets & countertop + microwave/air fryer
  addBox(group, 0.58, 0.86, 1.65, materials.mediumWood, 2.68, 0.43, -13.92);
  addBox(group, 0.62, 0.05, 1.68, materials.whiteFurniture, 2.68, 0.88, -13.92);
  addBox(group, 0.36, 0.26, 0.46, materials.blackMetal, 2.68, 1.03, -13.48); // microwave
  addBox(group, 0.28, 0.3, 0.28, materials.blackMetal, 2.68, 1.05, -14.2); // air fryer

  // TOILET (X: 0..2.05, Z: -10.55..-15.0)
  // White metal lockers (InstancedMesh grid of doors!)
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

  // Toilet divider wall + grey door ajar + green VACANT hanger sign (Photo 3!)
  addWallSegment(group, 0, -12.65, 1.05, -12.65, 1.75, T, materials.wallWhite);
  addWallSegment(group, 1.85, -12.65, 2.05, -12.65, 1.75, T, materials.wallWhite);
  addWallSegment(group, 2.05, -10.55, 2.05, -15.0, 1.75, T, materials.wallWhite);
  // Grey toilet door ajar
  const wcDoor = new THREE.Group();
  wcDoor.position.set(1.05, 0, -12.65);
  wcDoor.rotation.y = 0.72;
  addBox(wcDoor, 0.8, 2.0, 0.05, materials.greyDoor, 0.4, 1.0, 0);
  group.add(wcDoor);
  // Green VACANT hanger sign on South-facing wall beside door
  const vacantSign = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.4), vacantMat);
  vacantSign.position.set(1.94, 1.25, -12.56);
  group.add(vacantSign);
  // Low-poly toilet bowl inside
  addBox(group, 0.38, 0.46, 0.22, materials.whiteFurniture, 0.65, 0.45, -14.65);
  addBox(group, 0.36, 0.36, 0.46, materials.whiteFurniture, 0.65, 0.18, -14.32);

  return { group, animate };
}
