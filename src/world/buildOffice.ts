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
  createCertificatePinboardTexture,
  createEagleSunsetTexture,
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
import { MEZZANINE_HEIGHT, STAIR_BOUNDS, STAIR_LANDING_BOUNDS } from './walkable';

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
  const pinboardMat = new THREE.MeshLambertMaterial({
    map: createCertificatePinboardTexture(materials.registry),
  });
  const eagleArtMat = new THREE.MeshLambertMaterial({
    map: createEagleSunsetTexture(materials.registry),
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
  // Pantry & Toilet tile floor (under corridor & mezzanine stair edge)
  addFloorOverlay(0.0, 3.7, -15.0, -10.5, materials.pantryTileFloor);

  // Orange safety step strip at bottom of relocated black metal staircase
  addBox(
    group,
    STAIR_BOUNDS.maxX - STAIR_BOUNDS.minX,
    0.015,
    0.14,
    materials.orangeAccent,
    (STAIR_BOUNDS.minX + STAIR_BOUNDS.maxX) * 0.5,
    0.012,
    STAIR_BOUNDS.bottomZ,
  );

  // Architectural floor decals (y = 0.014) keeping mid-air completely uncluttered for 30 avatars
  group.add(
    createFloorDecal(materials, '#09-32', 'Entrance', '#3B7A28', 0.95, -3.12, 1.55, 0),
    createFloorDecal(materials, 'Product / IT', undefined, '#E67E22', 3.15, -3.1, 1.85, 0),
    createFloorDecal(materials, 'Marketing', 'Central Floor', '#FB8C00', 3.76, -7.95, 1.48, 0),
    createFloorDecal(materials, 'Accounts & HR', 'Steps 3 & 6 • Synergix', '#0E8A72', 7.25, -4.1, 2.4, 0),
    createFloorDecal(materials, 'Lady Boss', undefined, '#E67E22', 8.95, -5.05, 1.65, 0),
    createFloorDecal(materials, 'Boss Room', undefined, '#8B5A32', 8.45, -8.1, 1.75, 0),
    createFloorDecal(materials, 'Tea Room', 'Stairs ↑ Pantry', '#5D646B', 1.95, -9.65, 1.45, 0),
  );

  // ------------------------------------------------------------------
  // EXTERIOR CUTAWAY & FULL-HEIGHT PERIMETER WALLS (H = 2.6 or 0.6)
  // ------------------------------------------------------------------
  const WALL_H = 2.6;
  const CUT_H = 0.6;
  const T = 0.14;

  // South exterior cutaway wall (Z = 0, X: 0..11.5)
  addWallSegment(group, 0, 0, 11.5, 0, CUT_H, T, materials.wallWhite);
  addWallSegment(group, 0.45, 0.02, 4.35, 0.02, 0.34, 0.03, orangeDecalMat, 0.16);
  addWallSegment(group, 6.75, 0.02, 11.1, 0.02, 0.34, 0.03, orangeDecalMat, 0.16);

  // Ground-level East exterior cutaway wall (X = 11.5, Z: 0..-10.75)
  addWallSegment(group, 11.5, 0, 11.5, -10.75, CUT_H, T, materials.wallWhite);
  addWallSegment(group, 0, 0, 11.5, 0, 0.05, T + 0.04, materials.slatePlinth, CUT_H);
  addWallSegment(group, 11.5, 0, 11.5, -10.75, 0.05, T + 0.04, materials.slatePlinth, CUT_H);

  // Solid architectural podium base supporting elevated Operations mezzanine (X: 3.70..11.50, Z: -10.75..-15.0)
  addBox(
    group,
    7.8,
    MEZZANINE_HEIGHT - 0.1,
    4.25,
    materials.slateSide,
    7.6,
    (MEZZANINE_HEIGHT - 0.1) * 0.5,
    -12.875,
  );

  // North wall of Pantry & Toilet (Z = -15.0, X: 0..3.70) with tall Pantry window (X: 1.88..3.70)
  addWallSegment(group, 0, -15.0, 1.88, -15.0, WALL_H, T, materials.wallWhite);
  addWallSegment(group, 1.88, -15.0, 3.7, -15.0, 0.85, T, materials.wallWhite);
  addWallSegment(group, 1.88, -15.0, 3.7, -15.0, 1.45, 0.04, materials.clearGlass, 0.85);
  addWallSegment(group, 1.88, -15.0, 3.7, -15.0, 0.3, T, materials.wallWhite, 2.3);
  addBox(group, 0.06, 1.5, 0.1, materials.blackMetal, 1.91, 1.6, -15.0);
  addBox(group, 0.06, 1.5, 0.1, materials.blackMetal, 3.67, 1.6, -15.0);

  // ------------------------------------------------------------------
  // 1. ENTRANCE, STAIRCASE & SIGNATURE GREEN GRASS WALL (X: -1.64..0.00)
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

  // Black Certificate Pinboard mounted on grass wall (facing +X)
  addBox(group, 0.06, 0.94, 2.16, materials.blackMetal, 0.09, 1.18, -5.85);
  const pinboardFace = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.86), pinboardMat);
  pinboardFace.rotation.y = Math.PI / 2;
  pinboardFace.position.set(0.125, 1.18, -5.85);
  group.add(pinboardFace);

  // Framed Eagle Sunset Painting directly above the pinboard (facing +X)
  addWallFrame(group, 1.75, 0.72, materials.gold, eagleArtMat, 0.1, 2.06, -5.85, Math.PI / 2);

  // Standing Brass Sales Gong (tucked flush against grass wall North of entrance door)
  const gongStand = new THREE.Group();
  gongStand.position.set(0.23, 0, -4.22);
  addBox(gongStand, 0.24, 0.04, 0.64, materials.blackMetal, 0, 0.02, 0);
  addBox(gongStand, 0.045, 1.48, 0.045, materials.blackMetal, 0, 0.74, -0.26);
  addBox(gongStand, 0.045, 1.48, 0.045, materials.blackMetal, 0, 0.74, 0.26);
  addBox(gongStand, 0.06, 0.05, 0.64, materials.blackMetal, 0, 1.46, 0);
  // Thin hanging cords
  addBox(gongStand, 0.015, 0.34, 0.015, materials.blackMetal, 0, 1.28, -0.1);
  addBox(gongStand, 0.015, 0.34, 0.015, materials.blackMetal, 0, 1.28, 0.1);
  const gongDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.032, 18),
    materials.gold,
  );
  gongDisc.rotation.z = Math.PI / 2;
  gongDisc.position.set(0, 0.96, 0);
  const bossGeo = new THREE.SphereGeometry(0.055, 8, 6);
  const bossE = new THREE.Mesh(bossGeo, materials.gold);
  bossE.position.set(0.016, 0.96, 0);
  const bossW = new THREE.Mesh(bossGeo, materials.gold);
  bossW.position.set(-0.016, 0.96, 0);
  gongStand.add(gongDisc, bossE, bossW);
  group.add(gongStand);

  // Standing Brass Sales Bell right beside the gong
  const bellStand = new THREE.Group();
  bellStand.position.set(0.23, 0, -3.82);
  addBox(bellStand, 0.22, 0.04, 0.22, materials.blackMetal, 0, 0.02, 0);
  addBox(bellStand, 0.04, 1.58, 0.04, materials.blackMetal, 0, 0.79, 0);
  addBox(bellStand, 0.14, 0.035, 0.035, materials.blackMetal, 0.06, 1.56, 0);
  const bellBody = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 10), materials.gold);
  bellBody.position.set(0.11, 1.46, 0);
  const bellClapper = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), materials.gold);
  bellClapper.position.set(0.11, 1.38, 0);
  bellStand.add(bellBody, bellClapper);
  group.add(bellStand);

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
  // 2. PRODUCT / PURCHASE / IT (Open bay West of Accounts orange wall!)
  // ------------------------------------------------------------------
  // 6-seater double desk cluster — East-West 3.40m W x 1.30m D spanning entrance door bay to orange wall
  addDeskSurface(group, materials, 3.15, -1.45, 3.4, 1.3, materials.lightWood);
  addBox(group, 3.3, 0.26, 0.04, materials.blackMetal, 3.15, 0.87, -1.45);
  for (let i = 0; i < 3; i++) {
    const mx = 2.05 + i * 1.1;
    // North side (chair faces South +Z, monitor faces North -Z)
    addMonitor(group, materials, mx, 0.74, -1.78, Math.PI);
    addOfficeChair(group, materials, mx, -2.35, 0, materials.blackMetal);
    // South side (chair faces North -Z, monitor faces South +Z)
    addMonitor(group, materials, mx, 0.74, -1.12, 0);
    addOfficeChair(group, materials, mx, -0.55, Math.PI, materials.blackMetal);
  }
  addBox(group, 0.34, 0.26, 0.24, materials.cardboard, 2.6, 0.87, -1.45);

  // White photocopier, black shelf & Lyreco stack parked DIRECTLY against Accounts & HR orange wall
  addBox(group, 0.6, 0.92, 0.56, materials.whiteLocker, 5.88, 0.46, -2.05);
  addBox(group, 0.56, 0.12, 0.52, materials.slateSide, 5.88, 0.98, -2.05);
  addBox(group, 0.46, 0.08, 0.38, materials.whiteFurniture, 5.88, 1.08, -2.05);
  addBox(group, 0.06, 0.16, 0.36, materials.slatePlinth, 5.56, 0.72, -2.05); // West paper tray accent
  addBox(group, 0.12, 0.06, 0.22, materials.blackMetal, 5.6, 1.04, -1.88); // tilted control panel
  addBox(group, 0.36, 0.82, 0.44, materials.blackMetal, 5.95, 0.41, -1.15);
  for (let layer = 0; layer < 3; layer++) {
    addBox(group, 0.38, 0.24, 0.3, lyrecoMat, 5.92, 0.12 + layer * 0.24, -0.45);
  }

  // ------------------------------------------------------------------
  // 3. CENTRAL OPEN FLOOR — MARKETING & DRAFTER (Back-to-back, level with stairs!)
  // ------------------------------------------------------------------
  // Marketing 3-desk single row (West side, Z: -6.81..-9.09, chairs on East facing West)
  addDeskSurface(group, materials, 2.28, -7.95, 0.72, 2.28, materials.lightWood);
  addBox(group, 0.04, 0.4, 0.74, materials.whiteFurniture, 1.94, 0.94, -7.19);
  addBox(group, 0.04, 0.4, 0.74, materials.blackMetal, 1.94, 0.94, -7.95);
  addBox(group, 0.04, 0.4, 0.74, materials.limeStool, 1.94, 0.94, -8.71);
  for (const dz of [-7.19, -7.95, -8.71]) {
    addMonitor(group, materials, 2.13, 0.74, dz, Math.PI * 0.5);
    addOfficeChair(group, materials, 2.82, dz, -Math.PI * 0.5, materials.blackMetal);
  }

  // Marketing/Drafter 6-seater double desk cluster (East side, Z: -6.81..-9.09, ~1.5m central aisle)
  addDeskSurface(group, materials, 5.5, -7.95, 1.24, 2.28, materials.lightWood);
  addBox(group, 0.04, 0.32, 2.18, materials.giantYellow, 5.5, 0.9, -7.95);
  for (const dz of [-7.19, -7.95, -8.71]) {
    addMonitor(group, materials, 5.16, 0.74, dz, -Math.PI / 2);
    addOfficeChair(group, materials, 4.7, dz, Math.PI / 2, materials.blackMetal);
    addMonitor(group, materials, 5.84, 0.74, dz, Math.PI / 2);
    addOfficeChair(group, materials, 6.3, dz, -Math.PI / 2, materials.blackMetal);
  }
  addBox(group, 0.32, 0.3, 0.34, materials.cardboard, 5.72, 0.89, -7.05);
  addBox(group, 0.28, 0.24, 0.28, materials.cardboard, 5.25, 0.86, -7.05);

  // Slim low credenza tucked flush against Lady Boss frosted glass wall
  addBox(group, 0.42, 0.62, 1.15, materials.mediumWood, 7.62, 0.31, -6.65);
  addBox(group, 0.46, 0.04, 1.19, materials.darkDesk, 7.62, 0.64, -6.65);
  addBox(group, 0.26, 0.22, 0.34, lyrecoMat, 7.62, 0.75, -6.45);

  // Stacked Lime-Green, Grey & Pink Stools tucked flush against CNY-knot North wall
  for (let s = 0; s < 5; s++) {
    addPlasticStool(group, 4.25, s * 0.09, -10.38, materials.limeStool);
  }
  addPlasticStool(group, 4.65, 0, -10.4, materials.greyStool);
  addPlasticStool(group, 5.0, 0, -10.4, materials.pinkStool);

  addPottedPlant(group, materials, 7.12, -7.5, 1.0);

  // North partition wall behind Central Floor (flush 1.05m parapet above 1.35m mezzanine) with 3 Red CNY Knots
  addWallSegment(group, 3.72, -10.75, 7.37, -10.75, 2.4, T, materials.wallWhite);
  addWallSegment(group, 3.72, -10.75, 11.5, -10.75, 0.05, T + 0.04, materials.slatePlinth, 2.4);
  const knotOffsets: Array<[number, number]> = [
    [4.95, 1.56],
    [5.55, 1.84],
    [6.15, 1.56],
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
  // 3B. COMPACT 4-STEP BLACK METAL STAIRCASE (FRONT OF TOSHIBA FRIDGE)
  // X: 2.90..3.68 (0.78m W), Z: -9.50 -> -10.75 (1.25m run), y: 0 -> 1.35m
  // ------------------------------------------------------------------
  const stairWidth = STAIR_BOUNDS.maxX - STAIR_BOUNDS.minX;
  const stairCenterX = (STAIR_BOUNDS.minX + STAIR_BOUNDS.maxX) * 0.5;
  const stairRun = STAIR_BOUNDS.bottomZ - STAIR_BOUNDS.topZ;
  const stairLen = Math.hypot(stairRun, MEZZANINE_HEIGHT);
  const stairSlopeAngle = Math.atan2(MEZZANINE_HEIGHT, stairRun);
  const stairMidZ = (STAIR_BOUNDS.bottomZ + STAIR_BOUNDS.topZ) * 0.5;
  const stairMidY = MEZZANINE_HEIGHT * 0.5;

  const stepCount = 4;
  const stepRise = MEZZANINE_HEIGHT / stepCount;
  const stepRun = stairRun / stepCount;
  for (let i = 0; i < stepCount; i++) {
    const stepTopY = (i + 1) * stepRise;
    const stepZ = STAIR_BOUNDS.bottomZ - (i + 0.5) * stepRun;
    addBox(group, stairWidth - 0.1, 0.055, stepRun - 0.015, materials.blackMetal, stairCenterX, stepTopY - 0.0275, stepZ);
    addBox(group, stairWidth - 0.16, 0.012, stepRun * 0.68, materials.slateSide, stairCenterX, stepTopY + 0.002, stepZ);
  }

  const railHeight = 0.82;
  for (const sx of [STAIR_BOUNDS.minX + 0.035, STAIR_BOUNDS.maxX - 0.035]) {
    const stringer = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.15, stairLen),
      materials.blackMetal,
    );
    stringer.position.set(sx, stairMidY - 0.055, stairMidZ);
    stringer.rotation.x = stairSlopeAngle;
    group.add(stringer);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, stairLen + 0.06),
      materials.blackMetal,
    );
    rail.position.set(sx, stairMidY + railHeight, stairMidZ);
    rail.rotation.x = stairSlopeAngle;
    group.add(rail);

    for (let b = 0; b <= 1; b++) {
      const t = b === 0 ? 0.08 : 0.92;
      const bz = STAIR_BOUNDS.bottomZ - t * stairRun;
      const by = t * MEZZANINE_HEIGHT;
      addBox(group, 0.04, railHeight, 0.04, materials.blackMetal, sx, by + railHeight * 0.5, bz);
    }

    for (const lz of [-10.0, -10.65]) {
      const t = (STAIR_BOUNDS.bottomZ - lz) / stairRun;
      const supportH = t * MEZZANINE_HEIGHT;
      addBox(group, 0.06, supportH, 0.06, materials.blackMetal, sx, supportH * 0.5, lz);
    }
  }

  // Elevated Top Landing turning East into Operations mezzanine (right against back of Toshiba fridge!)
  const landW = STAIR_LANDING_BOUNDS.maxX - STAIR_LANDING_BOUNDS.minX;
  const landD = STAIR_LANDING_BOUNDS.maxZ - STAIR_LANDING_BOUNDS.minZ;
  const landCX = (STAIR_LANDING_BOUNDS.minX + STAIR_LANDING_BOUNDS.maxX) * 0.5;
  const landCZ = (STAIR_LANDING_BOUNDS.minZ + STAIR_LANDING_BOUNDS.maxZ) * 0.5;
  addBox(group, landW, MEZZANINE_HEIGHT - 0.08, landD, materials.slateSide, landCX, (MEZZANINE_HEIGHT - 0.08) * 0.5, landCZ);
  const landFloor = new THREE.Mesh(new THREE.PlaneGeometry(landW, landD), materials.vinylFloor);
  landFloor.rotation.x = -Math.PI / 2;
  landFloor.position.set(landCX, MEZZANINE_HEIGHT + 0.002, landCZ);
  group.add(landFloor);

  // Black metal safety railings around West & North edges of top landing
  addBox(group, 0.05, 0.05, landD + 0.06, materials.blackMetal, STAIR_LANDING_BOUNDS.minX + 0.03, MEZZANINE_HEIGHT + railHeight, landCZ);
  addBox(group, 0.04, railHeight, 0.04, materials.blackMetal, STAIR_LANDING_BOUNDS.minX + 0.03, MEZZANINE_HEIGHT + railHeight * 0.5, STAIR_LANDING_BOUNDS.minZ + 0.03);
  addBox(group, landW, 0.05, 0.05, materials.blackMetal, landCX, MEZZANINE_HEIGHT + railHeight, STAIR_LANDING_BOUNDS.minZ + 0.03);
  addBox(group, 0.04, railHeight, 0.04, materials.blackMetal, STAIR_LANDING_BOUNDS.maxX - 0.03, MEZZANINE_HEIGHT + railHeight * 0.5, STAIR_LANDING_BOUNDS.minZ + 0.03);
  addBox(group, 0.1, 0.86, 0.08, materials.blackMetal, 3.7, MEZZANINE_HEIGHT + 0.43, -10.75);

  // ------------------------------------------------------------------
  // 4. OPERATIONS TEAM MEZZANINE (X: 3.70..11.50, y = 1.35m) [SOP STEP 2]
  // ------------------------------------------------------------------
  // Right Pantry wall / Operations West wall (starts at Z = -11.66 so stair arrival doorway stays open!)
  addWallSegment(group, 3.7, -11.66, 3.7, -15.0, MEZZANINE_HEIGHT + WALL_H, T, materials.wallWhite);
  addWallSegment(group, 7.37, -10.75, 11.5, -10.75, 2.4, T, materials.wallWhite);

  const opsMezz = new THREE.Group();
  opsMezz.name = 'operations-mezzanine';
  opsMezz.position.y = MEZZANINE_HEIGHT;
  group.add(opsMezz);

  addBox(opsMezz, 7.8, 0.2, 4.25, materials.slateSide, 7.6, -0.11, -12.875);
  const opsFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 4.25), materials.vinylFloor);
  opsFloor.rotation.x = -Math.PI / 2;
  opsFloor.position.set(7.6, 0, -12.875);
  opsMezz.add(opsFloor);

  // Flat architectural floor decal inside mezzanine
  opsMezz.add(
    createFloorDecal(materials, 'Operations', 'Step 2 • Print SO', '#FB8C00', 7.65, -11.35, 2.55, 0, 0.014),
  );

  addWallSegment(opsMezz, 11.5, -10.75, 11.5, -15.0, CUT_H, T, materials.wallWhite);
  addWallSegment(opsMezz, 11.5, -10.75, 11.5, -15.0, 0.05, T + 0.04, materials.slatePlinth, CUT_H);

  addWallSegment(opsMezz, 3.7, -15.0, 11.5, -15.0, 0.72, T, materials.wallWhite);
  addWallSegment(opsMezz, 3.7, -15.0, 11.5, -15.0, 1.56, 0.04, materials.clearGlass, 0.72);
  addWallSegment(opsMezz, 3.7, -15.0, 11.5, -15.0, 0.32, T, materials.wallWhite, 2.28);
  for (let mx = 3.7; mx <= 11.51; mx += 1.3) {
    addBox(opsMezz, 0.06, 1.62, 0.1, materials.blackMetal, mx, 1.5, -15.0);
  }
  addBox(opsMezz, 7.8, 0.06, 0.1, materials.blackMetal, 7.6, 0.72, -15.0);
  addBox(opsMezz, 7.8, 0.06, 0.1, materials.blackMetal, 7.6, 2.28, -15.0);

  // Elevated AC Ledge
  addBox(opsMezz, 7.8, 0.36, 1.25, materials.slateSide, 7.6, -0.19, -15.625);
  const acFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 1.25), materials.concreteWalkway);
  acFloor.rotation.x = -Math.PI / 2;
  acFloor.position.set(7.6, 0, -15.625);
  opsMezz.add(acFloor);
  addWallSegment(opsMezz, 3.7, -16.25, 11.5, -16.25, 0.25, 0.12, materials.walkwayCurb);
  for (let i = 0; i < 4; i++) {
    const ux = 4.75 + i * 1.85;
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

  // 3 Wooden Cabinets lined along West interior wall (X = 3.96, North of stair landing)
  for (const cz of [-12.35, -13.45, -14.5]) {
    addBox(opsMezz, 0.38, 1.22, 1.02, materials.mediumWood, 3.96, 0.61, cz);
    addBox(opsMezz, 0.4, 0.04, 1.04, materials.darkDesk, 3.96, 1.23, cz);
    addBox(opsMezz, 0.03, 0.18, 0.03, materials.blackMetal, 4.16, 0.85, cz - 0.1);
    addBox(opsMezz, 0.03, 0.18, 0.03, materials.blackMetal, 4.16, 0.85, cz + 0.1);
  }

  // Central 10-seater desk block (5.10m x 1.30m centered at 8.10, -13.00)
  addDeskSurface(opsMezz, materials, 8.1, -13.0, 5.1, 1.3, materials.lightWood);
  addBox(opsMezz, 5.0, 0.26, 0.04, materials.slateSide, 8.1, 0.87, -13.0);

  const opsChairCount = 10;
  const chairSeatGeo = new THREE.BoxGeometry(0.42, 0.07, 0.4);
  const chairBackGeo = new THREE.BoxGeometry(0.38, 0.44, 0.07);
  const chairStemGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.42, 6);
  const instSeats = new THREE.InstancedMesh(chairSeatGeo, materials.blackMetal, opsChairCount);
  const instBacks = new THREE.InstancedMesh(chairBackGeo, materials.blackMetal, opsChairCount);
  const instStems = new THREE.InstancedMesh(chairStemGeo, materials.blackMetal, opsChairCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 5; i++) {
    const ox = 6.1 + i * 1.0;
    addMonitor(opsMezz, materials, ox, 0.74, -13.33, Math.PI);
    addMonitor(opsMezz, materials, ox, 0.74, -12.67, 0);

    dummy.position.set(ox, 0.43, -13.9);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    instSeats.setMatrixAt(i, dummy.matrix);
    dummy.position.set(ox, 0.67, -14.09);
    dummy.updateMatrix();
    instBacks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(ox, 0.21, -13.9);
    dummy.updateMatrix();
    instStems.setMatrixAt(i, dummy.matrix);

    dummy.position.set(ox, 0.43, -12.1);
    dummy.rotation.set(0, Math.PI, 0);
    dummy.updateMatrix();
    instSeats.setMatrixAt(i + 5, dummy.matrix);
    dummy.position.set(ox, 0.67, -11.91);
    dummy.updateMatrix();
    instBacks.setMatrixAt(i + 5, dummy.matrix);
    dummy.position.set(ox, 0.21, -12.1);
    dummy.updateMatrix();
    instStems.setMatrixAt(i + 5, dummy.matrix);
  }
  instSeats.instanceMatrix.needsUpdate = true;
  instBacks.instanceMatrix.needsUpdate = true;
  instStems.instanceMatrix.needsUpdate = true;
  opsMezz.add(instSeats, instBacks, instStems);

  // Strictly 1 key NPC for Operations station
  const opsNpc = createNpcAvatar(materials, 'orange', { seated: true });
  opsNpc.position.set(7.1, 0, -13.9);
  opsMezz.add(opsNpc);

  // Highlighted SO Printer / Dispatch Desk (SOP Step 2)
  addBox(opsMezz, 0.62, 0.68, 0.48, materials.whiteLocker, 5.42, 0.34, -11.1);
  addBox(opsMezz, 0.48, 0.24, 0.38, materials.blackMetal, 5.42, 0.8, -11.1);
  addBox(opsMezz, 0.32, 0.04, 0.26, materials.whiteFurniture, 5.42, 0.94, -11.0);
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
  // Closed West wall Z: 0..-3.61 (orange outside / white inside); North-only doorway!
  // ------------------------------------------------------------------
  addWallSegment(group, 6.28, 0, 6.28, -3.61, 1.8, 0.08, materials.orangeAccent);
  addWallSegment(group, 6.36, 0, 6.36, -3.61, 1.8, 0.08, materials.wallWhite);
  // Crisp doorframe trim posts flanking North-only doorway (Z = -3.61, X: 6.32..7.90)
  addBox(group, 0.14, 1.86, 0.1, materials.slatePlinth, 6.36, 0.93, -3.61);
  addBox(group, 0.14, 1.86, 0.1, materials.slatePlinth, 7.9, 0.93, -3.61);
  addWallSegment(group, 7.9, -3.61, 11.5, -3.61, WALL_H, T, materials.wallWhite);

  // 6-seater desk cluster — shifted slightly East for clean North doorway flow
  addDeskSurface(group, materials, 9.35, -1.78, 2.24, 1.18, materials.lightWood);
  addBox(group, 2.16, 0.22, 0.04, materials.darkDesk, 9.35, 0.85, -1.78);
  for (let i = 0; i < 3; i++) {
    const ax = 8.6 + i * 0.75;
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
  const accNpc = createNpcAvatar(materials, 'red', { seated: true });
  accNpc.position.set(9.35, 0, -1.04);
  accNpc.rotation.y = Math.PI;
  group.add(accNpc);

  // 4 tall black-and-wood glass cabinets lined flush along WEST interior wall (facing East +X)
  for (let i = 0; i < 4; i++) {
    const cz = -0.48 - i * 0.56;
    addBox(group, 0.34, 2.05, 0.54, materials.blackMetal, 6.58, 1.025, cz);
    addBox(group, 0.04, 1.9, 0.48, materials.mediumWood, 6.76, 1.02, cz);
    addBox(group, 0.05, 1.66, 0.36, materials.clearGlass, 6.79, 1.06, cz);
    addBox(group, 0.1, 0.2, 0.34, materials.cnyRed, 6.66, 1.42, cz);
    addBox(group, 0.1, 0.2, 0.34, materials.blueJug, 6.66, 1.08, cz);
  }

  // Grey 4-drawer filing cabinet + orange cart + lime stool in NW inside corner (North doorway clear!)
  addBox(group, 0.46, 1.24, 0.48, materials.greyStool, 6.66, 0.62, -2.82);
  for (let d = 0; d < 4; d++) {
    addBox(group, 0.04, 0.04, 0.18, materials.chrome, 6.9, 0.24 + d * 0.29, -2.82);
  }
  addOrangeCart(group, materials, 6.64, -3.32, 0);
  addPlasticStool(group, 7.04, 0, -2.92, materials.limeStool);

  // Small white plant shelf moved onto East cutaway wall (low accent ledge, unobstructed view)
  addBox(group, 0.16, 0.05, 1.15, materials.whiteFurniture, 11.34, 0.66, -1.8);
  for (let p = 0; p < 3; p++) {
    addPottedPlant(group, materials, 11.34, -1.45 - p * 0.35, 0.24, 0.69);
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
  // 6. LADY BOSS & BOSS ROOMS (90° Rotated Desks, Outward-Facing Chairs, East Shelving)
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

  // Lady Boss Desk rotated 90° N–S (0.80m W x 1.62m D), boss facing West (-X) outward
  addDeskSurface(group, materials, 9.52, -6.08, 0.8, 1.62, materials.lightWood);
  addBox(group, 0.44, 0.015, 0.78, materials.blackMetal, 9.52, 0.745, -6.08);
  addBox(group, 0.3, 0.04, 0.22, materials.cnyRed, 9.5, 0.77, -6.28);
  addOfficeChair(group, materials, 10.22, -6.08, -Math.PI / 2, materials.orangeAccent, true);
  addOfficeChair(group, materials, 8.78, -5.66, Math.PI / 2, materials.orangeAccent, true);
  addOfficeChair(group, materials, 8.78, -6.5, Math.PI / 2, materials.orangeAccent, true);
  // Low East-wall shelving behind Lady Boss executive chair (keeps SE isometric view open)
  addBox(group, 0.36, 0.92, 2.3, materials.blackMetal, 11.2, 0.46, -6.1);
  addBox(group, 0.04, 0.82, 0.72, materials.mediumWood, 11.01, 0.46, -5.35);
  addBox(group, 0.04, 0.82, 0.72, materials.mediumWood, 11.01, 0.46, -6.85);

  addWallSegment(group, 7.37, -8.8, 7.37, -10.75, 2.25, 0.05, materials.frostedGlass);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.37, 1.15, -8.8);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.37, 1.15, -10.75);
  addWallSegment(group, 7.37, -7.55, 7.37, -10.75, 0.14, 0.1, materials.wallWhite, 2.25);
  const bDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.46), glassDecalMat);
  bDecal.rotation.y = Math.PI / 2;
  bDecal.position.set(7.41, 1.25, -9.78);
  group.add(bDecal);

  // Boss Executive Desk rotated 90° N–S (0.84m W x 1.75m D), boss facing West (-X) outward
  addDeskSurface(group, materials, 9.38, -9.15, 0.84, 1.75, materials.darkDesk);
  addBox(group, 0.08, 0.05, 1.77, materials.mediumWood, 8.97, 0.72, -9.15);
  addBox(group, 0.24, 0.06, 0.32, materials.whiteFurniture, 9.38, 0.77, -9.3);
  addOfficeChair(group, materials, 10.12, -9.15, -Math.PI / 2, materials.cognacLeather, true);
  addOfficeChair(group, materials, 8.6, -8.7, Math.PI / 2, materials.brownLeather, true);
  addOfficeChair(group, materials, 8.6, -9.6, Math.PI / 2, materials.brownLeather, true);
  // Low East-wall shelving behind Boss executive chair (keeps SE isometric view open)
  addBox(group, 0.38, 0.96, 2.5, materials.blackMetal, 11.2, 0.48, -9.15);
  addBox(group, 0.4, 0.05, 2.4, materials.mediumWood, 11.2, 0.96, -9.15);
  addBox(group, 0.16, 0.26, 0.16, materials.gold, 11.18, 1.12, -9.95);
  addWallFrame(group, 0.42, 0.96, materials.darkDesk, calligraphyMat, 8.05, 1.65, -10.64, 0);
  addWallFrame(group, 0.42, 0.96, materials.darkDesk, calligraphyMat, 8.6, 1.65, -10.64, 0);
  addWallFrame(group, 0.78, 0.96, materials.gold, petraArtMat, 10.45, 1.5, -10.64, 0);

  // ------------------------------------------------------------------
  // 7. STORAGE / TEA ROOM (Recessed concrete bump-in!), 6×3 LOCKERS, TOILET & PANTRY
  // ------------------------------------------------------------------
  // Green grass wall ends cleanly at Z = -7.20 with crisp dark edge trim
  addBox(group, 0.06, WALL_H, 0.06, materials.blackMetal, 0.06, WALL_H * 0.5, -7.2);
  // Concrete Tea Room recess bump-in (-0.35..0.0, Z: -7.20..-10.50)
  const recessFloor = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 3.32), materials.vinylFloor);
  recessFloor.rotation.x = -Math.PI / 2;
  recessFloor.position.set(-0.18, 0.002, -8.85);
  group.add(recessFloor);
  addWallSegment(group, -0.35, -7.2, 0.0, -7.2, WALL_H, T, materials.wallConcrete);
  addWallSegment(group, -0.35, -7.2, -0.35, -10.5, WALL_H, T, materials.wallConcrete);
  addWallSegment(group, -0.35, -10.5, 0.0, -10.5, WALL_H, T, materials.wallConcrete);

  addWallSegment(group, 0, -10.5, 0, -15.0, WALL_H, T, materials.wallWhite);
  // Concrete partition backing Tea Room & 6×3 locker bank
  addWallSegment(group, 0, -10.5, 1.9, -10.5, 1.85, T, materials.wallConcrete);

  // Framed ship painting on recessed concrete wall
  addWallFrame(group, 1.18, 0.74, materials.gold, shipArtMat, -0.25, 1.68, -8.85, Math.PI / 2);

  // Tea Room seating rotated 90° and tucked into concrete recess: armchair facing North (-Z), table in front
  addBox(group, 0.6, 0.36, 0.58, materials.blackMetal, 0.32, 0.25, -7.85);
  addBox(group, 0.6, 0.62, 0.14, materials.blackMetal, 0.32, 0.48, -7.6); // backrest on South edge facing North
  addBox(group, 0.1, 0.48, 0.52, materials.blackMetal, 0.04, 0.36, -7.85); // West arm
  addBox(group, 0.1, 0.48, 0.52, materials.blackMetal, 0.6, 0.36, -7.85); // East arm

  // Black slatted tea-brewing table rotated 90° (long axis E-W across from armchair)
  addBox(group, 0.96, 0.06, 0.58, materials.blackMetal, 0.34, 0.66, -8.78);
  for (const lx of [-0.08, 0.76]) {
    addBox(group, 0.05, 0.64, 0.54, materials.blackMetal, lx, 0.32, -8.78);
  }
  addBox(group, 0.48, 0.04, 0.36, materials.mediumWood, 0.34, 0.71, -8.78);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 10), materials.chrome);
  kettle.position.set(0.52, 0.82, -8.78);
  group.add(kettle);
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.42, 12), materials.blueJug);
  jug.position.set(1.0, 0.21, -8.78);
  const jugNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.08, 10), materials.blueJug);
  jugNeck.position.set(1.0, 0.46, -8.78);
  group.add(jug, jugNeck);

  addBox(group, 0.68, 1.32, 0.36, materials.whiteFurniture, 0.34, 0.66, -10.16);
  addBox(group, 0.46, 1.62, 0.4, materials.darkDesk, 0.94, 0.81, -10.16);

  // 6×3 Black-and-White Locker Bank back-to-back with Tea Room partition facing grey toilet door (-Z)!
  addBox(group, 1.8, 1.56, 0.42, materials.blackMetal, 0.98, 0.78, -10.79);
  const lockerDoorGeo = new THREE.BoxGeometry(0.26, 0.44, 0.03);
  const lockerHandleGeo = new THREE.BoxGeometry(0.03, 0.09, 0.02);
  const instLockerDoors = new THREE.InstancedMesh(lockerDoorGeo, materials.whiteLocker, 18);
  const instLockerHandles = new THREE.InstancedMesh(lockerHandleGeo, materials.blackMetal, 18);
  let li = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const lx = 0.23 + col * 0.295;
      const ly = 0.3 + row * 0.48;
      dummy.position.set(lx, ly, -11.01);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      instLockerDoors.setMatrixAt(li, dummy.matrix);

      dummy.position.set(lx + 0.075, ly, -11.03);
      dummy.updateMatrix();
      instLockerHandles.setMatrixAt(li, dummy.matrix);
      li++;
    }
  }
  instLockerDoors.instanceMatrix.needsUpdate = true;
  instLockerHandles.instanceMatrix.needsUpdate = true;
  group.add(instLockerDoors, instLockerHandles);

  // Cooler boxes perched neatly on top of locker bank (matching photo 2139.jpg)
  addBox(group, 0.42, 0.34, 0.3, materials.blueJug, 1.25, 1.73, -10.78);
  const redCooler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.34, 10),
    materials.cnyRed,
  );
  redCooler.position.set(1.66, 1.73, -10.78);
  group.add(redCooler);

  // Toilet East wall (starts at Z = -12.65 so locker/toilet alcove is open from Pantry corridor)
  addWallSegment(group, 1.88, -12.65, 1.88, -15.0, 1.85, T, materials.wallWhite);
  // Toilet South wall with grey door swung ajar at X: 0.85..1.65 facing the 6×3 locker bank
  addWallSegment(group, 0, -12.65, 0.85, -12.65, 1.85, T, materials.wallWhite);
  addWallSegment(group, 1.65, -12.65, 1.88, -12.65, 1.85, T, materials.wallWhite);
  const wcDoor = new THREE.Group();
  wcDoor.position.set(0.85, 0, -12.65);
  wcDoor.rotation.y = 0.72;
  addBox(wcDoor, 0.8, 1.98, 0.05, materials.greyDoor, 0.4, 0.99, 0);
  group.add(wcDoor);
  // Green VACANT door hanger sign
  const vacantSign = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.4), vacantMat);
  vacantSign.position.set(1.76, 1.25, -12.56);
  group.add(vacantSign);
  // Toilet bowl inside
  addBox(group, 0.38, 0.46, 0.22, materials.whiteFurniture, 0.65, 0.45, -14.65);
  addBox(group, 0.36, 0.36, 0.46, materials.whiteFurniture, 0.65, 0.18, -14.32);

  // PANTRY (X: 1.88..3.70, Z: -11.75..-15.00)
  // Black Toshiba fridge directly behind relocated staircase along right Pantry wall
  addBox(group, 0.64, 1.82, 0.7, materials.blackMetal, 3.32, 0.91, -12.14);
  const reminderWest = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.36), reminderMat);
  reminderWest.rotation.y = -Math.PI / 2;
  reminderWest.position.set(2.99, 1.35, -12.14);
  const reminderSouth = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.34), reminderMat);
  reminderSouth.position.set(3.32, 1.35, -11.78);
  group.add(reminderWest, reminderSouth);

  // White Happie water dispenser against Toilet East wall
  addBox(group, 0.3, 1.12, 0.34, materials.whiteFurniture, 2.04, 0.56, -13.05);
  addBox(group, 0.04, 0.14, 0.26, materials.blackMetal, 2.2, 0.88, -13.05);

  // Wood lower pantry cabinets, countertop, microwave, air fryer & upper light-beige cabinets
  addBox(group, 0.58, 0.86, 2.24, materials.mediumWood, 3.35, 0.43, -13.75);
  addBox(group, 0.62, 0.05, 2.28, materials.whiteFurniture, 3.35, 0.88, -13.75);
  addBox(group, 0.36, 0.26, 0.46, materials.blackMetal, 3.35, 1.03, -13.28); // microwave
  addBox(group, 0.28, 0.3, 0.28, materials.blackMetal, 3.35, 1.05, -14.22); // air fryer
  addBox(group, 0.34, 0.56, 2.2, materials.whiteFurniture, 3.47, 1.92, -13.75); // upper cabinets

  return { group, animate, beacons };
}
