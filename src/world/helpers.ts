import * as THREE from 'three';
import type { MaterialPalette } from './materials';
import type { ChairDef } from './types';

export function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  if (rotY !== 0) mesh.rotation.y = rotY;
  parent.add(mesh);
  return mesh;
}

/** Adds an upright wall centered horizontally between (x1, z1) and (x2, z2), resting on y=baseY */
export function addWallSegment(
  parent: THREE.Object3D,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  height: number,
  thickness: number,
  mat: THREE.Material,
  baseY = 0,
): THREE.Mesh {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(-dz, dx);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, height, thickness), mat);
  mesh.position.set((x1 + x2) * 0.5, baseY + height * 0.5, (z1 + z2) * 0.5);
  mesh.rotation.y = angle;
  parent.add(mesh);
  return mesh;
}

/** Adds a crisp architectural floating plinth slab beneath a diorama zone */
export function addDioramaPlinth(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  floorMat: THREE.Material,
  thickness = 0.72,
): void {
  const w = maxX - minX;
  const d = maxZ - minZ;
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;

  // Main side skirt (slightly recessed chamfer look via two tiers)
  addBox(parent, w + 0.08, thickness * 0.78, d + 0.08, materials.slateSide, cx, -thickness * 0.39 - 0.02, cz);
  addBox(parent, w - 0.16, thickness * 0.28, d - 0.16, materials.slatePlinth, cx, -thickness * 0.86, cz);

  // Crisp top walking surface at y = 0.00
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(cx, 0, cz);
  parent.add(floor);

  // Soft fake floating drop shadow well below the island
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.4, d + 1.4), materials.islandShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(cx - 0.35, -thickness - 0.9, cz - 0.35);
  parent.add(shadow);
}

/** Creates a compact potted office plant */
export function addPottedPlant(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  z: number,
  scale = 1,
  baseY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.scale.setScalar(scale);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.13, 0.32, 10),
    materials.whiteFurniture,
  );
  pot.position.y = 0.16;
  g.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 10), materials.darkDesk);
  soil.position.y = 0.32;
  g.add(soil);

  const bush1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), materials.plantGreen);
  bush1.position.set(0, 0.56, 0);
  const bush2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), materials.plantDarkGreen);
  bush2.position.set(0.12, 0.72, -0.05);
  const bush3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), materials.plantGreen);
  bush3.position.set(-0.11, 0.68, 0.08);
  g.add(bush1, bush2, bush3);

  parent.add(g);
}

/** Adds a lightweight low-poly office chair facing rotY (0 = facing +Z) */
export function addOfficeChair(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  z: number,
  rotY: number,
  seatMat: THREE.Material,
  executive = false,
  chairList?: ChairDef[],
  floorY = 0,
  label = 'Office Chair',
): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const baseH = 0.44;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, baseH, 8), materials.blackMetal);
  stem.position.y = baseH * 0.5;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.05, 5), materials.blackMetal);
  foot.position.y = 0.03;
  g.add(stem, foot);

  const seat = addBox(g, executive ? 0.54 : 0.46, 0.08, executive ? 0.52 : 0.44, seatMat, 0, baseH, 0);
  seat.name = 'chair-seat';

  const backH = executive ? 0.72 : 0.48;
  addBox(g, executive ? 0.5 : 0.42, backH, 0.08, seatMat, 0, baseH + backH * 0.5 + 0.02, -0.21);

  if (executive) {
    addBox(g, 0.06, 0.22, 0.36, seatMat, -0.26, baseH + 0.16, 0);
    addBox(g, 0.06, 0.22, 0.36, seatMat, 0.26, baseH + 0.16, 0);
  }
  parent.add(g);

  if (chairList) {
    chairList.push({
      id: `chair-${chairList.length}`,
      x,
      y: floorY,
      z,
      rotY,
      label,
    });
  }
}

