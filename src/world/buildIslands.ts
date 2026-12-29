import * as THREE from 'three';
import {
  createFloorDecal,
  createStationBeacon,
  type StationBeaconHandle,
} from './buildAvatar';
import type { BuiltWorldPart } from './buildOffice';
import { addBox, addDioramaPlinth, addWallSegment } from './helpers';
import type { MaterialPalette } from './materials';
import {
  createGiantSignTexture,
  createNoodlesPromoSignTexture,
  createProductionSignTexture,
  createShowroomSignTexture,
  createSignpostTexture,
  createWhatsAppEdoTexture,
} from './textures';
import type { AnimatedHook, SopStationId } from './types';

function addBridge(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  curbSides: Array<'N' | 'S' | 'E' | 'W'>,
): void {
  addDioramaPlinth(parent, materials, minX, maxX, minZ, maxZ, materials.concreteWalkway, 0.36);

  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const w = maxX - minX;
  const d = maxZ - minZ;

  if (curbSides.includes('N')) addBox(parent, w, 0.14, 0.12, materials.walkwayCurb, cx, 0.07, minZ + 0.06);
  if (curbSides.includes('S')) addBox(parent, w, 0.14, 0.12, materials.walkwayCurb, cx, 0.07, maxZ - 0.06);
  if (curbSides.includes('W')) addBox(parent, 0.12, 0.14, d, materials.walkwayCurb, minX + 0.06, 0.07, cz);
  if (curbSides.includes('E')) addBox(parent, 0.12, 0.14, d, materials.walkwayCurb, maxX - 0.06, 0.07, cz);
}

