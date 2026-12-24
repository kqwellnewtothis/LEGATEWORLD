import * as THREE from 'three';
import {
  createFloorDecal,
  createStationBeacon,
  type StationBeaconHandle,
} from './buildAvatar';
import {
  addBox,
  addCoffeeMug,
  addContactShadow,
  addDeskSurface,
  addDioramaPlinth,
  addExecutiveDeskLamp,
  addGlassDoorHandle,
  addMonitor,
  addOfficeChair,
  addOrangeCart,
  addPaperTray,
  addPlasticStool,
  addPottedPlant,
  addSkirting,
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
  createLightPoolTexture,
  createLyrecoBoxTexture,
  createPetraArtworkTexture,
  createShipPaintingTexture,
  createSunbeamTexture,
  createVacantSignTexture,
} from './textures';
import type { AnimatedHook, ChairDef, SopStationId } from './types';
import { MEZZANINE_HEIGHT, STAIR_BOUNDS, STAIR_LANDING_BOUNDS } from './walkable';

export interface BuiltWorldPart {
  group: THREE.Group;
  animate: AnimatedHook[];
  beacons: Partial<Record<SopStationId, StationBeaconHandle>>;
  chairs: ChairDef[];
  ceilingGroup?: THREE.Group;
  triggerGong?: () => void;
  toggleToiletDoor?: () => boolean;
}