/** Adds a desktop monitor facing +Z (rotate group as needed), with optional keyboard/mouse */
export function addMonitor(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  y: number,
  z: number,
  rotY = 0,
  screenMat?: THREE.Material,
  includePeripherals = true,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  addBox(g, 0.16, 0.02, 0.14, materials.blackMetal, 0, 0.01, 0);
  addBox(g, 0.04, 0.14, 0.04, materials.blackMetal, 0, 0.08, -0.02);
  addBox(g, 0.46, 0.28, 0.03, materials.blackMetal, 0, 0.26, 0);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.24),
    screenMat ?? materials.screenGlow,
  );
  screen.position.set(0, 0.26, 0.017);
  g.add(screen);

  if (includePeripherals) {
    // Low-poly keyboard, keybed, mousepad & mouse oriented toward chair (+Z)
    addBox(g, 0.34, 0.014, 0.12, materials.blackMetal, -0.02, 0.008, 0.16);
    addBox(g, 0.3, 0.006, 0.085, materials.slateSide, -0.02, 0.017, 0.16);
    addBox(g, 0.16, 0.005, 0.15, materials.skirtingDark, 0.25, 0.003, 0.16);
    addBox(g, 0.052, 0.018, 0.088, materials.blackMetal, 0.25, 0.014, 0.16);
  }

  parent.add(g);
}

/** Places a subtle feathered contact shadow plane underneath furniture so it sits grounded */
export function addContactShadow(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  z: number,
  w: number,
  d: number,
  y = 0.009,
): THREE.Mesh {
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 0.26, d + 0.26),
    materials.softRectShadow,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, y, z);
  parent.add(shadow);
  return shadow;
}

/** Adds a simple low-poly desk block with edge trim, legs, crossbars & grounded contact shadow */
export function addDeskSurface(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  z: number,
  w: number,
  d: number,
  topMat: THREE.Material,
  height = 0.74,
): void {
  addContactShadow(parent, materials, x, z, w, d);
  addBox(parent, w, 0.05, d, topMat, x, height - 0.025, z);
  // Subtle dark under-apron / edge trim frame
  addBox(parent, Math.max(0.1, w - 0.03), 0.028, Math.max(0.1, d - 0.03), materials.deskEdgeTrim, x, height - 0.062, z);
  const legW = 0.06;
  const insetX = w * 0.5 - 0.08;
  const insetZ = d * 0.5 - 0.08;
  addBox(parent, legW, height - 0.05, legW, materials.blackMetal, x - insetX, (height - 0.05) * 0.5, z - insetZ);
  addBox(parent, legW, height - 0.05, legW, materials.blackMetal, x + insetX, (height - 0.05) * 0.5, z - insetZ);
  addBox(parent, legW, height - 0.05, legW, materials.blackMetal, x - insetX, (height - 0.05) * 0.5, z + insetZ);
  addBox(parent, legW, height - 0.05, legW, materials.blackMetal, x + insetX, (height - 0.05) * 0.5, z + insetZ);

  // Slim horizontal metal leg crossbars along shorter axis for commercial framing
  if (w < d) {
    const span = Math.max(0.1, w - 0.16);
    addBox(parent, span, 0.032, 0.035, materials.blackMetal, x, height - 0.09, z - insetZ);
    addBox(parent, span, 0.032, 0.035, materials.blackMetal, x, 0.14, z - insetZ);
    addBox(parent, span, 0.032, 0.035, materials.blackMetal, x, height - 0.09, z + insetZ);
    addBox(parent, span, 0.032, 0.035, materials.blackMetal, x, 0.14, z + insetZ);
  } else {
    const span = Math.max(0.1, d - 0.16);
    addBox(parent, 0.035, 0.032, span, materials.blackMetal, x - insetX, height - 0.09, z);
    addBox(parent, 0.035, 0.032, span, materials.blackMetal, x - insetX, 0.14, z);
    addBox(parent, 0.035, 0.032, span, materials.blackMetal, x + insetX, height - 0.09, z);
    addBox(parent, 0.035, 0.032, span, materials.blackMetal, x + insetX, 0.14, z);
  }
}

/** Adds crisp dark skirting/baseboard along an interior wall segment */
export function addSkirting(
  parent: THREE.Object3D,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  mat: THREE.Material,
  baseY = 0,
  height = 0.08,
  thickness = 0.175,
): THREE.Mesh {
  return addWallSegment(parent, x1, z1, x2, z2, height, thickness, mat, baseY);
}

/** Adds a signature lime-green (or colored) stackable plastic stool */
export function addPlasticStool(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.44, 12), mat);
  body.position.y = 0.22;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 12), mat);
  top.position.y = 0.44;
  g.add(body, top);
  parent.add(g);
}

