import * as THREE from 'three';
import { createNpcAvatar, createStationBeacon, createWorldLabel } from './buildAvatar';
import type { BuiltWorldPart } from './buildOffice';
import { addBox, addDioramaPlinth, addWallSegment } from './helpers';
import type { MaterialPalette } from './materials';
import {
  createGiantSignTexture,
  createProductionSignTexture,
  createShowroomSignTexture,
  createSignpostTexture,
  createWhatsAppEdoTexture,
} from './textures';
import type { AnimatedHook } from './types';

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

  // Low sleek edge curbs + subtle orange wayfinding guide strip
  if (curbSides.includes('N')) addBox(parent, w, 0.14, 0.12, materials.walkwayCurb, cx, 0.07, minZ + 0.06);
  if (curbSides.includes('S')) addBox(parent, w, 0.14, 0.12, materials.walkwayCurb, cx, 0.07, maxZ - 0.06);
  if (curbSides.includes('W')) addBox(parent, 0.12, 0.14, d, materials.walkwayCurb, minX + 0.06, 0.07, cz);
  if (curbSides.includes('E')) addBox(parent, 0.12, 0.14, d, materials.walkwayCurb, maxX - 0.06, 0.07, cz);
}

export function buildIslands(materials: MaterialPalette): BuiltWorldPart {
  const group = new THREE.Group();
  group.name = 'legate-exterior-islands';
  const animate: AnimatedHook[] = [];

  const giantSignMat = new THREE.MeshBasicMaterial({
    map: createGiantSignTexture(materials.registry),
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
  // Main skybridge from entrance landing (-1.64) to hub plaza (-6.5)
  addBridge(group, materials, -6.5, -1.64, -4.2, -2.2, ['N', 'S']);
  // Junction plaza (-9.5..-6.5, -5.0..-1.5)
  addBridge(group, materials, -9.5, -6.5, -5.0, -1.5, []);
  // Subtle directional guide strip on bridge center (y = 0.01)
  const guideStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 0.18),
    new THREE.MeshBasicMaterial({ color: 0xfb8c00 }),
  );
  guideStrip.rotation.x = -Math.PI / 2;
  guideStrip.position.set(-4.07, 0.01, -3.2);
  group.add(guideStrip);

  // Branch bridges
  addBridge(group, materials, -9.0, -7.0, -1.5, 2.0, ['E', 'W']); // South to Giant Hypermarket
  addBridge(group, materials, -11.5, -9.5, -4.2, -2.2, ['N', 'S']); // West to Sales Counter
  addBridge(group, materials, -9.5, -7.5, -8.5, -5.0, ['E', 'W']); // North to Warehouse
  addBridge(group, materials, -19.0, -17.0, -5.5, -3.5, ['N', 'S']); // Far-West Sales -> Reno Jobsite

  // Compact Wayfinding Signpost at corner of Junction Plaza (clear of center walking)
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
  // Bounds: X: -12.5..-4.5 (8.0m W), Z: +2.0..+9.0 (7.0m D)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -12.5, -4.5, 2.0, 9.0, materials.giantFloor, 0.72);

  // Giant Green & Yellow Back Wall (West side X = -12.5, H = 2.8m) + North corner wall
  addWallSegment(group, -12.5, 2.0, -12.5, 9.0, 2.8, 0.18, materials.giantGreen);
  addWallSegment(group, -12.5, 2.0, -9.2, 2.0, 2.6, 0.18, materials.giantGreen);
  // Iconic yellow awning stripe & signboard
  addBox(group, 0.28, 0.34, 7.1, materials.giantYellow, -12.36, 2.52, 5.5);
  addBox(group, 3.4, 0.34, 0.24, materials.giantYellow, -10.85, 2.42, 2.08);
  // Giant Rooftop Signboard facing SE camera
  addBox(group, 0.24, 1.28, 4.2, materials.giantGreen, -12.42, 3.44, 5.5);
  const giantSignFront = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.16), giantSignMat);
  giantSignFront.rotation.y = Math.PI / 2;
  giantSignFront.position.set(-12.28, 3.44, 5.5);
  group.add(giantSignFront);
  // Low cutaway curbs on South/East edges
  addWallSegment(group, -12.5, 9.0, -4.5, 9.0, 0.22, 0.12, materials.giantGreen);
  addWallSegment(group, -4.5, 2.0, -4.5, 9.0, 0.22, 0.12, materials.giantGreen);

  // 2 Mini Grocery Aisles with InstancedMesh product boxes!
  const aisleZs = [4.55, 6.45];
  for (const az of aisleZs) {
    addBox(group, 3.2, 1.38, 0.62, materials.whiteLocker, -9.3, 0.69, az);
    // Yellow shelf price trims
    for (const sy of [0.36, 0.72, 1.08]) {
      addBox(group, 3.22, 0.04, 0.66, materials.giantYellow, -9.3, sy, az);
    }
  }
  const prodGeo = new THREE.BoxGeometry(0.24, 0.24, 0.2);
  const prodMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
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

  // Fresh Seafood / Butcher Counter (North-West of Giant island)
  addBox(group, 2.35, 0.96, 0.82, materials.whiteFurniture, -10.85, 0.48, 2.75);
  addBox(group, 2.25, 0.16, 0.68, materials.iceBlue, -10.85, 1.0, 2.75);
  // Salmon fillets on ice
  for (let s = 0; s < 4; s++) {
    addBox(group, 0.34, 0.08, 0.22, materials.salmon, -11.55 + s * 0.48, 1.12, 2.75, 0.12 * s);
  }
  const butcher = createNpcAvatar(materials, 'white', { apron: true });
  butcher.position.set(-10.85, 0, 2.15);
  group.add(butcher);

  // Glowing POS Cashier Lane (South-East side of Giant)
  addBox(group, 1.05, 0.86, 2.2, materials.darkDesk, -5.85, 0.43, 6.2);
  addBox(group, 0.65, 0.06, 1.6, materials.blackMetal, -5.85, 0.88, 6.1); // conveyor belt
  addBox(group, 0.42, 0.32, 0.38, materials.giantYellow, -5.85, 1.04, 7.0); // register terminal
  addBox(group, 0.36, 0.2, 0.04, materials.synergixGlow, -5.85, 1.24, 6.95); // glowing POS screen
  const cashier = createNpcAvatar(materials, 'orange', { apron: true });
  cashier.position.set(-5.05, 0, 6.25);
  cashier.rotation.y = -Math.PI * 0.5;
  group.add(cashier);

  // 2 cute miniature shopping trolleys near Giant entrance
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

  const giantBeacon = createStationBeacon(-6.65, 6.1, 0x2e7d32, 0.78);
  group.add(giantBeacon.group);
  animate.push(giantBeacon.animate);
  group.add(
    createWorldLabel(materials, 'Act 1 • Giant Tampines', 'Warm-Up POS Analogy', '#2E7D32', -8.4, 3.65, 5.7, 0.86),
  );

  // ------------------------------------------------------------------
  // 2. SALES / FIELD COUNTER (West Island — SOP Step 1)
  // Bounds: X: -17.0..-11.5 (5.5m W), Z: -6.0..-1.0 (5.0m D)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -17.0, -11.5, -6.0, -1.0, materials.showroomFloor, 0.72);

  // Orange wayfinding guide strip linking Sales Counter clearly to Reno Jobsite
  const renoGuide = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 0.18),
    new THREE.MeshBasicMaterial({ color: 0xfb8c00 }),
  );
  renoGuide.rotation.x = -Math.PI / 2;
  renoGuide.position.set(-18.0, 0.012, -4.5);
  group.add(renoGuide);

  // Backdrop Showroom Walls (West edge kept low at cutaway height near bridge so link reads clearly!)
  addWallSegment(group, -17.0, -6.0, -11.5, -6.0, 2.55, 0.16, materials.wallWhite);
  addWallSegment(group, -17.0, -6.0, -17.0, -5.5, 2.55, 0.16, materials.orangeAccent);
  addWallSegment(group, -17.0, -3.5, -17.0, -1.0, 0.65, 0.16, materials.orangeAccent);
  // Orange showroom banner sign
  addBox(group, 3.6, 0.9, 0.14, materials.whiteFurniture, -14.25, 2.7, -5.92);
  const showSign = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 0.82), showroomSignMat);
  showSign.position.set(-14.25, 2.7, -5.84);
  group.add(showSign);

  // Mini Invisible Grille Display Frame (left back display)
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

  // Mini Ultrazip Blind Display Frame (right back display)
  addBox(group, 1.35, 1.8, 0.1, materials.blackMetal, -13.15, 0.9, -5.55);
  addBox(group, 1.38, 0.18, 0.16, materials.darkDesk, -13.15, 1.76, -5.5); // hood box
  addBox(group, 1.2, 1.32, 0.03, materials.blindScreen, -13.15, 1.02, -5.52); // zip blind mesh

  // Sales Counter Desk + Salesperson NPC holding glowing tablet
  addBox(group, 1.85, 0.96, 0.68, materials.whiteFurniture, -14.25, 0.48, -3.55);
  addBox(group, 1.9, 0.08, 0.74, materials.orangeAccent, -14.25, 0.98, -3.55);
  const salesNpc = createNpcAvatar(materials, 'orange', { holdingTablet: true });
  salesNpc.position.set(-14.25, 0, -4.25);
  group.add(salesNpc);

  const salesBeacon = createStationBeacon(-14.25, -2.55, 0xfb8c00, 0.72);
  group.add(salesBeacon.group);
  animate.push(salesBeacon.animate);
  group.add(
    createWorldLabel(materials, '1 • Sales Counter', 'Create SO & Drawings', '#FB8C00', -14.25, 3.85, -3.6, 0.78),
  );

  // ------------------------------------------------------------------
  // 3. WAREHOUSE / PRODUCTION (North-West Island — SOP Step 4)
  // Bounds: X: -14.0..-7.0 (7.0m W), Z: -14.5..-8.5 (6.0m D)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -14.0, -7.0, -14.5, -8.5, materials.warehouseFloor, 0.72);

  // Yellow-and-black hazard striping frame (y = 0.008)
  const addHazardEdge = (x: number, z: number, w: number, d: number) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, d), materials.hazardStripe);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, 0.008, z);
    group.add(strip);
  };
  addHazardEdge(-10.5, -8.72, 6.8, 0.36);
  addHazardEdge(-13.78, -11.5, 0.36, 5.8);
  addHazardEdge(-7.22, -11.5, 0.36, 5.8);

  // Industrial North Wall with Metallic Roller Shutter (Z = -14.5)
  addWallSegment(group, -14.0, -14.5, -7.0, -14.5, 2.85, 0.2, materials.slateSide);
  // Ribbed roller shutter bay
  addBox(group, 3.6, 2.25, 0.08, materials.chrome, -10.5, 1.125, -14.34);
  for (let r = 0; r < 8; r++) {
    addBox(group, 3.58, 0.04, 0.11, materials.slatePlinth, -10.5, 0.26 + r * 0.26, -14.32);
  }
  // Yellow safety bollards flanking shutter
  for (const bx of [-12.55, -8.45]) {
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.78, 10),
      materials.giantYellow,
    );
    bollard.position.set(bx, 0.39, -14.0);
    group.add(bollard);
  }
  // Production Bay header signboard
  addBox(group, 4.2, 0.92, 0.16, materials.blackMetal, -10.5, 3.25, -14.38);
  const prodSign = new THREE.Mesh(new THREE.PlaneGeometry(4.06, 0.84), productionSignMat);
  prodSign.position.set(-10.5, 3.25, -14.29);
  group.add(prodSign);

  // Fabrication Workbench with aluminum extrusions & miter saw
  addBox(group, 2.8, 0.84, 1.05, materials.mediumWood, -10.6, 0.42, -11.85);
  addBox(group, 2.84, 0.06, 1.1, materials.slateSide, -10.6, 0.86, -11.85);
  addBox(group, 1.9, 0.08, 0.08, materials.chrome, -10.8, 0.93, -11.65);
  addBox(group, 1.9, 0.08, 0.08, materials.chrome, -10.8, 0.93, -11.82);
  // Miter saw prop
  addBox(group, 0.44, 0.38, 0.42, materials.orangeAccent, -9.65, 1.06, -11.95);
  const techNpc = createNpcAvatar(materials, 'red');
  techNpc.position.set(-10.6, 0, -12.8);
  group.add(techNpc);

  // Stacked Grille Frames leaning on A-Frame Rack + Wooden Pallet
  addBox(group, 1.25, 0.12, 1.1, materials.cardboard, -12.75, 0.06, -10.35);
  for (let f = 0; f < 4; f++) {
    const frame = addBox(group, 0.06, 1.65, 0.95, materials.chrome, -13.05 + f * 0.14, 0.88, -10.35);
    frame.rotation.z = -0.14;
  }
  addBox(group, 1.1, 0.56, 0.92, materials.cardboard, -8.35, 0.28, -10.65);

  const whBeacon = createStationBeacon(-10.6, -10.45, 0xd97706, 0.78);
  group.add(whBeacon.group);
  animate.push(whBeacon.animate);
  group.add(
    createWorldLabel(materials, '4 • Warehouse / WO', 'Fabrication Bay', '#D97706', -10.5, 3.65, -10.8, 0.8),
  );

  // ------------------------------------------------------------------
  // 4. RENO JOBSITE — HDB UNIT (Far-West Island — SOP Step 5)
  // Bounds: X: -25.0..-19.0 (6.0m W), Z: -7.5..-2.0 (5.5m D)
  // ------------------------------------------------------------------
  addDioramaPlinth(group, materials, -25.0, -19.0, -7.5, -2.0, materials.jobsiteFloor, 0.72);

  // Protective cardboard floor sheets (y = 0.008)
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.5), materials.cardboard);
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.set(-22.2, 0.008, -4.5);
  group.add(sheet);

  // Unfinished HDB Balcony Walls (North & West) with window cutout showing installed grille & blind
  addWallSegment(group, -25.0, -7.5, -23.6, -7.5, 2.5, 0.18, materials.wallConcrete);
  addWallSegment(group, -20.6, -7.5, -19.0, -7.5, 2.5, 0.18, materials.wallConcrete);
  addWallSegment(group, -23.6, -7.5, -20.6, -7.5, 0.85, 0.18, materials.wallConcrete, 0);
  addWallSegment(group, -23.6, -7.5, -20.6, -7.5, 0.35, 0.18, materials.wallConcrete, 2.15);
  addWallSegment(group, -25.0, -7.5, -25.0, -2.0, 2.5, 0.18, materials.wallConcrete);

  // Newly installed Invisible Grille + Ultrazip Blind inside HDB balcony window!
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

  // Paint buckets (white & orange pails) + roller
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

  // Yellow A-frame Step Ladder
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

  // Stack of floor tiles + toolbox
  addBox(group, 0.72, 0.28, 0.72, materials.slateSide, -24.1, 0.14, -5.65);
  addBox(group, 0.54, 0.26, 0.3, materials.cnyRed, -20.05, 0.13, -3.05);

  // Giant Floating WhatsApp e-DO Phone Icon (animated bobbing & gentle sway!)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(-22.0, 3.2, -4.6);
  // Dark rounded smartphone body
  addBox(phoneGroup, 1.18, 2.02, 0.14, materials.blackMetal, 0, 0, 0);
  // Glowing WhatsApp green border trim
  addBox(phoneGroup, 1.24, 2.08, 0.08, materials.whatsappGreen, 0, 0, 0);
  // Both faces show crisp WhatsApp e-DO screen
  const screenF = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.88), whatsappMat);
  screenF.position.z = 0.078;
  const screenB = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.88), whatsappMat);
  screenB.rotation.y = Math.PI;
  screenB.position.z = -0.078;
  phoneGroup.add(screenF, screenB);
  // Subtle green hover ring directly underneath on jobsite floor
  const jobBeacon = createStationBeacon(-22.0, -4.45, 0x25d366, 0.85);
  group.add(phoneGroup, jobBeacon.group);
  animate.push(jobBeacon.animate);
  animate.push((elapsed) => {
    phoneGroup.position.y = 3.25 + Math.sin(elapsed * 2.1) * 0.22;
    phoneGroup.rotation.y = Math.PI * 0.2 + Math.sin(elapsed * 0.9) * 0.32;
  });

  group.add(
    createWorldLabel(materials, '5 • Reno Jobsite', 'Install & WhatsApp e-DO', '#25D366', -22.0, 4.95, -4.6, 0.82),
  );

  return { group, animate };
}