export function buildOffice(materials: MaterialPalette): BuiltWorldPart {
  const group = new THREE.Group();
  group.name = 'legate-office-09-32';
  const animate: AnimatedHook[] = [];
  const beacons: Partial<Record<SopStationId, StationBeaconHandle>> = {};
  const chairs: ChairDef[] = [];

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
  const lyrecoMat = new THREE.MeshStandardMaterial({
    map: createLyrecoBoxTexture(materials.registry),
    roughness: 0.72,
    metalness: 0.02,
  });
  const shipArtMat = new THREE.MeshStandardMaterial({
    map: createShipPaintingTexture(materials.registry),
    roughness: 0.65,
    metalness: 0.03,
  });
  const pinboardMat = new THREE.MeshStandardMaterial({
    map: createCertificatePinboardTexture(materials.registry),
    roughness: 0.72,
    metalness: 0.02,
  });
  const eagleArtMat = new THREE.MeshStandardMaterial({
    map: createEagleSunsetTexture(materials.registry),
    roughness: 0.62,
    metalness: 0.03,
  });
  const petraArtMat = new THREE.MeshStandardMaterial({
    map: createPetraArtworkTexture(materials.registry),
    roughness: 0.65,
    metalness: 0.03,
  });
  const calligraphyMat = new THREE.MeshStandardMaterial({
    map: createCalligraphyTexture(materials.registry),
    roughness: 0.75,
    metalness: 0.02,
  });
  const reminderMat = new THREE.MeshBasicMaterial({
    map: createGentleReminderTexture(materials.registry),
  });
  const vacantMat = new THREE.MeshBasicMaterial({
    map: createVacantSignTexture(materials.registry),
    transparent: true,
  });

  // Baked additive interior light pools & window sunbeam materials (zero shadow-map cost)
  const coolLedPoolMat = new THREE.MeshBasicMaterial({
    map: createLightPoolTexture(materials.registry, 236, 246, 255, 0.2),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const warmPoolMat = new THREE.MeshBasicMaterial({
    map: createLightPoolTexture(materials.registry, 255, 241, 204, 0.36),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sunbeamMat = new THREE.MeshBasicMaterial({
    map: createSunbeamTexture(materials.registry),
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const addLightPool = (
    parent: THREE.Object3D,
    x: number,
    z: number,
    w: number,
    d: number,
    mat: THREE.Material,
    y = 0.011,
  ) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, y, z);
    parent.add(p);
  };
  const addWindowSunbeam = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sunbeamMat);
    beam.position.set(x, y, z);
    beam.rotation.x = 0.46;
    parent.add(beam);
  };

  // ------------------------------------------------------------------
  // BASE DIORAMA PLINTH & FLOOR ZONES (y = 0.00, overlays y = 0.004)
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
    plane.position.set((minX + maxX) * 0.5, 0.004, (minZ + maxZ) * 0.5);
    group.add(plane);
  };
  // Accounts & HR
  addFloorOverlay(6.32, 11.5, -3.85, 0.0, materials.darkFloor);
  // Lady Boss Room
  addFloorOverlay(7.92, 11.5, -7.55, -3.85, materials.darkFloor);
  // Boss Room
  addFloorOverlay(7.37, 11.5, -10.75, -7.55, materials.darkFloor);
  // Pantry & Toilet tile floor (under corridor & mezzanine stair edge)
  addFloorOverlay(0.0, 3.7, -15.0, -10.5, materials.pantryTileFloor);

  // Soft cool-white baked floor light pools beneath main office ceiling LED strips
  addLightPool(group, 3.55, -1.65, 3.2, 3.0, coolLedPoolMat);
  addLightPool(group, 3.3, -6.7, 2.8, 3.6, coolLedPoolMat);
  addLightPool(group, 5.65, -7.75, 2.8, 3.6, coolLedPoolMat);
  addLightPool(group, 9.35, -2.02, 3.0, 2.6, coolLedPoolMat);
  addLightPool(group, 9.5, -5.85, 2.6, 2.6, coolLedPoolMat);
  addLightPool(group, 9.35, -9.15, 2.8, 2.6, coolLedPoolMat);

  // Subtle wall-base ambient occlusion strips along interior perimeter walls
  addContactShadow(group, materials, 0.85, -3.6, 0.14, 7.0, 0.006);
  addContactShadow(group, materials, 6.26, -1.9, 0.18, 3.7, 0.006);
  addContactShadow(group, materials, 5.55, -10.64, 3.4, 0.16, 0.006);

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
    createFloorDecal(materials, '#09-32', 'Entrance', '#3B7A28', 1.55, -3.12, 1.45, 0),
    createFloorDecal(materials, 'Product / IT', undefined, '#E67E22', 3.6, -3.55, 1.85, 0),
    createFloorDecal(materials, 'Marketing', 'Central Floor', '#FB8C00', 3.2, -4.65, 1.55, 0),
    createFloorDecal(materials, 'Accounts & HR', 'Steps 3 & 6 • Synergix', '#0E8A72', 7.08, -4.32, 1.56, 0),
    createFloorDecal(materials, 'Lady Boss', undefined, '#E67E22', 8.65, -7.0, 1.45, 0),
    createFloorDecal(materials, 'Boss Room', undefined, '#8B5A32', 8.45, -8.1, 1.75, 0),
    createFloorDecal(materials, 'Tea Room', 'Stairs ↑ Pantry', '#5D646B', 1.95, -9.15, 1.45, 0),
  );

  // Crisp dark skirting / baseboards (0.08m tall) along interior ground-floor wall runs
  const sk = materials.skirtingDark;
  addSkirting(group, 0.75, 0, 11.5, 0, sk);
  addSkirting(group, 11.5, 0, 11.5, -10.75, sk);
  // Protruding grass wall interior face (X = 0.75) + return wall step-back at Z = -7.20
  addSkirting(group, 0.75, 0, 0.75, -2.57, sk, 0, 0.08, 0.05);
  addSkirting(group, 0.75, -3.67, 0.75, -7.2, sk, 0, 0.08, 0.05);
  addSkirting(group, 0, -7.2, 0.75, -7.2, sk);
  // Recessed Tea Room & Pantry West wall along X = 0.00
  addSkirting(group, 0, -7.2, 0, -15.0, sk);
  addSkirting(group, 0, -10.5, 1.9, -10.5, sk);
  addSkirting(group, 0, -15.0, 3.7, -15.0, sk);
  addSkirting(group, 1.88, -12.65, 1.88, -15.0, sk);
  addSkirting(group, 0, -12.65, 0.85, -12.65, sk);
  addSkirting(group, 1.65, -12.65, 1.88, -12.65, sk);
  addSkirting(group, 6.32, 0, 6.32, -3.85, sk, 0, 0.08, 0.19);
  addSkirting(group, 7.92, -3.85, 11.5, -3.85, sk);
  addSkirting(group, 7.37, -7.55, 11.5, -7.55, sk);
  addSkirting(group, 3.72, -10.75, 11.5, -10.75, sk);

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

  // Protruding Artificial Green Grass Wall (X: 0.00..0.75, Z: 0.00..-7.20)
  // Recessed entrance doorway portal remains open at Z: -2.57..-3.67 (height 2.10m)
  addBox(group, 0.75, WALL_H, 2.57, materials.grassWall, 0.375, WALL_H * 0.5, -1.285);
  addBox(group, 0.75, WALL_H, 3.53, materials.grassWall, 0.375, WALL_H * 0.5, -5.435);
  addBox(group, 0.75, 0.5, 1.1, materials.grassWall, 0.375, 2.35, -3.12);
  // Dark slate top cap makes the 0.75m inward protrusion unmistakable in Isometric view
  addBox(group, 0.77, 0.04, 7.22, materials.slatePlinth, 0.375, WALL_H + 0.02, -3.6);
  // Clean concrete return wall stepping back from X = 0.75 to X = 0.00 at Z = -7.20
  addBox(group, 0.75, WALL_H, 0.06, materials.wallConcrete, 0.375, WALL_H * 0.5, -7.21);
  addBox(group, 0.05, WALL_H, 0.05, materials.blackMetal, 0.76, WALL_H * 0.5, -7.2);

  // Black Certificate Pinboard mounted flush on X = 0.75 grass wall (facing +X)
  addBox(group, 0.06, 0.94, 2.16, materials.blackMetal, 0.78, 1.18, -5.85);
  const pinboardFace = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.86), pinboardMat);
  pinboardFace.rotation.y = Math.PI / 2;
  pinboardFace.position.set(0.815, 1.18, -5.85);
  group.add(pinboardFace);

  // Framed Eagle Sunset Painting directly above the pinboard (facing +X)
  addWallFrame(group, 1.75, 0.72, materials.gold, eagleArtMat, 0.79, 2.06, -5.85, Math.PI / 2);

  // Standing Brass Sales Gong (tucked flush against X = 0.75 grass wall North of entrance door)
  const gongStand = new THREE.Group();
  gongStand.position.set(0.92, 0, -4.22);
  addBox(gongStand, 0.24, 0.04, 0.64, materials.blackMetal, 0, 0.02, 0);
  addBox(gongStand, 0.045, 1.48, 0.045, materials.blackMetal, 0, 0.74, -0.26);
  addBox(gongStand, 0.045, 1.48, 0.045, materials.blackMetal, 0, 0.74, 0.26);
  addBox(gongStand, 0.06, 0.05, 0.64, materials.blackMetal, 0, 1.46, 0);
  // Pendulum swing pivot anchored at top crossbar
  const gongSwing = new THREE.Group();
  gongSwing.position.set(0, 1.45, 0);
  addBox(gongSwing, 0.015, 0.34, 0.015, materials.blackMetal, 0, -0.17, -0.1);
  addBox(gongSwing, 0.015, 0.34, 0.015, materials.blackMetal, 0, -0.17, 0.1);
  const gongDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.032, 18),
    materials.gold,
  );
  gongDisc.rotation.z = Math.PI / 2;
  gongDisc.position.set(0, -0.49, 0);
  const bossGeo = new THREE.SphereGeometry(0.055, 8, 6);
  const bossE = new THREE.Mesh(bossGeo, materials.gold);
  bossE.position.set(0.016, -0.49, 0);
  const bossW = new THREE.Mesh(bossGeo, materials.gold);
  bossW.position.set(-0.016, -0.49, 0);
  gongSwing.add(gongDisc, bossE, bossW);
  gongStand.add(gongSwing);
  group.add(gongStand);

  let gongTimer = -1;
  const triggerGong = () => {
    gongTimer = 0;
  };
  animate.push((_elapsed, dt) => {
    if (gongTimer < 0) return;
    gongTimer += dt;
    if (gongTimer > 2.2) {
      gongSwing.rotation.z = 0;
      gongTimer = -1;
      return;
    }
    gongSwing.rotation.z = Math.sin(gongTimer * 18) * 0.34 * Math.exp(-gongTimer * 2.1);
  });

  // Standing Brass Sales Bell right beside the gong
  const bellStand = new THREE.Group();
  bellStand.position.set(0.92, 0, -3.82);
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
  doorPivot.position.set(0.76, 0, -2.57);
  doorPivot.rotation.y = 0.22;
  addBox(doorPivot, 0.06, 2.08, 1.06, materials.greyDoor, 0, 1.04, 0.53);
  addBox(doorPivot, 0.12, 0.04, 0.18, materials.chrome, 0.04, 1.02, 0.92);
  addBox(doorPivot, 0.08, 0.45, 0.14, materials.slateSide, 0, 1.25, 0.82);
  group.add(doorPivot);

  addBox(group, 0.1, 0.24, 0.62, materials.blackMetal, 0.76, 2.28, -3.12);
  const exitFaceIn = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), exitMat);
  exitFaceIn.rotation.y = Math.PI / 2;
  exitFaceIn.position.set(0.815, 2.28, -3.12);
  const exitFaceOut = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), exitMat);
  exitFaceOut.rotation.y = -Math.PI / 2;
  exitFaceOut.position.set(0.705, 2.28, -3.12);
  group.add(exitFaceIn, exitFaceOut);

  // ------------------------------------------------------------------
  // 2. PRODUCT / PURCHASE / IT (Open bay West of Accounts orange wall!)
  // ------------------------------------------------------------------
  // 6-seater double desk cluster — North-South 1.35m W x 2.50m D at (3.6, -1.65)
  // East chair backs face the orange accent wall & photocopier; NO chairs against South wall!
  addDeskSurface(group, materials, 3.6, -1.65, 1.35, 2.5, materials.lightWood);
  addBox(group, 0.04, 0.26, 2.4, materials.blackMetal, 3.6, 0.87, -1.65);
  for (const mz of [-0.85, -1.65, -2.45]) {
    // West row (chair faces East +X, monitor + keyboard face West -X)
    addMonitor(group, materials, 3.24, 0.74, mz, -Math.PI / 2);
    addOfficeChair(group, materials, 2.66, mz, Math.PI / 2, materials.blackMetal, false, chairs, 0, 'Product / IT Seat');
    // East row (chair faces West -X, backs face orange wall & photocopier)
    addMonitor(group, materials, 3.96, 0.74, mz, Math.PI / 2);
    addOfficeChair(group, materials, 4.54, mz, -Math.PI / 2, materials.blackMetal, false, chairs, 0, 'Product / IT Seat');
  }
  addCoffeeMug(group, materials, 3.18, 0.74, -1.18, materials.orangeAccent);
  addCoffeeMug(group, materials, 4.04, 0.74, -2.08);
  addPaperTray(group, materials, 3.96, 0.74, -0.58, Math.PI / 2);
  addBox(group, 0.26, 0.24, 0.34, materials.cardboard, 3.6, 0.86, -1.25);

  // White photocopier, black shelf & Lyreco stack parked DIRECTLY against Accounts & HR orange wall
  addContactShadow(group, materials, 5.88, -1.35, 0.72, 2.2);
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
  // 3. CENTRAL OPEN FLOOR — MARKETING ROW & CABINET ALIGNED WITH STAIRCASE
  // ------------------------------------------------------------------
  // Marketing 3-desk single row immediately South of tall black cabinet (X: 2.85..3.59, Z: -5.45..-7.95)
  addDeskSurface(group, materials, 3.22, -6.7, 0.74, 2.5, materials.lightWood);
  // Continuous off-white back panel facing West (-X) toward the green grass wall
  addBox(group, 0.04, 1.08, 2.5, materials.whiteFurniture, 2.87, 0.54, -6.7);
  // Privacy dividers matching office photo (white South, black middle, lime-green North flush against cabinet)
  addBox(group, 0.72, 0.42, 0.04, materials.whiteFurniture, 3.22, 0.95, -5.47);
  addBox(group, 0.58, 0.38, 0.04, materials.blackMetal, 3.14, 0.93, -6.7);
  addBox(group, 0.72, 0.42, 0.04, materials.limeStool, 3.22, 0.95, -7.93);
  for (const dz of [-5.86, -6.7, -7.54]) {
    addMonitor(group, materials, 3.07, 0.74, dz, Math.PI * 0.5);
    addOfficeChair(group, materials, 3.8, dz, -Math.PI * 0.5, materials.blackMetal, false, chairs, 0, 'Marketing Seat');
  }
  addCoffeeMug(group, materials, 3.38, 0.74, -6.26, materials.limeStool);

  // Tall black matte shelving cabinet (0.60m W x 2.15m H x 1.10m D) immediately South of staircase foot
  // Flush along staircase X line (2.94..3.54, Z: -7.95..-9.05), open shelves facing West (-X) corridor!
  const cabX = 3.24;
  const cabZ = -8.5;
  addContactShadow(group, materials, cabX, cabZ, 0.62, 1.12);
  addBox(group, 0.04, 2.15, 1.1, materials.blackMetal, 3.52, 1.075, cabZ); // East solid back panel
  addBox(group, 0.6, 2.15, 0.04, materials.blackMetal, cabX, 1.075, -7.97); // South side panel
  addBox(group, 0.6, 2.15, 0.04, materials.blackMetal, cabX, 1.075, -9.03); // North side panel
  // Closed matte-black lower cabinet doors on West face (y = 0.04..0.72) matching photo
  addBox(group, 0.03, 0.68, 1.04, materials.skirtingDark, 2.95, 0.38, cabZ);
  for (const sy of [0.04, 0.72, 1.08, 1.44, 1.8, 2.13]) {
    addBox(group, 0.56, 0.035, 1.06, materials.blackMetal, cabX - 0.01, sy, cabZ);
  }
  // Neat low-poly binders & box accents visible from the West grass-wall corridor
  addBox(group, 0.24, 0.26, 0.22, materials.cardboard, cabX - 0.06, 0.88, cabZ - 0.22);
  addBox(group, 0.24, 0.28, 0.14, materials.whiteFurniture, cabX - 0.06, 0.89, cabZ + 0.16);
  addBox(group, 0.24, 0.28, 0.08, materials.orangeAccent, cabX - 0.06, 0.89, cabZ + 0.28);
  addBox(group, 0.24, 0.26, 0.3, materials.slateSide, cabX - 0.06, 1.24, cabZ - 0.1);

  // Central Workspace South: low dark-wood & black credenza shifted slightly East
  addContactShadow(group, materials, 5.62, -5.05, 1.54, 0.56);
  addBox(group, 1.48, 0.6, 0.5, materials.mediumWood, 5.62, 0.34, -5.05);
  addBox(group, 1.54, 0.05, 0.56, materials.darkDesk, 5.62, 0.66, -5.05);
  addBox(group, 1.4, 0.04, 0.42, materials.skirtingDark, 5.62, 0.02, -5.05);
  addBox(group, 1.49, 0.03, 0.02, materials.deskEdgeTrim, 5.62, 0.46, -4.8);
  addBox(group, 1.49, 0.03, 0.02, materials.deskEdgeTrim, 5.62, 0.22, -4.8);
  // Lyreco box & shipping cartons on credenza
  addBox(group, 0.34, 0.22, 0.28, lyrecoMat, 5.12, 0.8, -5.02);
  addBox(group, 0.46, 0.28, 0.34, materials.cardboard, 5.68, 0.82, -5.02);
  // Small wood return side table directly NE with parcel boxes & green cutting mat
  addDeskSurface(group, materials, 5.98, -5.78, 0.72, 0.92, materials.mediumWood, 0.72);
  addBox(group, 0.42, 0.015, 0.3, materials.whatsappGreen, 5.96, 0.728, -5.56);
  addBox(group, 0.36, 0.28, 0.32, materials.cardboard, 5.98, 0.86, -5.98);

  // Stacked lime-green plastic stools right beside SW edge of credenza + black mesh waste bin
  for (let s = 0; s < 5; s++) {
    addPlasticStool(group, 4.62, s * 0.09, -5.05, materials.limeStool);
  }
  addBox(group, 0.22, 0.32, 0.22, materials.blackMetal, 5.52, 0.16, -4.68);
  // Orange 3-tier rolling cart tucked between credenza and 6-seater
  addOrangeCart(group, materials, 5.16, -5.85, Math.PI * 0.5);

  // Central Workspace North: Marketing/Drafter 6-seater shifted slightly East (X: 5.03..6.29, Z: -6.30..-9.20)
  addDeskSurface(group, materials, 5.66, -7.75, 1.26, 2.9, materials.lightWood);
  addBox(group, 0.04, 0.34, 2.78, materials.giantYellow, 5.66, 0.91, -7.75);
  for (const dz of [-6.78, -7.75, -8.72]) {
    addMonitor(group, materials, 5.34, 0.74, dz, -Math.PI / 2);
    addOfficeChair(group, materials, 4.82, dz, Math.PI / 2, materials.blackMetal, false, chairs, 0, 'Drafter Seat');
    addMonitor(group, materials, 5.98, 0.74, dz, Math.PI / 2);
    addOfficeChair(group, materials, 6.5, dz, -Math.PI / 2, materials.blackMetal, false, chairs, 0, 'Drafter Seat');
  }
  addCoffeeMug(group, materials, 5.26, 0.74, -7.32);
  addCoffeeMug(group, materials, 6.06, 0.74, -8.28, materials.orangeAccent);
  addPaperTray(group, materials, 5.96, 0.74, -9.02, Math.PI / 2);
  addBox(group, 0.3, 0.28, 0.32, materials.cardboard, 5.86, 0.89, -6.54);
  addBox(group, 0.26, 0.24, 0.26, materials.cardboard, 5.44, 0.86, -6.54);

  // Neat low wooden cabinet + Wi-Fi router under the 3 red CNY knots, plus grey & pink stools
  addContactShadow(group, materials, 5.15, -10.48, 0.94, 0.44);
  addBox(group, 0.9, 0.76, 0.4, materials.mediumWood, 5.15, 0.38, -10.48);
  addBox(group, 0.94, 0.04, 0.44, materials.darkDesk, 5.15, 0.78, -10.48);
  addBox(group, 0.03, 0.2, 0.02, materials.blackMetal, 5.05, 0.5, -10.27);
  addBox(group, 0.03, 0.2, 0.02, materials.blackMetal, 5.25, 0.5, -10.27);
  addBox(group, 0.16, 0.05, 0.12, materials.blackMetal, 5.15, 0.825, -10.48);
  addBox(group, 0.014, 0.14, 0.014, materials.blackMetal, 5.09, 0.91, -10.48);
  addBox(group, 0.014, 0.14, 0.014, materials.blackMetal, 5.21, 0.91, -10.48);
  addPlasticStool(group, 5.9, 0, -10.48, materials.greyStool);
  addPlasticStool(group, 6.28, 0, -10.48, materials.pinkStool);

  // Potted plant directly in front of the shared center pillar (Z = -7.55) between mirrored glass doors
  addPottedPlant(group, materials, 7.3, -7.55, 0.95);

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
      const t = b === 0 ? 0.14 : 0.92;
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

  // Cool LED pools + warm daylight spilling through the Operations North panoramic window
  addLightPool(opsMezz, 6.2, -13.0, 3.4, 3.0, coolLedPoolMat);
  addLightPool(opsMezz, 9.6, -13.0, 3.4, 3.0, coolLedPoolMat);
  addLightPool(opsMezz, 5.6, -14.1, 3.4, 1.8, warmPoolMat, 0.013);
  addLightPool(opsMezz, 9.4, -14.1, 3.4, 1.8, warmPoolMat, 0.013);
  addWindowSunbeam(opsMezz, 5.6, 1.3, -14.55, 2.5, 2.6);
  addWindowSunbeam(opsMezz, 9.4, 1.3, -14.55, 2.5, 2.6);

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
  // Crisp dark skirting inside Operations mezzanine
  addSkirting(opsMezz, 3.7, -11.66, 3.7, -15.0, sk);
  addSkirting(opsMezz, 3.7, -15.0, 11.5, -15.0, sk);
  addSkirting(opsMezz, 11.5, -10.75, 11.5, -15.0, sk);
  addSkirting(opsMezz, 3.72, -10.75, 11.5, -10.75, sk);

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
  addContactShadow(opsMezz, materials, 3.96, -13.42, 0.42, 3.2);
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
    chairs.push({
      id: `chair-${chairs.length}`,
      x: ox,
      y: MEZZANINE_HEIGHT,
      z: -13.9,
      rotY: 0,
      label: 'Operations Seat',
    });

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
    chairs.push({
      id: `chair-${chairs.length}`,
      x: ox,
      y: MEZZANINE_HEIGHT,
      z: -12.1,
      rotY: Math.PI,
      label: 'Operations Seat',
    });
  }
  instSeats.instanceMatrix.needsUpdate = true;
  instBacks.instanceMatrix.needsUpdate = true;
  instStems.instanceMatrix.needsUpdate = true;
  opsMezz.add(instSeats, instBacks, instStems);
  addCoffeeMug(opsMezz, materials, 6.55, 0.74, -13.4, materials.orangeAccent);
  addCoffeeMug(opsMezz, materials, 8.55, 0.74, -12.6);
  addPaperTray(opsMezz, materials, 5.52, 0.74, -12.66);
  addPaperTray(opsMezz, materials, 10.22, 0.74, -13.3);

  // Highlighted SO Printer / Dispatch Desk (SOP Step 2)
  addContactShadow(opsMezz, materials, 5.42, -11.1, 0.64, 0.5);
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
  // Closed West wall Z: 0..-3.85 (orange outside / white inside); North-only doorway!
  // ------------------------------------------------------------------
  addWallSegment(group, 6.28, 0, 6.28, -3.85, 1.8, 0.08, materials.orangeAccent);
  addWallSegment(group, 6.36, 0, 6.36, -3.85, 1.8, 0.08, materials.wallWhite);
  // Crisp doorframe trim posts flanking North-only doorway (Z = -3.85, X: 6.41..7.92)
  addBox(group, 0.14, 1.86, 0.1, materials.slatePlinth, 6.36, 0.93, -3.85);
  addBox(group, 0.14, 1.86, 0.1, materials.slatePlinth, 7.92, 0.93, -3.85);
  // Single shared partition wall joining Accounts & HR and Lady Boss (Z = -3.85)
  addWallSegment(group, 7.92, -3.85, 11.5, -3.85, 2.39, T, materials.wallWhite);

  // 5-seater desk cluster: 3 chairs on North doorway row (Z = -2.86), 2 chairs on South / orange-wall row (Z = -1.18)
  addDeskSurface(group, materials, 9.35, -2.02, 2.24, 1.18, materials.lightWood);
  addBox(group, 2.16, 0.22, 0.04, materials.darkDesk, 9.35, 0.85, -2.02);
  // North row closer to Accounts & HR doorway: 3 seats + 3 monitors facing South (0)
  for (let i = 0; i < 3; i++) {
    const ax = 8.6 + i * 0.75;
    addMonitor(
      group,
      materials,
      ax,
      0.74,
      -2.3,
      Math.PI,
      i === 0 ? materials.synergixGlow : materials.screenGlow,
    );
    addOfficeChair(group, materials, ax, -2.86, 0, materials.blackMetal, false, chairs, 0, 'Accounts & HR Seat');
  }
  // South row closer to orange accent wall: 2 seats + 2 monitors facing North (Math.PI)
  for (const ax of [8.92, 9.78]) {
    addMonitor(group, materials, ax, 0.74, -1.74, 0);
    addOfficeChair(group, materials, ax, -1.18, Math.PI, materials.blackMetal, false, chairs, 0, 'Accounts & HR Seat');
  }
  addCoffeeMug(group, materials, 8.56, 0.74, -1.68, materials.orangeAccent);
  addCoffeeMug(group, materials, 10.18, 0.74, -2.28);
  addPaperTray(group, materials, 10.2, 0.74, -1.78, Math.PI / 2);
  addPaperTray(group, materials, 8.52, 0.74, -1.55);

  // 4 tall black-and-wood glass cabinets lined flush along WEST interior wall (facing East +X)
  addContactShadow(group, materials, 6.62, -1.32, 0.44, 2.3);
  for (let i = 0; i < 4; i++) {
    const cz = -0.48 - i * 0.56;
    addBox(group, 0.34, 2.05, 0.54, materials.blackMetal, 6.58, 1.025, cz);
    addBox(group, 0.04, 1.9, 0.48, materials.mediumWood, 6.76, 1.02, cz);
    addBox(group, 0.05, 1.66, 0.36, materials.clearGlass, 6.79, 1.06, cz);
    addBox(group, 0.1, 0.2, 0.34, materials.cnyRed, 6.66, 1.42, cz);
    addBox(group, 0.1, 0.2, 0.34, materials.blueJug, 6.66, 1.08, cz);
  }

  // Grey 4-drawer filing cabinet + orange cart + lime stool in NW inside corner (North doorway clear!)
  addContactShadow(group, materials, 6.66, -2.82, 0.5, 0.52);
  addBox(group, 0.46, 1.24, 0.48, materials.greyStool, 6.66, 0.62, -2.82);
  for (let d = 0; d < 4; d++) {
    addBox(group, 0.04, 0.04, 0.18, materials.chrome, 6.9, 0.24 + d * 0.29, -2.82);
  }
  addOrangeCart(group, materials, 6.64, -3.32, 0);
  addPlasticStool(group, 6.9, 0, -2.92, materials.limeStool);

  // Small white plant shelf moved onto East cutaway wall (low accent ledge, unobstructed view)
  addBox(group, 0.16, 0.05, 1.15, materials.whiteFurniture, 11.34, 0.66, -1.8);
  for (let p = 0; p < 3; p++) {
    addPottedPlant(group, materials, 11.34, -1.45 - p * 0.35, 0.24, 0.69);
  }

  // Highlighted glowing Synergix Terminal & Invoicing Counter (SOP Steps 3 & 6)
  const accBeacon = createStationBeacon(
    materials,
    7.65,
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
  // Shared Lady Boss / Boss partition wall (Accounts/Lady Boss shared wall is at Z = -3.85 above)
  addWallSegment(group, 7.37, -7.55, 11.5, -7.55, 1.45, T, materials.wallWhite);
  // Shared white structural center pillar connecting Lady Boss (7.92) & Boss (7.37) glass fronts
  addBox(group, 0.62, 2.39, 0.18, materials.wallWhite, 7.64, 1.195, -7.55);

  // Lady Boss frosted glass: solid glass + LEGATE decal on SOUTH (Z: -3.85..-6.40), doorway on NORTH (Z: -6.40..-7.40)
  addWallSegment(group, 7.92, -3.85, 7.92, -6.4, 2.25, 0.05, materials.frostedGlass);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.92, 1.15, -3.85);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.92, 1.15, -6.4);
  addGlassDoorHandle(group, materials, 7.92, 1.12, -6.48); // brushed-chrome double-sided door pull handle
  addWallSegment(group, 7.92, -3.85, 7.92, -7.55, 0.14, 0.1, materials.wallWhite, 2.25);
  const lbDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.46), glassDecalMat);
  lbDecal.rotation.y = -Math.PI / 2;
  lbDecal.position.set(7.89, 1.25, -5.12);
  group.add(lbDecal);

  // Lady Boss Desk rotated 90° N–S (0.80m W x 1.62m D), boss facing West (-X) outward
  addDeskSurface(group, materials, 9.52, -6.08, 0.8, 1.62, materials.lightWood);
  addBox(group, 0.04, 0.56, 1.48, materials.deskEdgeTrim, 9.15, 0.42, -6.08);
  addBox(group, 0.05, 0.04, 1.62, materials.gold, 9.13, 0.72, -6.08);
  addBox(group, 0.44, 0.015, 0.78, materials.blackMetal, 9.52, 0.745, -6.08);
  addBox(group, 0.3, 0.04, 0.22, materials.cnyRed, 9.5, 0.77, -6.4);
  addMonitor(group, materials, 9.48, 0.74, -5.65, Math.PI / 2);
  addCoffeeMug(group, materials, 9.62, 0.74, -6.12, materials.orangeAccent);
  addExecutiveDeskLamp(group, materials, 9.58, 0.74, -6.62, -0.45);
  addOfficeChair(group, materials, 10.22, -6.08, -Math.PI / 2, materials.orangeAccent, true, chairs, 0, 'Lady Boss Seat');
  addOfficeChair(group, materials, 8.78, -5.66, Math.PI / 2, materials.orangeAccent, true, chairs, 0, 'Visitor Seat');
  addOfficeChair(group, materials, 8.78, -6.5, Math.PI / 2, materials.orangeAccent, true, chairs, 0, 'Visitor Seat');
  // Low East-wall shelving behind Lady Boss executive chair (keeps SE isometric view open)
  addContactShadow(group, materials, 11.2, -6.1, 0.42, 2.3);
  addBox(group, 0.36, 0.92, 2.3, materials.blackMetal, 11.2, 0.46, -6.1);
  addBox(group, 0.04, 0.82, 0.72, materials.mediumWood, 11.01, 0.46, -5.35);
  addBox(group, 0.04, 0.82, 0.72, materials.mediumWood, 11.01, 0.46, -6.85);
  addBox(group, 0.025, 0.16, 0.025, materials.chrome, 10.985, 0.56, -5.62);
  addBox(group, 0.025, 0.16, 0.025, materials.chrome, 10.985, 0.56, -6.58);

  // Boss frosted glass: doorway on SOUTH (Z: -7.70..-8.70), solid glass + LEGATE decal on NORTH (Z: -8.70..-10.75)
  addWallSegment(group, 7.37, -8.7, 7.37, -10.75, 2.25, 0.05, materials.frostedGlass);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.37, 1.15, -8.7);
  addBox(group, 0.08, 2.3, 0.08, materials.blackMetal, 7.37, 1.15, -10.75);
  addGlassDoorHandle(group, materials, 7.37, 1.12, -8.62); // brushed-chrome double-sided door pull handle
  addWallSegment(group, 7.37, -7.55, 7.37, -10.75, 0.14, 0.1, materials.wallWhite, 2.25);
  const bDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.46), glassDecalMat);
  bDecal.rotation.y = -Math.PI / 2;
  bDecal.position.set(7.34, 1.25, -9.72);
  group.add(bDecal);

  // Boss Executive Desk rotated 90° N–S (0.84m W x 1.75m D), boss facing West (-X) outward
  addDeskSurface(group, materials, 9.38, -9.15, 0.84, 1.75, materials.darkDesk);
  addBox(group, 0.04, 0.56, 1.6, materials.blackMetal, 8.99, 0.42, -9.15);
  addBox(group, 0.08, 0.05, 1.77, materials.mediumWood, 8.97, 0.72, -9.15);
  addBox(group, 0.24, 0.06, 0.32, materials.whiteFurniture, 9.38, 0.77, -9.55);
  addMonitor(group, materials, 9.34, 0.74, -8.72, Math.PI / 2);
  addCoffeeMug(group, materials, 9.46, 0.74, -9.16);
  addExecutiveDeskLamp(group, materials, 9.46, 0.74, -9.72, -0.35);
  addOfficeChair(group, materials, 10.12, -9.15, -Math.PI / 2, materials.cognacLeather, true, chairs, 0, 'Boss Seat');
  addOfficeChair(group, materials, 8.6, -8.7, Math.PI / 2, materials.brownLeather, true, chairs, 0, 'Visitor Seat');
  addOfficeChair(group, materials, 8.6, -9.6, Math.PI / 2, materials.brownLeather, true, chairs, 0, 'Visitor Seat');
  // Low East-wall shelving behind Boss executive chair (keeps SE isometric view open)
  addContactShadow(group, materials, 11.2, -9.15, 0.42, 2.5);
  addBox(group, 0.38, 0.96, 2.5, materials.blackMetal, 11.2, 0.48, -9.15);
  addBox(group, 0.4, 0.05, 2.4, materials.mediumWood, 11.2, 0.96, -9.15);
  addBox(group, 0.025, 0.16, 0.025, materials.chrome, 11.0, 0.62, -8.45);
  addBox(group, 0.025, 0.16, 0.025, materials.chrome, 11.0, 0.62, -9.15);
  addBox(group, 0.025, 0.16, 0.025, materials.chrome, 11.0, 0.62, -9.85);
  addBox(group, 0.16, 0.26, 0.16, materials.gold, 11.18, 1.12, -9.95);
  addWallFrame(group, 0.42, 0.96, materials.darkDesk, calligraphyMat, 8.05, 1.65, -10.64, 0);
  addWallFrame(group, 0.42, 0.96, materials.darkDesk, calligraphyMat, 8.6, 1.65, -10.64, 0);
  addWallFrame(group, 0.78, 0.96, materials.gold, petraArtMat, 10.45, 1.5, -10.64, 0);

  // ------------------------------------------------------------------
  // 7. STORAGE / TEA ROOM (Deep recessed indentation at X = 0.00!), 6×3 LOCKERS, TOILET & PANTRY
  // ------------------------------------------------------------------
  // Recessed Tea Room concrete back wall along X = 0.00 (0.75m deep behind protruding grass wall!)
  addWallSegment(group, 0, -7.2, 0, -10.5, WALL_H, T, materials.wallConcrete);
  addWallSegment(group, 0, -10.5, 0, -15.0, WALL_H, T, materials.wallWhite);
  // Concrete partition backing Tea Room & 6×3 locker bank
  addWallSegment(group, 0, -10.5, 1.9, -10.5, 1.85, T, materials.wallConcrete);

  // Framed ship painting mounted flush on recessed X = 0.00 concrete wall
  addWallFrame(group, 1.18, 0.74, materials.gold, shipArtMat, 0.1, 1.68, -8.85, Math.PI / 2);

  // Tea Room seating nestled cleanly inside the deep X = 0.00 indentation (Z: -7.55..-10.38)
  addContactShadow(group, materials, 0.4, -7.85, 0.62, 0.6);
  addBox(group, 0.56, 0.36, 0.54, materials.blackMetal, 0.4, 0.25, -7.85);
  addBox(group, 0.56, 0.62, 0.14, materials.blackMetal, 0.4, 0.48, -7.61); // backrest on South edge facing North
  addBox(group, 0.1, 0.48, 0.48, materials.blackMetal, 0.14, 0.36, -7.85); // West arm
  addBox(group, 0.1, 0.48, 0.48, materials.blackMetal, 0.66, 0.36, -7.85); // East arm
  chairs.push({
    id: 'chair-tearoom',
    x: 0.4,
    y: 0,
    z: -7.85,
    rotY: Math.PI,
    label: 'Tea Room Armchair',
  });

  // Blue water jug tucked neatly beside the armchair inside the alcove
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 12), materials.blueJug);
  jug.position.set(0.96, 0.21, -8.12);
  const jugNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.08, 10), materials.blueJug);
  jugNeck.position.set(0.96, 0.46, -8.12);
  group.add(jug, jugNeck);

  // Black slatted tea-brewing table rotated 90° (long axis E-W across from armchair)
  addContactShadow(group, materials, 0.52, -8.82, 0.92, 0.58);
  addBox(group, 0.88, 0.06, 0.54, materials.blackMetal, 0.52, 0.66, -8.82);
  for (const lx of [0.14, 0.9]) {
    addBox(group, 0.05, 0.64, 0.5, materials.blackMetal, lx, 0.32, -8.82);
  }
  addBox(group, 0.46, 0.04, 0.34, materials.mediumWood, 0.52, 0.71, -8.82);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 10), materials.chrome);
  kettle.position.set(0.68, 0.82, -8.82);
  group.add(kettle);

  addContactShadow(group, materials, 0.65, -10.18, 1.0, 0.4);
  addBox(group, 0.64, 1.32, 0.34, materials.whiteFurniture, 0.4, 0.66, -10.18);
  addBox(group, 0.42, 1.62, 0.36, materials.darkDesk, 0.94, 0.81, -10.18);

  // 6×3 Black-and-White Locker Bank back-to-back with Tea Room partition facing grey toilet door (-Z)!
  addContactShadow(group, materials, 0.98, -10.79, 1.82, 0.46);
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
  let toiletVacant = true;
  let toiletTargetAngle = 0.72;
  const toggleToiletDoor = (): boolean => {
    toiletVacant = !toiletVacant;
    toiletTargetAngle = toiletVacant ? 0.72 : 0.12;
    return toiletVacant;
  };
  animate.push((_elapsed, dt) => {
    if (Math.abs(wcDoor.rotation.y - toiletTargetAngle) > 0.004) {
      wcDoor.rotation.y = THREE.MathUtils.lerp(
        wcDoor.rotation.y,
        toiletTargetAngle,
        1 - Math.exp(-8 * dt),
      );
    }
  });
  // Green VACANT door hanger sign
  const vacantSign = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.4), vacantMat);
  vacantSign.position.set(1.76, 1.25, -12.56);
  group.add(vacantSign);
  // Toilet bowl inside
  addBox(group, 0.38, 0.46, 0.22, materials.whiteFurniture, 0.65, 0.45, -14.65);
  addBox(group, 0.36, 0.36, 0.46, materials.whiteFurniture, 0.65, 0.18, -14.32);

  // PANTRY (X: 1.88..3.70, Z: -11.75..-15.00)
  // Black Toshiba fridge directly behind relocated staircase along right Pantry wall
  addContactShadow(group, materials, 3.32, -12.14, 0.66, 0.72);
  addBox(group, 0.64, 1.82, 0.7, materials.blackMetal, 3.32, 0.91, -12.14);
  const reminderWest = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.36), reminderMat);
  reminderWest.rotation.y = -Math.PI / 2;
  reminderWest.position.set(2.99, 1.35, -12.14);
  const reminderSouth = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.34), reminderMat);
  reminderSouth.position.set(3.32, 1.35, -11.78);
  group.add(reminderWest, reminderSouth);

  // White Happie water dispenser against Toilet East wall
  addContactShadow(group, materials, 2.04, -13.05, 0.36, 0.38);
  addBox(group, 0.3, 1.12, 0.34, materials.whiteFurniture, 2.04, 0.56, -13.05);
  addBox(group, 0.04, 0.14, 0.26, materials.blackMetal, 2.2, 0.88, -13.05);

  // Wood lower pantry cabinets, countertop, microwave, air fryer & upper light-beige cabinets
  addContactShadow(group, materials, 3.35, -13.75, 0.62, 2.26);
  addBox(group, 0.58, 0.86, 2.24, materials.mediumWood, 3.35, 0.43, -13.75);
  addBox(group, 0.62, 0.05, 2.28, materials.whiteFurniture, 3.35, 0.88, -13.75);
  addBox(group, 0.36, 0.26, 0.46, materials.blackMetal, 3.35, 1.03, -13.28); // microwave
  addBox(group, 0.28, 0.3, 0.28, materials.blackMetal, 3.35, 1.05, -14.22); // air fryer
  addCoffeeMug(group, materials, 3.26, 0.905, -13.78, materials.orangeAccent);
  addBox(group, 0.34, 0.56, 2.2, materials.whiteFurniture, 3.47, 1.92, -13.75); // upper cabinets
  // Warm daylight spilling through the Pantry North window
  addLightPool(group, 2.78, -14.1, 1.65, 1.75, warmPoolMat, 0.013);
  addWindowSunbeam(group, 2.78, 1.25, -14.55, 1.4, 2.5);

  // ------------------------------------------------------------------
  // 8. FIRST-PERSON 6.2m HIGH INDUSTRIAL CEILING & SOLID SUITE WALLS
  // (hidden in Isometric / Overview so cutaway views remain open)
  // ------------------------------------------------------------------
  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'office-ceiling-fp';
  ceilingGroup.visible = false;
  group.add(ceilingGroup);

  const CEIL_Y = 6.2;
  const LED_MAIN_Y = 3.85;
  const LED_OPS_Y = 4.65;
  const DUCT_Y = 4.25;

  const addCeilingSlab = (
    cx: number,
    y: number,
    cz: number,
    w: number,
    d: number,
  ) => {
    const slab = new THREE.Mesh(new THREE.PlaneGeometry(w, d), materials.ceilingWhite);
    slab.rotation.x = Math.PI / 2; // faces downward (-Y) for interior view
    slab.position.set(cx, y, cz);
    ceilingGroup.add(slab);
  };

  // Continuous 6.2m high matte off-white ceiling slab spanning all of #09-32 (including Operations mezzanine)
  addCeilingSlab(5.75, CEIL_Y, -7.5, 11.5, 15.0);

  // Subtle transverse industrial ceiling beams across X
  for (const bz of [-2.4, -5.8, -9.4, -12.8]) {
    addBox(ceilingGroup, 11.5, 0.22, 0.16, materials.whiteFurniture, 5.75, CEIL_Y - 0.11, bz);
  }

  // ---- SOLID FULL-HEIGHT EXTERIOR & SUITE WALLS UP TO y = 6.2m ----
  // NO upper clerestory windows and NO East windows in Accounts, Lady Boss, or Boss!
  // East exterior wall (ground floor Z: 0..-10.75) — 100% solid matte white
  addWallSegment(ceilingGroup, 11.5, 0, 11.5, -10.75, CEIL_Y - CUT_H, T, materials.wallWhite, CUT_H);
  // Operations East exterior wall (Z: -10.75..-15.0) — 100% solid matte white
  addWallSegment(
    ceilingGroup,
    11.5,
    -10.75,
    11.5,
    -15.0,
    CEIL_Y - (MEZZANINE_HEIGHT + CUT_H),
    T,
    materials.wallWhite,
    MEZZANINE_HEIGHT + CUT_H,
  );
  // South exterior wall (Z = 0, X: 0.75..11.5) — 100% solid matte white (zero upper windows)
  addWallSegment(ceilingGroup, 0.75, 0, 11.5, 0, CEIL_Y - CUT_H, T, materials.wallWhite, CUT_H);

  // Accounts & HR interior walls up to 6.2m
  addWallSegment(ceilingGroup, 6.28, 0, 6.28, -3.85, CEIL_Y - 1.8, 0.08, materials.orangeAccent, 1.8);
  addWallSegment(ceilingGroup, 6.36, 0, 6.36, -3.85, CEIL_Y - 1.8, 0.08, materials.wallWhite, 1.8);
  // North doorway transom (X: 6.32..7.92, Z = -3.85)
  addWallSegment(ceilingGroup, 6.32, -3.85, 7.92, -3.85, CEIL_Y - 1.86, T, materials.wallWhite, 1.86);
  // Shared Accounts & HR / Lady Boss partition wall (X: 7.92..11.5, Z = -3.85)
  addWallSegment(ceilingGroup, 7.92, -3.85, 11.5, -3.85, CEIL_Y - 2.39, T, materials.wallWhite, 2.39);

  // Lady Boss & Boss interior walls & glass transoms up to 6.2m (solid matte white, no upper windows)
  addWallSegment(ceilingGroup, 7.37, -7.55, 11.5, -7.55, CEIL_Y - 1.45, T, materials.wallWhite, 1.45);
  addBox(ceilingGroup, 0.62, CEIL_Y - 2.39, 0.18, materials.wallWhite, 7.64, 2.39 + (CEIL_Y - 2.39) * 0.5, -7.55);
  addWallSegment(ceilingGroup, 7.92, -3.85, 7.92, -7.55, CEIL_Y - 2.39, 0.1, materials.wallWhite, 2.39);
  addWallSegment(ceilingGroup, 7.37, -7.55, 7.37, -10.75, CEIL_Y - 2.39, 0.1, materials.wallWhite, 2.39);

  // Operations mezzanine South/West/North closures up to 6.2m (keeps real-life North panoramic window)
  addWallSegment(ceilingGroup, 3.7, -10.75, 11.5, -10.75, CEIL_Y - 2.4, T, materials.wallWhite, 2.4);
  addWallSegment(
    ceilingGroup,
    3.7,
    -11.66,
    3.7,
    -15.0,
    CEIL_Y - (MEZZANINE_HEIGHT + WALL_H),
    T,
    materials.wallWhite,
    MEZZANINE_HEIGHT + WALL_H,
  );
  addWallSegment(
    ceilingGroup,
    3.7,
    -10.75,
    3.7,
    -11.66,
    CEIL_Y - (MEZZANINE_HEIGHT + 2.15),
    T,
    materials.wallWhite,
    MEZZANINE_HEIGHT + 2.15,
  );
  addWallSegment(
    ceilingGroup,
    3.7,
    -15.0,
    11.5,
    -15.0,
    CEIL_Y - (MEZZANINE_HEIGHT + WALL_H),
    T,
    materials.wallWhite,
    MEZZANINE_HEIGHT + WALL_H,
  );

  // West grass wall, Tea Room concrete fascia, Pantry & Toilet closures up to 6.2m
  addBox(ceilingGroup, 0.75, 0.55, 7.2, materials.grassWall, 0.375, WALL_H + 0.275, -3.6);
  addBox(ceilingGroup, 0.75, CEIL_Y - 3.15, 7.2, materials.wallWhite, 0.375, 3.15 + (CEIL_Y - 3.15) * 0.5, -3.6);
  addBox(ceilingGroup, 0.16, 0.55, 3.3, materials.blackMetal, 0.08, WALL_H + 0.275, -8.85);
  addBox(ceilingGroup, 0.16, CEIL_Y - 3.15, 3.3, materials.wallWhite, 0.08, 3.15 + (CEIL_Y - 3.15) * 0.5, -8.85);
  addWallSegment(ceilingGroup, 0, -10.5, 0, -15.0, CEIL_Y - WALL_H, T, materials.wallWhite, WALL_H);
  addWallSegment(ceilingGroup, 0, -15.0, 3.7, -15.0, CEIL_Y - WALL_H, T, materials.wallWhite, WALL_H);
  // Toilet East & South walls extended to 6.2m (door X: 0.85..1.65 stays open below 1.98m)
  addWallSegment(ceilingGroup, 1.88, -12.65, 1.88, -15.0, CEIL_Y - 1.85, T, materials.wallWhite, 1.85);
  addWallSegment(ceilingGroup, 0, -12.65, 0.85, -12.65, CEIL_Y - 1.85, T, materials.wallWhite, 1.85);
  addWallSegment(ceilingGroup, 1.65, -12.65, 1.88, -12.65, CEIL_Y - 1.85, T, materials.wallWhite, 1.85);
  addWallSegment(ceilingGroup, 0.85, -12.65, 1.65, -12.65, CEIL_Y - 1.98, T, materials.wallWhite, 1.98);

  // ---- HANGING LED LIGHT PANELS (suspended from 6.2m ceiling on slim chrome rods) ----
  const addHangingLedPanel = (x: number, hangY: number, z: number, w: number, d: number) => {
    addBox(ceilingGroup, w + 0.05, 0.03, d + 0.05, materials.chrome, x, hangY, z);
    addBox(ceilingGroup, w, 0.02, d, materials.ledPanelGlow, x, hangY - 0.02, z);
    const rodLen = CEIL_Y - hangY;
    const rodMidY = hangY + rodLen * 0.5;
    if (w >= d) {
      addBox(ceilingGroup, 0.016, rodLen, 0.016, materials.chrome, x - w * 0.36, rodMidY, z);
      addBox(ceilingGroup, 0.016, rodLen, 0.016, materials.chrome, x + w * 0.36, rodMidY, z);
    } else {
      addBox(ceilingGroup, 0.016, rodLen, 0.016, materials.chrome, x, rodMidY, z - d * 0.36);
      addBox(ceilingGroup, 0.016, rodLen, 0.016, materials.chrome, x, rodMidY, z + d * 0.36);
    }
  };

  // Main office LED light rows (matching office photo)
  for (const lz of [-1.65, -5.35, -8.45]) {
    addHangingLedPanel(1.35, LED_MAIN_Y, lz, 0.3, 1.25);
    addHangingLedPanel(3.45, LED_MAIN_Y, lz, 0.3, 1.25);
    addHangingLedPanel(5.65, LED_MAIN_Y, lz, 0.3, 1.25);
  }
  addHangingLedPanel(1.35, LED_MAIN_Y, -12.6, 0.3, 1.25); // Pantry/Toilet corridor
  for (const lz of [-1.85, -5.7, -9.15]) {
    addHangingLedPanel(9.35, LED_MAIN_Y, lz, 1.25, 0.3);
  }
  // Operations mezzanine LED light rows (2 x 3)
  for (const lx of [5.55, 7.95, 10.2]) {
    addHangingLedPanel(lx, LED_OPS_Y, -11.95, 1.25, 0.3);
    addHangingLedPanel(lx, LED_OPS_Y, -13.95, 1.25, 0.3);
  }

  // ---- HANGING 4-WAY AC CASSETTES (suspended with 4 chrome corner drop rods) ----
  const addHangingAcCassette = (x: number, hangY: number, z: number) => {
    addBox(ceilingGroup, 0.9, 0.2, 0.9, materials.whiteFurniture, x, hangY + 0.1, z);
    // 4 perimeter dark supply air louvers on underside
    addBox(ceilingGroup, 0.62, 0.012, 0.06, materials.skirtingDark, x, hangY - 0.008, z - 0.34);
    addBox(ceilingGroup, 0.62, 0.012, 0.06, materials.skirtingDark, x, hangY - 0.008, z + 0.34);
    addBox(ceilingGroup, 0.06, 0.012, 0.62, materials.skirtingDark, x - 0.34, hangY - 0.008, z);
    addBox(ceilingGroup, 0.06, 0.012, 0.62, materials.skirtingDark, x + 0.34, hangY - 0.008, z);
    for (let s = -2; s <= 2; s++) {
      addBox(ceilingGroup, 0.44, 0.012, 0.028, materials.slateSide, x, hangY - 0.008, z + s * 0.075);
    }
    const rodLen = CEIL_Y - (hangY + 0.2);
    const rodMidY = hangY + 0.2 + rodLen * 0.5;
    for (const dx of [-0.39, 0.39]) {
      for (const dz of [-0.39, 0.39]) {
        addBox(ceilingGroup, 0.018, rodLen, 0.018, materials.chrome, x + dx, rodMidY, z + dz);
      }
    }
  };
  addHangingAcCassette(6.55, 4.25, -5.85);
  addHangingAcCassette(4.65, 4.25, -2.05);
  addHangingAcCassette(7.95, 4.95, -12.95);

  // ---- SUSPENDED WHITE CYLINDRICAL AC DUCTING (hung cleanly from y = 6.2m) ----
  const ductRodLen = CEIL_Y - DUCT_Y;
  const ductRodMidY = DUCT_Y + ductRodLen * 0.5;

  // Main cross duct over Product/IT & doorway bay (clears X = 0.75 protruding grass wall)
  const mainDuct = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 5.1, 14),
    materials.ductWhite,
  );
  mainDuct.rotation.z = Math.PI / 2;
  mainDuct.position.set(3.45, DUCT_Y, -3.2);
  ceilingGroup.add(mainDuct);
  for (const hx of [1.4, 2.7, 4.0, 5.3]) {
    const clamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.195, 0.04, 14),
      materials.chrome,
    );
    clamp.rotation.z = Math.PI / 2;
    clamp.position.set(hx, DUCT_Y, -3.2);
    ceilingGroup.add(clamp);
    addBox(ceilingGroup, 0.024, ductRodLen, 0.024, materials.chrome, hx, ductRodMidY, -3.2);
  }
  addBox(ceilingGroup, 0.48, 0.024, 0.14, materials.skirtingDark, 2.05, DUCT_Y - 0.18, -3.2);
  addBox(ceilingGroup, 0.48, 0.024, 0.14, materials.skirtingDark, 4.65, DUCT_Y - 0.18, -3.2);

  // South branch cylindrical duct running over Product/IT bay
  const branchDuct = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 2.35, 12),
    materials.ductWhite,
  );
  branchDuct.rotation.x = Math.PI / 2;
  branchDuct.position.set(3.6, DUCT_Y, -2.02);
  ceilingGroup.add(branchDuct);
  for (const hz of [-1.2, -2.5]) {
    const bClamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.165, 0.04, 12),
      materials.chrome,
    );
    bClamp.rotation.x = Math.PI / 2;
    bClamp.position.set(3.6, DUCT_Y, hz);
    ceilingGroup.add(bClamp);
    addBox(ceilingGroup, 0.024, ductRodLen, 0.024, materials.chrome, 3.6, ductRodMidY, hz);
  }
  const branchCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.152, 0.152, 0.04, 12),
    materials.chrome,
  );
  branchCap.rotation.x = Math.PI / 2;
  branchCap.position.set(3.6, DUCT_Y, -0.84);
  ceilingGroup.add(branchCap);

  // Central open-floor overhead duct running North-South (Marketing/Drafter bay)
  const centralDuctY = DUCT_Y + 0.3;
  const centralRodLen = CEIL_Y - centralDuctY;
  const centralRodMidY = centralDuctY + centralRodLen * 0.5;
  const centralDuct = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 5.4, 12),
    materials.ductWhite,
  );
  centralDuct.rotation.x = Math.PI / 2;
  centralDuct.position.set(4.55, centralDuctY, -6.8);
  ceilingGroup.add(centralDuct);
  for (const hz of [-4.6, -6.8, -9.0]) {
    const cClamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.04, 12),
      materials.chrome,
    );
    cClamp.rotation.x = Math.PI / 2;
    cClamp.position.set(4.55, centralDuctY, hz);
    ceilingGroup.add(cClamp);
    addBox(ceilingGroup, 0.024, centralRodLen, 0.024, materials.chrome, 4.55, centralRodMidY, hz);
  }
  addBox(ceilingGroup, 0.14, 0.024, 0.48, materials.skirtingDark, 4.55, centralDuctY - 0.16, -5.7);
  addBox(ceilingGroup, 0.14, 0.024, 0.48, materials.skirtingDark, 4.55, centralDuctY - 0.16, -7.9);

  return { group, animate, beacons, chairs, ceilingGroup, triggerGong, toggleToiletDoor };
}