export function buildIslands(materials: MaterialPalette): BuiltWorldPart {
  const group = new THREE.Group();
  group.name = 'legate-exterior-islands';
  const animate: AnimatedHook[] = [];
  const beacons: Partial<Record<SopStationId, StationBeaconHandle>> = {};

  const giantSignMat = new THREE.MeshBasicMaterial({
    map: createGiantSignTexture(materials.registry),
  });
  const noodlesSignMat = new THREE.MeshBasicMaterial({
    map: createNoodlesPromoSignTexture(materials.registry),
  });
  const showroomSignMat = new THREE.MeshBasicMaterial({
    map: createShowroomSignTexture(materials.registry),
  });
  const productionSignMat = new THREE.MeshBasicMaterial({
    map: createProductionSignTexture(materials.registry),
  });
  const whatsappMat = new THREE.MeshBasicMaterial({
    map: createWhatsAppEdoTexture(materials.registry),
  });
  const signpostMat = new THREE.MeshBasicMaterial({
    map: createSignpostTexture(materials.registry),
  });

  // ------------------------------------------------------------------
  // ELEVATED WALKWAYS & JUNCTION HUB PLAZA
  // ------------------------------------------------------------------
  addBridge(group, materials, -6.5, -1.64, -4.2, -2.2, ['N', 'S']);
  addBridge(group, materials, -9.5, -6.5, -5.0, -1.5, []);
  const guideStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 0.18),
    new THREE.MeshBasicMaterial({ color: 0xfb8c00 }),
  );
  guideStrip.rotation.x = -Math.PI / 2;
  guideStrip.position.set(-4.07, 0.01, -3.2);
  group.add(guideStrip);

  addBridge(group, materials, -9.0, -7.0, -1.5, 2.0, ['E', 'W']);
  addBridge(group, materials, -11.5, -9.5, -4.2, -2.2, ['N', 'S']);
  addBridge(group, materials, -9.5, -7.5, -8.5, -5.0, ['E', 'W']);
  addBridge(group, materials, -19.0, -17.0, -5.5, -3.5, ['N', 'S']);

  const postG = new THREE.Group();
  postG.position.set(-6.9, 0, -4.65);
  addBox(postG, 0.12, 1.9, 0.12, materials.slatePlinth, 0, 0.95, 0);
  const arrow1 = addBox(postG, 0.95, 0.24, 0.06, signpostMat, 0.35, 1.65, 0);
  arrow1.rotation.y = Math.PI;
  addBox(postG, 0.85, 0.22, 0.06, materials.giantGreen, -0.2, 1.38, 0.15, Math.PI * 0.5);
  addBox(postG, 0.82, 0.22, 0.06, materials.orangeAccent, -0.35, 1.12, 0);
  group.add(postG);

  // ------------------------------------------------------------------
  // 1. GIANT HYPERMARKET @ TAMPINES (South-West Island — Act 1)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -12.5, -4.5, 2.0, 9.0, materials.giantFloor, 0.72);
  group.add(
    createFloorDecal(materials, 'Giant Tampines', 'Act 1 • POS Warm-Up', '#2E7D32', -8.0, 3.05, 2.8, 0),
  );

  addWallSegment(group, -12.5, 2.0, -12.5, 9.0, 2.8, 0.18, materials.giantGreen);
  addWallSegment(group, -12.5, 2.0, -9.2, 2.0, 2.6, 0.18, materials.giantGreen);
  addBox(group, 0.28, 0.34, 7.1, materials.giantYellow, -12.36, 2.52, 5.5);
  addBox(group, 3.4, 0.34, 0.24, materials.giantYellow, -10.85, 2.42, 2.08);
  addBox(group, 0.24, 1.28, 4.2, materials.giantGreen, -12.42, 3.44, 5.5);
  const giantSignFront = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.16), giantSignMat);
  giantSignFront.rotation.y = Math.PI / 2;
  giantSignFront.position.set(-12.28, 3.44, 5.5);
  group.add(giantSignFront);
  addWallSegment(group, -12.5, 9.0, -4.5, 9.0, 0.22, 0.12, materials.giantGreen);
  addWallSegment(group, -4.5, 2.0, -4.5, 9.0, 0.22, 0.12, materials.giantGreen);

  const aisleZs = [4.55, 6.45];
  for (const az of aisleZs) {
    addBox(group, 3.2, 1.38, 0.62, materials.whiteLocker, -9.3, 0.69, az);
    for (const sy of [0.36, 0.72, 1.08]) {
      addBox(group, 3.22, 0.04, 0.66, materials.giantYellow, -9.3, sy, az);
    }
  }
  const prodGeo = new THREE.BoxGeometry(0.24, 0.24, 0.2);
  const prodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.55,
    metalness: 0.05,
  });
  const totalProds = 64;
  const instProds = new THREE.InstancedMesh(prodGeo, prodMat, totalProds);
  const paletteColors = [0xe53935, 0xfdd835, 0x1e88e5, 0x43a047, 0xfb8c00, 0xf06292];
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  let pi = 0;
  for (const az of aisleZs) {
    for (const side of [-0.22, 0.22]) {
      for (const sy of [0.5, 0.86]) {
        for (let ix = 0; ix < 8; ix++) {
          if (pi >= totalProds) break;
          dummy.position.set(-10.6 + ix * 0.37, sy, az + side);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.85 + ((pi * 7) % 3) * 0.12, 0.8 + ((pi * 5) % 3) * 0.18, 1);
          dummy.updateMatrix();
          instProds.setMatrixAt(pi, dummy.matrix);
          colorTmp.setHex(paletteColors[(pi * 3) % paletteColors.length]);
          instProds.setColorAt(pi, colorTmp);
          pi++;
        }
      }
    }
  }
  instProds.instanceMatrix.needsUpdate = true;
  if (instProds.instanceColor) instProds.instanceColor.needsUpdate = true;
  group.add(instProds);

  // Instant Noodles Promo Display (colorful stacked packs + promo header sign)
  addBox(group, 2.35, 0.72, 0.82, materials.cnyRed, -10.85, 0.36, 2.75);
  addBox(group, 2.4, 0.08, 0.88, materials.giantYellow, -10.85, 0.74, 2.75);
  addBox(group, 0.05, 0.96, 0.05, materials.chrome, -11.72, 1.24, 2.45);
  addBox(group, 0.05, 0.96, 0.05, materials.chrome, -9.98, 1.24, 2.45);
  addBox(group, 1.94, 0.6, 0.06, materials.cnyRed, -10.85, 1.68, 2.45);
  const noodlesHeaderF = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 0.54), noodlesSignMat);
  noodlesHeaderF.position.set(-10.85, 1.68, 2.49);
  const noodlesHeaderB = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 0.54), noodlesSignMat);
  noodlesHeaderB.rotation.y = Math.PI;
  noodlesHeaderB.position.set(-10.85, 1.68, 2.41);
  group.add(noodlesHeaderF, noodlesHeaderB);

  const noodleGeo = new THREE.BoxGeometry(0.24, 0.16, 0.18);
  const noodleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.45,
    metalness: 0.04,
  });
  const noodlePalette = [0xfdd835, 0xe53935, 0xff5e00, 0xfb8c00];
  const instNoodles = new THREE.InstancedMesh(noodleGeo, noodleMat, 24);
  let ni = 0;
  // Base row (6 x 2 = 12 packs)
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      dummy.position.set(-11.55 + col * 0.28, 0.86, 2.6 + row * 0.26);
      dummy.rotation.set(0, ((col + row) % 2) * 0.08 - 0.04, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      instNoodles.setMatrixAt(ni, dummy.matrix);
      colorTmp.setHex(noodlePalette[(col + row) % noodlePalette.length]);
      instNoodles.setColorAt(ni, colorTmp);
      ni++;
    }
  }
  // Middle row (4 x 2 = 8 packs)
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      dummy.position.set(-11.27 + col * 0.28, 1.03, 2.62 + row * 0.24);
      dummy.rotation.set(0, ((col - row) % 2) * 0.07, 0);
      dummy.updateMatrix();
      instNoodles.setMatrixAt(ni, dummy.matrix);
      colorTmp.setHex(noodlePalette[(col + row + 2) % noodlePalette.length]);
      instNoodles.setColorAt(ni, colorTmp);
      ni++;
    }
  }
  // Top promo pyramid row (4 packs)
  for (let col = 0; col < 4; col++) {
    dummy.position.set(-11.27 + col * 0.28, 1.2, 2.74);
    dummy.rotation.set(0, (col % 2 === 0 ? 1 : -1) * 0.09, 0);
    dummy.updateMatrix();
    instNoodles.setMatrixAt(ni, dummy.matrix);
    colorTmp.setHex(col % 2 === 0 ? 0xfdd835 : 0xe53935);
    instNoodles.setColorAt(ni, colorTmp);
    ni++;
  }
  instNoodles.instanceMatrix.needsUpdate = true;
  if (instNoodles.instanceColor) instNoodles.instanceColor.needsUpdate = true;
  group.add(instNoodles);

  // Glowing POS Cashier Lane
  addBox(group, 1.05, 0.86, 2.2, materials.darkDesk, -5.85, 0.43, 6.2);
  addBox(group, 0.65, 0.06, 1.6, materials.blackMetal, -5.85, 0.88, 6.1);
  addBox(group, 0.42, 0.32, 0.38, materials.giantYellow, -5.85, 1.04, 7.0);
  addBox(group, 0.36, 0.2, 0.04, materials.synergixGlow, -5.85, 1.24, 6.95);

  for (const [tx, tz] of [
    [-6.2, 3.05],
    [-5.55, 3.05],
  ]) {
    addBox(group, 0.44, 0.38, 0.56, materials.chrome, tx, 0.42, tz);
    addBox(group, 0.44, 0.06, 0.08, materials.giantGreen, tx, 0.72, tz + 0.28);
    addBox(group, 0.05, 0.25, 0.05, materials.blackMetal, tx - 0.16, 0.125, tz - 0.2);
    addBox(group, 0.05, 0.25, 0.05, materials.blackMetal, tx + 0.16, 0.125, tz - 0.2);
    addBox(group, 0.05, 0.25, 0.05, materials.blackMetal, tx - 0.16, 0.125, tz + 0.2);
    addBox(group, 0.05, 0.25, 0.05, materials.blackMetal, tx + 0.16, 0.125, tz + 0.2);
  }

  const giantBeacon = createStationBeacon(
    materials,
    -6.65,
    6.1,
    0x2e7d32,
    0.78,
    'ACT 1 • GIANT POS',
    '#2E7D32',
  );
  group.add(giantBeacon.group);
  animate.push(giantBeacon.animate);
  beacons.giant = giantBeacon;

  // ------------------------------------------------------------------
  // 2. SALES / FIELD COUNTER (West Island — SOP Step 1)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -17.0, -11.5, -6.0, -1.0, materials.showroomFloor, 0.72);
  group.add(
    createFloorDecal(materials, 'Sales Counter', 'Step 1 • SO & Drawings', '#FB8C00', -13.1, -1.9, 2.55, 0),
  );

  const renoGuide = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 0.18),
    new THREE.MeshBasicMaterial({ color: 0xfb8c00 }),
  );
  renoGuide.rotation.x = -Math.PI / 2;
  renoGuide.position.set(-18.0, 0.012, -4.5);
  group.add(renoGuide);

  addWallSegment(group, -17.0, -6.0, -11.5, -6.0, 2.55, 0.16, materials.wallWhite);
  addWallSegment(group, -17.0, -6.0, -17.0, -5.5, 2.55, 0.16, materials.orangeAccent);
  addWallSegment(group, -17.0, -3.5, -17.0, -1.0, 0.65, 0.16, materials.orangeAccent);
  addBox(group, 3.6, 0.9, 0.14, materials.whiteFurniture, -14.25, 2.7, -5.92);
  const showSign = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 0.82), showroomSignMat);
  showSign.position.set(-14.25, 2.7, -5.84);
  group.add(showSign);

  addBox(group, 1.35, 1.8, 0.1, materials.blackMetal, -15.55, 0.9, -5.55);
  addBox(group, 1.2, 1.65, 0.04, materials.clearGlass, -15.55, 0.9, -5.55);
  const cableGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.62, 6);
  const instCables = new THREE.InstancedMesh(cableGeo, materials.chrome, 9);
  for (let i = 0; i < 9; i++) {
    dummy.position.set(-16.05 + i * 0.125, 0.9, -5.52);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    instCables.setMatrixAt(i, dummy.matrix);
  }
  instCables.instanceMatrix.needsUpdate = true;
  group.add(instCables);

  addBox(group, 1.35, 1.8, 0.1, materials.blackMetal, -13.15, 0.9, -5.55);
  addBox(group, 1.38, 0.18, 0.16, materials.darkDesk, -13.15, 1.76, -5.5);
  addBox(group, 1.2, 1.32, 0.03, materials.blindScreen, -13.15, 1.02, -5.52);

  addBox(group, 1.85, 0.96, 0.68, materials.whiteFurniture, -14.25, 0.48, -3.55);
  addBox(group, 1.9, 0.08, 0.74, materials.orangeAccent, -14.25, 0.98, -3.55);

  const salesBeacon = createStationBeacon(
    materials,
    -14.25,
    -2.55,
    0xfb8c00,
    0.72,
    'STEP 1 • CREATE SO',
    '#FB8C00',
  );
  group.add(salesBeacon.group);
  animate.push(salesBeacon.animate);
  beacons.sales_counter = salesBeacon;

  // ------------------------------------------------------------------
  // 3. WAREHOUSE / PRODUCTION (North-West Island — SOP Step 4)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -14.0, -7.0, -14.5, -8.5, materials.warehouseFloor, 0.72);
  group.add(
    createFloorDecal(materials, 'Warehouse', 'Step 4 • WO & Fabricate', '#D97706', -10.5, -9.35, 2.55, 0),
  );

  const addHazardEdge = (x: number, z: number, w: number, d: number) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, d), materials.hazardStripe);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, 0.008, z);
    group.add(strip);
  };
  addHazardEdge(-10.5, -8.72, 6.8, 0.36);
  addHazardEdge(-13.78, -11.5, 0.36, 5.8);
  addHazardEdge(-7.22, -11.5, 0.36, 5.8);

  addWallSegment(group, -14.0, -14.5, -7.0, -14.5, 2.85, 0.2, materials.slateSide);
  addBox(group, 3.6, 2.25, 0.08, materials.chrome, -10.5, 1.125, -14.34);
  for (let r = 0; r < 8; r++) {
    addBox(group, 3.58, 0.04, 0.11, materials.slatePlinth, -10.5, 0.26 + r * 0.26, -14.32);
  }
  for (const bx of [-12.55, -8.45]) {
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.78, 10),
      materials.giantYellow,
    );
    bollard.position.set(bx, 0.39, -14.0);
    group.add(bollard);
  }
  addBox(group, 4.2, 0.92, 0.16, materials.blackMetal, -10.5, 3.25, -14.38);
  const prodSign = new THREE.Mesh(new THREE.PlaneGeometry(4.06, 0.84), productionSignMat);
  prodSign.position.set(-10.5, 3.25, -14.29);
  group.add(prodSign);

  addBox(group, 2.8, 0.84, 1.05, materials.mediumWood, -10.6, 0.42, -11.85);
  addBox(group, 2.84, 0.06, 1.1, materials.slateSide, -10.6, 0.86, -11.85);
  addBox(group, 1.9, 0.08, 0.08, materials.chrome, -10.8, 0.93, -11.65);
  addBox(group, 1.9, 0.08, 0.08, materials.chrome, -10.8, 0.93, -11.82);
  addBox(group, 0.44, 0.38, 0.42, materials.orangeAccent, -9.65, 1.06, -11.95);

  addBox(group, 1.25, 0.12, 1.1, materials.cardboard, -12.75, 0.06, -10.35);
  for (let f = 0; f < 4; f++) {
    const frame = addBox(group, 0.06, 1.65, 0.95, materials.chrome, -13.05 + f * 0.14, 0.88, -10.35);
    frame.rotation.z = -0.14;
  }
  addBox(group, 1.1, 0.56, 0.92, materials.cardboard, -8.35, 0.28, -10.65);

  const whBeacon = createStationBeacon(
    materials,
    -10.6,
    -10.45,
    0xd97706,
    0.78,
    'STEP 4 • SUBMIT WO',
    '#D97706',
  );
  group.add(whBeacon.group);
  animate.push(whBeacon.animate);
  beacons.warehouse = whBeacon;

  // ------------------------------------------------------------------
  // 4. RENO JOBSITE — HDB UNIT (Far-West Island — SOP Step 5)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -25.0, -19.0, -7.5, -2.0, materials.jobsiteFloor, 0.72);
  group.add(
    createFloorDecal(materials, 'Reno Jobsite', 'Step 5 • WhatsApp e-DO', '#25D366', -21.0, -2.95, 2.6, 0),
  );

  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.5), materials.cardboard);
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.set(-22.2, 0.008, -4.5);
  group.add(sheet);

  addWallSegment(group, -25.0, -7.5, -23.6, -7.5, 2.5, 0.18, materials.wallConcrete);
  addWallSegment(group, -20.6, -7.5, -19.0, -7.5, 2.5, 0.18, materials.wallConcrete);
  addWallSegment(group, -23.6, -7.5, -20.6, -7.5, 0.85, 0.18, materials.wallConcrete, 0);
  addWallSegment(group, -23.6, -7.5, -20.6, -7.5, 0.35, 0.18, materials.wallConcrete, 2.15);
  addWallSegment(group, -25.0, -7.5, -25.0, -2.0, 2.5, 0.18, materials.wallConcrete);

  addBox(group, 2.95, 1.32, 0.06, materials.blindScreen, -22.1, 1.5, -7.5);
  const jobCableGeo = new THREE.CylinderGeometry(0.014, 0.014, 1.28, 6);
  const instJobCables = new THREE.InstancedMesh(jobCableGeo, materials.chrome, 13);
  for (let i = 0; i < 13; i++) {
    dummy.position.set(-23.4 + i * 0.22, 1.5, -7.42);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    instJobCables.setMatrixAt(i, dummy.matrix);
  }
  instJobCables.instanceMatrix.needsUpdate = true;
  group.add(instJobCables);

  const bucket1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.16, 0.36, 12),
    materials.whiteFurniture,
  );
  bucket1.position.set(-23.6, 0.18, -3.5);
  const bucket2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.15, 0.32, 12),
    materials.orangeAccent,
  );
  bucket2.position.set(-23.15, 0.16, -3.3);
  group.add(bucket1, bucket2);

  const ladder = new THREE.Group();
  ladder.position.set(-21.2, 0, -6.15);
  ladder.rotation.y = 0.28;
  const legA = addBox(ladder, 0.56, 1.65, 0.06, materials.giantYellow, 0, 0.8, 0.22);
  legA.rotation.x = -0.22;
  const legB = addBox(ladder, 0.56, 1.65, 0.06, materials.giantYellow, 0, 0.8, -0.22);
  legB.rotation.x = 0.22;
  for (let r = 0; r < 4; r++) {
    addBox(ladder, 0.52, 0.05, 0.12, materials.slatePlinth, 0, 0.32 + r * 0.34, 0.31 - r * 0.07);
  }
  group.add(ladder);

  addBox(group, 0.72, 0.28, 0.72, materials.slateSide, -24.1, 0.14, -5.65);
  addBox(group, 0.54, 0.26, 0.3, materials.cnyRed, -20.05, 0.13, -3.05);

  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(-22.0, 3.2, -4.6);
  addBox(phoneGroup, 1.18, 2.02, 0.14, materials.blackMetal, 0, 0, 0);
  addBox(phoneGroup, 1.24, 2.08, 0.08, materials.whatsappGreen, 0, 0, 0);
  const screenF = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.88), whatsappMat);
  screenF.position.z = 0.078;
  const screenB = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.88), whatsappMat);
  screenB.rotation.y = Math.PI;
  screenB.position.z = -0.078;
  phoneGroup.add(screenF, screenB);

  const jobBeacon = createStationBeacon(
    materials,
    -22.0,
    -4.45,
    0x25d366,
    0.85,
    'STEP 5 • WHATSAPP e-DO',
    '#25D366',
  );
  group.add(phoneGroup, jobBeacon.group);
  animate.push(jobBeacon.animate);
  animate.push((elapsed) => {
    phoneGroup.position.y = 3.25 + Math.sin(elapsed * 2.1) * 0.22;
    phoneGroup.rotation.y = Math.PI * 0.2 + Math.sin(elapsed * 0.9) * 0.32;
  });
  beacons.reno_jobsite = jobBeacon;

  return { group, animate, beacons, chairs: [] };
}
