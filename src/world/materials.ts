import * as THREE from 'three';
import {
  TextureRegistry,
  createConcreteBumpTexture,
  createConcreteWallTexture,
  createDarkFloorTexture,
  createGiantTileFloorTexture,
  createGrassBumpTexture,
  createGrassTexture,
  createHazardStripeTexture,
  createMonitorUiTexture,
  createSoftCircleShadowTexture,
  createSoftRectShadowTexture,
  createVinylBumpTexture,
  createVinylFloorTexture,
} from './textures';

export interface MaterialPalette {
  registry: TextureRegistry;
  vinylFloor: THREE.MeshStandardMaterial;
  darkFloor: THREE.MeshStandardMaterial;
  pantryTileFloor: THREE.MeshStandardMaterial;
  giantFloor: THREE.MeshStandardMaterial;
  showroomFloor: THREE.MeshStandardMaterial;
  warehouseFloor: THREE.MeshStandardMaterial;
  jobsiteFloor: THREE.MeshStandardMaterial;
  concreteWalkway: THREE.MeshStandardMaterial;
  hazardStripe: THREE.MeshStandardMaterial;

  wallWhite: THREE.MeshStandardMaterial;
  wallConcrete: THREE.MeshStandardMaterial;
  grassWall: THREE.MeshStandardMaterial;
  orangeAccent: THREE.MeshStandardMaterial;
  giantGreen: THREE.MeshStandardMaterial;
  giantYellow: THREE.MeshStandardMaterial;

  poloRed: THREE.MeshStandardMaterial;
  poloOrange: THREE.MeshStandardMaterial;
  poloNeonOrange: THREE.MeshStandardMaterial;
  shirtWhite: THREE.MeshStandardMaterial;
  shirtBlack: THREE.MeshStandardMaterial;
  collarDark: THREE.MeshStandardMaterial;
  limeStool: THREE.MeshStandardMaterial;
  pinkStool: THREE.MeshStandardMaterial;
  greyStool: THREE.MeshStandardMaterial;

  lightWood: THREE.MeshStandardMaterial;
  mediumWood: THREE.MeshStandardMaterial;
  darkDesk: THREE.MeshStandardMaterial;
  blackMetal: THREE.MeshStandardMaterial;
  greyDoor: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  whiteFurniture: THREE.MeshStandardMaterial;
  whiteLocker: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  brownLeather: THREE.MeshStandardMaterial;
  cognacLeather: THREE.MeshStandardMaterial;
  slatePlinth: THREE.MeshStandardMaterial;
  slateSide: THREE.MeshStandardMaterial;
  walkwayCurb: THREE.MeshStandardMaterial;

  navyPants: THREE.MeshStandardMaterial;
  skinTone: THREE.MeshStandardMaterial;
  hairDark: THREE.MeshStandardMaterial;
  sneakerWhite: THREE.MeshStandardMaterial;
  plantGreen: THREE.MeshStandardMaterial;
  plantDarkGreen: THREE.MeshStandardMaterial;
  cnyRed: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  blueJug: THREE.MeshStandardMaterial;
  iceBlue: THREE.MeshStandardMaterial;
  salmon: THREE.MeshStandardMaterial;
  screenGlow: THREE.MeshBasicMaterial;
  synergixGlow: THREE.MeshBasicMaterial;
  whatsappGreen: THREE.MeshBasicMaterial;

  frostedGlass: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshStandardMaterial;
  blindScreen: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  softRectShadow: THREE.MeshBasicMaterial;
  islandShadow: THREE.MeshBasicMaterial;
  skirtingDark: THREE.MeshStandardMaterial;
  deskEdgeTrim: THREE.MeshStandardMaterial;
  ceilingWhite: THREE.MeshStandardMaterial;
  ledPanelGlow: THREE.MeshBasicMaterial;
  ductWhite: THREE.MeshStandardMaterial;

  dispose: () => void;
}