/** Adds a rolling red/orange 3-tier document cart (seen in Accounts & Central) */
export function addOrangeCart(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // 4 corner posts
  for (const sx of [-0.21, 0.21]) {
    for (const sz of [-0.15, 0.15]) {
      addBox(g, 0.03, 0.78, 0.03, materials.orangeAccent, sx, 0.41, sz);
    }
  }
  // 3 trays
  for (const ty of [0.16, 0.46, 0.76]) {
    addBox(g, 0.45, 0.05, 0.34, materials.orangeAccent, 0, ty, 0);
    addBox(g, 0.32, 0.04, 0.22, materials.wallWhite, 0, ty + 0.045, 0);
  }
  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.03, 8);
  for (const sx of [-0.18, 0.18]) {
    for (const sz of [-0.12, 0.12]) {
      const wheel = new THREE.Mesh(wheelGeo, materials.blackMetal);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, 0.035, sz);
      g.add(wheel);
    }
  }
  parent.add(g);
}

/** Adds a flat framed artwork/sign panel mounted slightly off a wall face */
export function addWallFrame(
  parent: THREE.Object3D,
  w: number,
  h: number,
  frameMat: THREE.Material,
  artMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY: number,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, w + 0.08, h + 0.08, 0.04, frameMat, 0, 0, 0);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), artMat);
  art.position.z = 0.025;
  g.add(art);
  parent.add(g);
}

/** Adds a tiny low-poly ceramic coffee mug with coffee surface & handle */
export function addCoffeeMug(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  y: number,
  z: number,
  mugMat?: THREE.Material,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.036, 0.095, 8),
    mugMat ?? materials.whiteFurniture,
  );
  body.position.y = 0.0475;
  const coffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.008, 8),
    materials.darkDesk,
  );
  coffee.position.y = 0.092;
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.056, 0.014),
    mugMat ?? materials.whiteFurniture,
  );
  handle.position.set(0.045, 0.05, 0);
  g.add(body, coffee, handle);
  parent.add(g);
}

/** Adds a slim desk organizer tray holding a neat stacked A4 paper ream */
export function addPaperTray(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  y: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, 0.26, 0.032, 0.34, materials.blackMetal, 0, 0.016, 0);
  addBox(g, 0.22, 0.045, 0.3, materials.wallWhite, 0, 0.042, 0);
  addBox(g, 0.2, 0.018, 0.28, materials.whiteLocker, 0.008, 0.072, -0.006, 0.05);
  parent.add(g);
}

/** Adds a sleek executive desk lamp with warm glowing bulb underside */
export function addExecutiveDeskLamp(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  y: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.09, 0.022, 10),
    materials.blackMetal,
  );
  base.position.y = 0.011;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.014, 0.38, 6),
    materials.gold,
  );
  stem.position.set(0, 0.19, -0.03);
  stem.rotation.x = 0.22;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.11, 10),
    materials.blackMetal,
  );
  shade.position.set(0, 0.34, 0.05);
  shade.rotation.x = 0.32;
  const bulb = new THREE.Mesh(
    new THREE.CircleGeometry(0.075, 10),
    materials.ledPanelGlow,
  );
  bulb.rotation.x = Math.PI / 2 + 0.32;
  bulb.position.set(0, 0.292, 0.065);
  g.add(base, stem, shade, bulb);
  parent.add(g);
}

/** Adds a realistic double-sided brushed-chrome tubular pull handle on glass doorways */
export function addGlassDoorHandle(
  parent: THREE.Object3D,
  materials: MaterialPalette,
  x: number,
  y: number,
  z: number,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const barGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.48, 8);
  const barW = new THREE.Mesh(barGeo, materials.chrome);
  barW.position.x = -0.068;
  const barE = new THREE.Mesh(barGeo, materials.chrome);
  barE.position.x = 0.068;
  const standoffGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.136, 6);
  const topStandoff = new THREE.Mesh(standoffGeo, materials.chrome);
  topStandoff.rotation.z = Math.PI / 2;
  topStandoff.position.y = 0.16;
  const botStandoff = new THREE.Mesh(standoffGeo, materials.chrome);
  botStandoff.rotation.z = Math.PI / 2;
  botStandoff.position.y = -0.16;
  g.add(barW, barE, topStandoff, botStandoff);
  parent.add(g);
}

