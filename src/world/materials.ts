import * as THREE from 'three';
import {
  TextureRegistry,
  createConcreteWallTexture,
  createDarkFloorTexture,
  createGiantTileFloorTexture,
  createGrassTexture,
  createHazardStripeTexture,
  createVinylFloorTexture,
} from './textures';

export interface MaterialPalette {
  registry: TextureRegistry;
  vinylFloor: THREE.MeshLambertMaterial;
  darkFloor: THREE.MeshLambertMaterial;
  pantryTileFloor: THREE.MeshLambertMaterial;
  giantFloor: THREE.MeshLambertMaterial;
  showroomFloor: THREE.MeshLambertMaterial;
  warehouseFloor: THREE.MeshLambertMaterial;
  jobsiteFloor: THREE.MeshLambertMaterial;
  concreteWalkway: THREE.MeshLambertMaterial;
  hazardStripe: THREE.MeshLambertMaterial;

  wallWhite: THREE.MeshLambertMaterial;
  wallConcrete: THREE.MeshLambertMaterial;
  grassWall: THREE.MeshLambertMaterial;
  orangeAccent: THREE.MeshLambertMaterial;
  giantGreen: THREE.MeshLambertMaterial;
  giantYellow: THREE.MeshLambertMaterial;

  poloRed: THREE.MeshLambertMaterial;
  poloOrange: THREE.MeshLambertMaterial;
  poloNeonOrange: THREE.MeshLambertMaterial;
  shirtWhite: THREE.MeshLambertMaterial;
  shirtBlack: THREE.MeshLambertMaterial;
  collarDark: THREE.MeshLambertMaterial;
  limeStool: THREE.MeshLambertMaterial;
  pinkStool: THREE.MeshLambertMaterial;
  greyStool: THREE.MeshLambertMaterial;

  lightWood: THREE.MeshLambertMaterial;
  mediumWood: THREE.MeshLambertMaterial;
  darkDesk: THREE.MeshLambertMaterial;
  blackMetal: THREE.MeshLambertMaterial;
  greyDoor: THREE.MeshLambertMaterial;
  chrome: THREE.MeshLambertMaterial;
  whiteFurniture: THREE.MeshLambertMaterial;
  whiteLocker: THREE.MeshLambertMaterial;
  cardboard: THREE.MeshLambertMaterial;
  brownLeather: THREE.MeshLambertMaterial;
  cognacLeather: THREE.MeshLambertMaterial;
  slatePlinth: THREE.MeshLambertMaterial;
  slateSide: THREE.MeshLambertMaterial;
  walkwayCurb: THREE.MeshLambertMaterial;

  navyPants: THREE.MeshLambertMaterial;
  skinTone: THREE.MeshLambertMaterial;
  hairDark: THREE.MeshLambertMaterial;
  sneakerWhite: THREE.MeshLambertMaterial;
  plantGreen: THREE.MeshLambertMaterial;
  plantDarkGreen: THREE.MeshLambertMaterial;
  cnyRed: THREE.MeshLambertMaterial;
  gold: THREE.MeshLambertMaterial;
  blueJug: THREE.MeshLambertMaterial;
  iceBlue: THREE.MeshLambertMaterial;
  salmon: THREE.MeshLambertMaterial;
  screenGlow: THREE.MeshBasicMaterial;
  synergixGlow: THREE.MeshBasicMaterial;
  whatsappGreen: THREE.MeshBasicMaterial;