export function createMaterialPalette(): MaterialPalette {
  const registry = new TextureRegistry();
  const created: THREE.Material[] = [];

  const track = <T extends THREE.Material>(mat: T): T => {
    created.push(mat);
    return mat;
  };

  const vinylFloor = track(
    new THREE.MeshStandardMaterial({
      map: createVinylFloorTexture(registry, 4.6, 6.0),
      bumpMap: createVinylBumpTexture(registry, 4.6, 6.0),
      bumpScale: 0.018,
      roughness: 0.52,
      metalness: 0.06,
    }),
  );
  const darkFloor = track(
    new THREE.MeshStandardMaterial({
      map: createDarkFloorTexture(registry, 2.6, 2.2),
      roughness: 0.52,
      metalness: 0.06,
    }),
  );
  const pantryTileFloor = track(
    new THREE.MeshStandardMaterial({ color: 0xaab0b5, roughness: 0.48, metalness: 0.06 }),
  );
  const giantFloor = track(
    new THREE.MeshStandardMaterial({
      map: createGiantTileFloorTexture(registry, 4, 3.5),
      roughness: 0.42,
      metalness: 0.05,
    }),
  );
  const showroomFloor = track(
    new THREE.MeshStandardMaterial({ color: 0xd8cbb8, roughness: 0.5, metalness: 0.04 }),
  );
  const warehouseFloor = track(
    new THREE.MeshStandardMaterial({ color: 0x8c9296, roughness: 0.78, metalness: 0.05 }),
  );
  const jobsiteFloor = track(
    new THREE.MeshStandardMaterial({ color: 0x9ea2a4, roughness: 0.84, metalness: 0.02 }),
  );
  const concreteWalkway = track(
    new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.8, metalness: 0.03 }),
  );
  const hazardStripe = track(
    new THREE.MeshStandardMaterial({
      map: createHazardStripeTexture(registry, 5, 1),
      roughness: 0.62,
      metalness: 0.05,
    }),
  );

  const wallWhite = track(
    new THREE.MeshStandardMaterial({ color: 0xf5f4f0, roughness: 0.86, metalness: 0.01 }),
  );
  const wallConcrete = track(
    new THREE.MeshStandardMaterial({
      map: createConcreteWallTexture(registry, 1.8, 1.4),
      bumpMap: createConcreteBumpTexture(registry, 1.8, 1.4),
      bumpScale: 0.025,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );
  const grassWall = track(
    new THREE.MeshStandardMaterial({
      map: createGrassTexture(registry, 3.2, 1.6),
      bumpMap: createGrassBumpTexture(registry, 3.2, 1.6),
      bumpScale: 0.028,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );
  const orangeAccent = track(
    new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.38, metalness: 0.08 }),
  );
  const giantGreen = track(
    new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.56, metalness: 0.05 }),
  );
  const giantYellow = track(
    new THREE.MeshStandardMaterial({ color: 0xfdd835, roughness: 0.44, metalness: 0.06 }),
  );

  const poloRed = track(
    new THREE.MeshStandardMaterial({ color: 0xe53935, roughness: 0.72, metalness: 0.02 }),
  );
  const poloOrange = track(
    new THREE.MeshStandardMaterial({ color: 0xfb8c00, roughness: 0.7, metalness: 0.02 }),
  );
  const poloNeonOrange = track(
    new THREE.MeshStandardMaterial({
      color: 0xff5e00,
      emissive: 0xff4500,
      emissiveIntensity: 0.32,
      roughness: 0.58,
      metalness: 0.03,
    }),
  );
  const shirtWhite = track(
    new THREE.MeshStandardMaterial({ color: 0xf5f7fa, roughness: 0.78, metalness: 0.01 }),
  );
  const shirtBlack = track(
    new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.75, metalness: 0.03 }),
  );
  const collarDark = track(
    new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.72, metalness: 0.04 }),
  );
  const limeStool = track(
    new THREE.MeshStandardMaterial({ color: 0x9ccc3c, roughness: 0.34, metalness: 0.06 }),
  );
  const pinkStool = track(
    new THREE.MeshStandardMaterial({ color: 0xe49cb0, roughness: 0.36, metalness: 0.05 }),
  );
  const greyStool = track(
    new THREE.MeshStandardMaterial({ color: 0x767c82, roughness: 0.42, metalness: 0.12 }),
  );

  const lightWood = track(
    new THREE.MeshStandardMaterial({ color: 0xd2b48c, roughness: 0.45, metalness: 0.04 }),
  );
  const mediumWood = track(
    new THREE.MeshStandardMaterial({ color: 0x8c6239, roughness: 0.45, metalness: 0.04 }),
  );
  const darkDesk = track(
    new THREE.MeshStandardMaterial({ color: 0x2f2a27, roughness: 0.45, metalness: 0.04 }),
  );
  const blackMetal = track(
    new THREE.MeshStandardMaterial({ color: 0x1e2126, roughness: 0.34, metalness: 0.62 }),
  );
  const greyDoor = track(
    new THREE.MeshStandardMaterial({ color: 0x7e8387, roughness: 0.52, metalness: 0.16 }),
  );
  const chrome = track(
    new THREE.MeshStandardMaterial({ color: 0xcbd3dc, roughness: 0.18, metalness: 0.88 }),
  );
  const whiteFurniture = track(
    new THREE.MeshStandardMaterial({ color: 0xf0f0ed, roughness: 0.46, metalness: 0.04 }),
  );
  const whiteLocker = track(
    new THREE.MeshStandardMaterial({ color: 0xe6e8ea, roughness: 0.42, metalness: 0.12 }),
  );
  const cardboard = track(
    new THREE.MeshStandardMaterial({ color: 0xb98d5b, roughness: 0.88, metalness: 0.0 }),
  );
  const brownLeather = track(
    new THREE.MeshStandardMaterial({ color: 0x8b5a32, roughness: 0.38, metalness: 0.08 }),
  );
  const cognacLeather = track(
    new THREE.MeshStandardMaterial({ color: 0xc27129, roughness: 0.38, metalness: 0.08 }),
  );
  const slatePlinth = track(
    new THREE.MeshStandardMaterial({ color: 0x454e59, roughness: 0.62, metalness: 0.16 }),
  );
  const slateSide = track(
    new THREE.MeshStandardMaterial({ color: 0x626c78, roughness: 0.66, metalness: 0.12 }),
  );
  const walkwayCurb = track(
    new THREE.MeshStandardMaterial({ color: 0xaab4be, roughness: 0.72, metalness: 0.08 }),
  );

  const navyPants = track(
    new THREE.MeshStandardMaterial({ color: 0x2c3645, roughness: 0.8, metalness: 0.02 }),
  );
  const skinTone = track(
    new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.62, metalness: 0.02 }),
  );
  const hairDark = track(
    new THREE.MeshStandardMaterial({ color: 0x28211d, roughness: 0.68, metalness: 0.04 }),
  );
  const sneakerWhite = track(
    new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.52, metalness: 0.04 }),
  );
  const plantGreen = track(
    new THREE.MeshStandardMaterial({ color: 0x438a35, roughness: 0.76, metalness: 0.02 }),
  );
  const plantDarkGreen = track(
    new THREE.MeshStandardMaterial({ color: 0x2f6925, roughness: 0.78, metalness: 0.02 }),
  );
  const cnyRed = track(
    new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.44, metalness: 0.08 }),
  );
  const gold = track(
    new THREE.MeshStandardMaterial({ color: 0xd9ad3e, roughness: 0.24, metalness: 0.84 }),
  );
  const blueJug = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b86c4,
      transparent: true,
      opacity: 0.78,
      roughness: 0.18,
      metalness: 0.08,
    }),
  );
  const iceBlue = track(
    new THREE.MeshStandardMaterial({ color: 0xb3e5fc, roughness: 0.16, metalness: 0.1 }),
  );
  const salmon = track(
    new THREE.MeshStandardMaterial({ color: 0xf27d5f, roughness: 0.48, metalness: 0.04 }),
  );
  const screenGlow = track(
    new THREE.MeshBasicMaterial({ map: createMonitorUiTexture(registry, 'office') }),
  );
  const synergixGlow = track(
    new THREE.MeshBasicMaterial({ map: createMonitorUiTexture(registry, 'synergix') }),
  );
  const whatsappGreen = track(new THREE.MeshBasicMaterial({ color: 0x25d366 }));

  const frostedGlass = track(
    new THREE.MeshStandardMaterial({
      color: 0xdfe9ef,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      roughness: 0.12,
      metalness: 0.1,
    }),
  );
  const clearGlass = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbe2f0,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      roughness: 0.12,
      metalness: 0.1,
    }),
  );
  const blindScreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x2d3136,
      transparent: true,
      opacity: 0.78,
      roughness: 0.65,
      metalness: 0.12,
    }),
  );
  const contactShadow = track(
    new THREE.MeshBasicMaterial({
      map: createSoftCircleShadowTexture(registry),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const softRectShadow = track(
    new THREE.MeshBasicMaterial({
      map: createSoftRectShadowTexture(registry),
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const islandShadow = track(
    new THREE.MeshBasicMaterial({
      map: createSoftRectShadowTexture(registry),
      color: 0x4b647d,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  const skirtingDark = track(
    new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: 0.48, metalness: 0.24 }),
  );
  const deskEdgeTrim = track(
    new THREE.MeshStandardMaterial({ color: 0x4a433d, roughness: 0.45, metalness: 0.04 }),
  );
  const ceilingWhite = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4f4f0,
      emissive: 0xeeefe9,
      emissiveIntensity: 0.36,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );
  const ledPanelGlow = track(new THREE.MeshBasicMaterial({ color: 0xfffdf7 }));
  const ductWhite = track(
    new THREE.MeshStandardMaterial({ color: 0xe9edf0, roughness: 0.38, metalness: 0.28 }),
  );

  return {
    registry,
    vinylFloor,
    darkFloor,
    pantryTileFloor,
    giantFloor,
    showroomFloor,
    warehouseFloor,
    jobsiteFloor,
    concreteWalkway,
    hazardStripe,
    wallWhite,
    wallConcrete,
    grassWall,
    orangeAccent,
    giantGreen,
    giantYellow,
    poloRed,
    poloOrange,
    poloNeonOrange,
    shirtWhite,
    shirtBlack,
    collarDark,
    limeStool,
    pinkStool,
    greyStool,
    lightWood,
    mediumWood,
    darkDesk,
    blackMetal,
    greyDoor,
    chrome,
    whiteFurniture,
    whiteLocker,
    cardboard,
    brownLeather,
    cognacLeather,
    slatePlinth,
    slateSide,
    walkwayCurb,
    navyPants,
    skinTone,
    hairDark,
    sneakerWhite,
    plantGreen,
    plantDarkGreen,
    cnyRed,
    gold,
    blueJug,
    iceBlue,
    salmon,
    screenGlow,
    synergixGlow,
    whatsappGreen,
    frostedGlass,
    clearGlass,
    blindScreen,
    contactShadow,
    softRectShadow,
    islandShadow,
    skirtingDark,
    deskEdgeTrim,
    ceilingWhite,
    ledPanelGlow,
    ductWhite,
    dispose: () => {
      for (const mat of created) {
        mat.dispose();
      }
      registry.dispose();
    },
  };
}