  frostedGlass: THREE.MeshLambertMaterial;
  clearGlass: THREE.MeshLambertMaterial;
  blindScreen: THREE.MeshLambertMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  islandShadow: THREE.MeshBasicMaterial;
  skirtingDark: THREE.MeshLambertMaterial;
  deskEdgeTrim: THREE.MeshLambertMaterial;
  ceilingWhite: THREE.MeshLambertMaterial;
  ledPanelGlow: THREE.MeshBasicMaterial;
  ductWhite: THREE.MeshLambertMaterial;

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
    new THREE.MeshLambertMaterial({ map: createVinylFloorTexture(registry, 4.6, 6.0) }),
  );
  const darkFloor = track(
    new THREE.MeshLambertMaterial({ map: createDarkFloorTexture(registry, 2.6, 2.2) }),
  );
  const pantryTileFloor = track(new THREE.MeshLambertMaterial({ color: 0xaab0b5 }));
  const giantFloor = track(
    new THREE.MeshLambertMaterial({ map: createGiantTileFloorTexture(registry, 4, 3.5) }),
  );
  const showroomFloor = track(new THREE.MeshLambertMaterial({ color: 0xd8cbb8 }));
  const warehouseFloor = track(new THREE.MeshLambertMaterial({ color: 0x8c9296 }));
  const jobsiteFloor = track(new THREE.MeshLambertMaterial({ color: 0x9ea2a4 }));
  const concreteWalkway = track(new THREE.MeshLambertMaterial({ color: 0xd8dde2 }));
  const hazardStripe = track(
    new THREE.MeshLambertMaterial({ map: createHazardStripeTexture(registry, 5, 1) }),
  );

  const wallWhite = track(new THREE.MeshLambertMaterial({ color: 0xf5f4f0 }));
  const wallConcrete = track(
    new THREE.MeshLambertMaterial({ map: createConcreteWallTexture(registry, 1.8, 1.4) }),
  );
  const grassWall = track(
    new THREE.MeshLambertMaterial({ map: createGrassTexture(registry, 3.2, 1.6) }),
  );
  const orangeAccent = track(new THREE.MeshLambertMaterial({ color: 0xe67e22 }));
  const giantGreen = track(new THREE.MeshLambertMaterial({ color: 0x2e7d32 }));
  const giantYellow = track(new THREE.MeshLambertMaterial({ color: 0xfdd835 }));

  const poloRed = track(new THREE.MeshLambertMaterial({ color: 0xe53935 }));
  const poloOrange = track(new THREE.MeshLambertMaterial({ color: 0xfb8c00 }));
  const poloNeonOrange = track(
    new THREE.MeshLambertMaterial({
      color: 0xff5e00,
      emissive: 0xff4500,
      emissiveIntensity: 0.32,
    }),
  );
  const shirtWhite = track(new THREE.MeshLambertMaterial({ color: 0xf5f7fa }));
  const shirtBlack = track(new THREE.MeshLambertMaterial({ color: 0x1e2228 }));
  const collarDark = track(new THREE.MeshLambertMaterial({ color: 0x1b2026 }));
  const limeStool = track(new THREE.MeshLambertMaterial({ color: 0x9ccc3c }));
  const pinkStool = track(new THREE.MeshLambertMaterial({ color: 0xe49cb0 }));
  const greyStool = track(new THREE.MeshLambertMaterial({ color: 0x767c82 }));

  const lightWood = track(new THREE.MeshLambertMaterial({ color: 0xd2b48c }));
  const mediumWood = track(new THREE.MeshLambertMaterial({ color: 0x8c6239 }));
  const darkDesk = track(new THREE.MeshLambertMaterial({ color: 0x2f2a27 }));
  const blackMetal = track(new THREE.MeshLambertMaterial({ color: 0x1e2126 }));
  const greyDoor = track(new THREE.MeshLambertMaterial({ color: 0x7e8387 }));
  const chrome = track(new THREE.MeshLambertMaterial({ color: 0xc4ccd4 }));
  const whiteFurniture = track(new THREE.MeshLambertMaterial({ color: 0xf0f0ed }));
  const whiteLocker = track(new THREE.MeshLambertMaterial({ color: 0xe6e8ea }));
  const cardboard = track(new THREE.MeshLambertMaterial({ color: 0xb98d5b }));
  const brownLeather = track(new THREE.MeshLambertMaterial({ color: 0x8b5a32 }));
  const cognacLeather = track(new THREE.MeshLambertMaterial({ color: 0xc27129 }));
  const slatePlinth = track(new THREE.MeshLambertMaterial({ color: 0x454e59 }));
  const slateSide = track(new THREE.MeshLambertMaterial({ color: 0x626c78 }));
  const walkwayCurb = track(new THREE.MeshLambertMaterial({ color: 0xaab4be }));

  const navyPants = track(new THREE.MeshLambertMaterial({ color: 0x2c3645 }));
  const skinTone = track(new THREE.MeshLambertMaterial({ color: 0xf1c29b }));
  const hairDark = track(new THREE.MeshLambertMaterial({ color: 0x28211d }));
  const sneakerWhite = track(new THREE.MeshLambertMaterial({ color: 0xf2f4f6 }));
  const plantGreen = track(new THREE.MeshLambertMaterial({ color: 0x438a35 }));
  const plantDarkGreen = track(new THREE.MeshLambertMaterial({ color: 0x2f6925 }));
  const cnyRed = track(new THREE.MeshLambertMaterial({ color: 0xd32f2f }));
  const gold = track(new THREE.MeshLambertMaterial({ color: 0xd4a93a }));
  const blueJug = track(
    new THREE.MeshLambertMaterial({
      color: 0x3b86c4,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const iceBlue = track(new THREE.MeshLambertMaterial({ color: 0xb3e5fc }));
  const salmon = track(new THREE.MeshLambertMaterial({ color: 0xf27d5f }));
  const screenGlow = track(new THREE.MeshBasicMaterial({ color: 0x70c7f5 }));
  const synergixGlow = track(new THREE.MeshBasicMaterial({ color: 0x1ee3b3 }));
  const whatsappGreen = track(new THREE.MeshBasicMaterial({ color: 0x25d366 }));

  const frostedGlass = track(
    new THREE.MeshLambertMaterial({
      color: 0xdfe9ef,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );
  const clearGlass = track(
    new THREE.MeshLambertMaterial({
      color: 0xcbe2f0,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
  );
  const blindScreen = track(
    new THREE.MeshLambertMaterial({
      color: 0x2d3136,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const contactShadow = track(
    new THREE.MeshBasicMaterial({
      color: 0x1c2530,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  const islandShadow = track(
    new THREE.MeshBasicMaterial({
      color: 0x5c738a,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
  );
  const skirtingDark = track(new THREE.MeshLambertMaterial({ color: 0x2b3036 }));
  const deskEdgeTrim = track(new THREE.MeshLambertMaterial({ color: 0x4a433d }));
  const ceilingWhite = track(
    new THREE.MeshLambertMaterial({
      color: 0xf4f4f0,
      emissive: 0xeeefe9,
      emissiveIntensity: 0.42,
    }),
  );
  const ledPanelGlow = track(new THREE.MeshBasicMaterial({ color: 0xfffdf7 }));
  const ductWhite = track(new THREE.MeshLambertMaterial({ color: 0xe9edf0 }));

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
