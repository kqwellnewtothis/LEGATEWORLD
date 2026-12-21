import * as THREE from 'three';
import type { MaterialPalette } from './materials';
import { createLabelSpriteTexture } from './textures';
import type { AnimatedHook } from './types';

export interface PlayerAvatarHandle {
  group: THREE.Group;
  updateWalkAnimation: (speedRatio: number, elapsed: number) => void;
  setRotationY: (rotY: number) => void;
}

export interface DestinationRingHandle {
  group: THREE.Group;
  showAt: (x: number, z: number, y?: number) => void;
  hide: () => void;
  update: (dt: number) => void;
}

/** Shared lightweight low-poly geometries for avatars */
export function createAvatar(
  materials: MaterialPalette,
  shirtMat: THREE.Material,
  options?: {
    seated?: boolean;
    holdingTablet?: boolean;
    withYouTag?: boolean;
    hairColor?: number;
    apron?: boolean;
  },
): {
  group: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  bodyGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // Soft fake contact shadow on the floor (y = 0.016 avoids z-fighting)
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(options?.seated ? 0.32 : 0.34, 16),
    materials.contactShadow,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.016;
  group.add(shadow);

  const legPivotY = options?.seated ? 0.42 : 0.56;
  const hipOffset = 0.11;

  // Left & Right Legs
  const legGeo = new THREE.BoxGeometry(0.16, 0.46, 0.18);
  const shoeGeo = new THREE.BoxGeometry(0.17, 0.1, 0.24);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-hipOffset, legPivotY, 0);
  const leftLegMesh = new THREE.Mesh(legGeo, materials.navyPants);
  leftLegMesh.position.y = -0.23;
  const leftShoe = new THREE.Mesh(shoeGeo, materials.sneakerWhite);
  leftShoe.position.set(0, -0.49, 0.03);
  leftLeg.add(leftLegMesh, leftShoe);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(hipOffset, legPivotY, 0);
  const rightLegMesh = new THREE.Mesh(legGeo, materials.navyPants);
  rightLegMesh.position.y = -0.23;
  const rightShoe = new THREE.Mesh(shoeGeo, materials.sneakerWhite);
  rightShoe.position.set(0, -0.49, 0.03);
  rightLeg.add(rightLegMesh, rightShoe);

  if (options?.seated) {
    leftLeg.rotation.x = -Math.PI / 2.2;
    rightLeg.rotation.x = -Math.PI / 2.2;
  }

  bodyGroup.add(leftLeg, rightLeg);

  // Torso (Legate polo shirt)
  const torsoY = options?.seated ? 0.72 : 0.86;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.28), shirtMat);
  torso.position.y = torsoY;
  bodyGroup.add(torso);

  // White polo collar accent
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.3), materials.shirtWhite);
  collar.position.set(0, torsoY + 0.25, 0);
  bodyGroup.add(collar);

  // Optional butcher apron
  if (options?.apron) {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.04), materials.shirtWhite);
    apron.position.set(0, torsoY - 0.14, 0.15);
    bodyGroup.add(apron);
  }

  // Arms
  const armGeo = new THREE.BoxGeometry(0.13, 0.42, 0.14);
  const handGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.3, torsoY + 0.19, 0);
  const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 0.16), shirtMat);
  lSleeve.position.y = -0.05;
  const lArmMesh = new THREE.Mesh(armGeo, materials.skinTone);
  lArmMesh.position.y = -0.24;
  const lHand = new THREE.Mesh(handGeo, materials.skinTone);
  lHand.position.y = -0.45;
  leftArm.add(lSleeve, lArmMesh, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.3, torsoY + 0.19, 0);
  const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 0.16), shirtMat);
  rSleeve.position.y = -0.05;
  const rArmMesh = new THREE.Mesh(armGeo, materials.skinTone);
  rArmMesh.position.y = -0.24;
  const rHand = new THREE.Mesh(handGeo, materials.skinTone);
  rHand.position.y = -0.45;
  rightArm.add(rSleeve, rArmMesh, rHand);

  if (options?.holdingTablet) {
    rightArm.rotation.x = -0.95;
    leftArm.rotation.x = -0.75;
    const tabletFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.03, 0.32),
      materials.blackMetal,
    );
    tabletFrame.position.set(0, -0.46, 0.12);
    const tabletScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.036, 0.27),
      materials.screenGlow,
    );
    tabletScreen.position.set(0, -0.46, 0.12);
    rightArm.add(tabletFrame, tabletScreen);
  } else if (options?.seated) {
    leftArm.rotation.x = -0.7;
    rightArm.rotation.x = -0.7;
  }

  bodyGroup.add(leftArm, rightArm);

  // Head
  const headY = torsoY + 0.49;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.36), materials.skinTone);
  head.position.y = headY;
  bodyGroup.add(head);

  // Hair cap
  const hairMat = options?.hairColor
    ? new THREE.MeshLambertMaterial({ color: options.hairColor })
    : materials.hairDark;
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.14, 0.39), hairMat);
  hairTop.position.set(0, headY + 0.16, -0.01);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.24, 0.11), hairMat);
  hairBack.position.set(0, headY + 0.05, -0.15);
  bodyGroup.add(hairTop, hairBack);

  // Eyes (facing +Z)
  const eyeGeo = new THREE.BoxGeometry(0.055, 0.055, 0.02);
  const leftEye = new THREE.Mesh(eyeGeo, materials.blackMetal);
  leftEye.position.set(-0.085, headY + 0.01, 0.182);
  const rightEye = new THREE.Mesh(eyeGeo, materials.blackMetal);
  rightEye.position.set(0.085, headY + 0.01, 0.182);
  bodyGroup.add(leftEye, rightEye);

  // Subtle floating "YOU" badge for player avatar
  if (options?.withYouTag) {
    const { texture, aspect } = createLabelSpriteTexture(
      materials.registry,
      'YOU',
      undefined,
      '#FB8C00',
    );
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
    });
    const badge = new THREE.Sprite(spriteMat);
    const h = 0.56;
    badge.scale.set(h * aspect * 0.68, h * 0.96, 1);
    badge.position.y = headY + 0.66;
    badge.renderOrder = 25;
    group.add(badge);
  }

  return { group, leftArm, rightArm, leftLeg, rightLeg, bodyGroup };
}

export function createPlayerAvatar(materials: MaterialPalette): PlayerAvatarHandle {
  const { group, leftArm, rightArm, leftLeg, rightLeg, bodyGroup } = createAvatar(
    materials,
    materials.poloOrange,
    { withYouTag: true },
  );

  let phase = 0;

  return {
    group,
    setRotationY: (rotY: number) => {
      bodyGroup.rotation.y = rotY;
    },
    updateWalkAnimation: (speedRatio: number, elapsed: number) => {
      const moving = THREE.MathUtils.clamp(speedRatio, 0, 1);
      if (moving > 0.02) {
        phase += 0.22 * moving;
        const swing = Math.sin(phase * 1.45) * 0.65 * moving;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.8;
        rightArm.rotation.x = swing * 0.8;
        bodyGroup.position.y = Math.abs(Math.sin(phase * 1.45)) * 0.065 * moving;
      } else {
        leftLeg.rotation.x *= 0.82;
        rightLeg.rotation.x *= 0.82;
        leftArm.rotation.x *= 0.82;
        rightArm.rotation.x *= 0.82;
        bodyGroup.position.y = Math.sin(elapsed * 2.4) * 0.014;
      }
    },
  };
}

export function createNpcAvatar(
  materials: MaterialPalette,
  shirt: 'red' | 'orange' | 'white',
  options?: { seated?: boolean; holdingTablet?: boolean; apron?: boolean; hairColor?: number },
): THREE.Group {
  const shirtMat =
    shirt === 'red'
      ? materials.poloRed
      : shirt === 'orange'
        ? materials.poloOrange
        : materials.shirtWhite;
  return createAvatar(materials, shirtMat, options).group;
}

export function createDestinationRing(): DestinationRingHandle {
  const group = new THREE.Group();
  group.visible = false;
  group.position.y = 0.026;

  const innerGeo = new THREE.RingGeometry(0.24, 0.34, 28);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xfb8c00,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const inner = new THREE.Mesh(innerGeo, innerMat);
  inner.rotation.x = -Math.PI / 2;

  const outerGeo = new THREE.RingGeometry(0.38, 0.48, 28);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xffca28,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  const outer = new THREE.Mesh(outerGeo, outerMat);
  outer.rotation.x = -Math.PI / 2;

  const centerGeo = new THREE.CircleGeometry(0.11, 20);
  const centerMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const center = new THREE.Mesh(centerGeo, centerMat);
  center.rotation.x = -Math.PI / 2;
  center.position.y = 0.002;

  group.add(inner, outer, center);

  let timer = 0;

  return {
    group,
    showAt: (x: number, z: number, y = 0) => {
      group.position.set(x, y + 0.026, z);
      group.visible = true;
      timer = 0;
    },
    hide: () => {
      group.visible = false;
    },
    update: (dt: number) => {
      if (!group.visible) return;
      timer += dt;
      const cycle = (timer * 1.45) % 1;
      const outerScale = 0.8 + cycle * 1.15;
      outer.scale.set(outerScale, outerScale, 1);
      outerMat.opacity = (1 - cycle) * 0.72;
      const innerPulse = 1 + Math.sin(timer * 6) * 0.07;
      inner.scale.set(innerPulse, innerPulse, 1);
    },
  };
}

/** Creates a pulsing emissive floor beacon ring for interactive SOP stations */
export function createStationBeacon(
  x: number,
  z: number,
  colorHex: number,
  radius = 0.72,
): { group: THREE.Group; animate: AnimatedHook } {
  const group = new THREE.Group();
  group.position.set(x, 0.024, z);

  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.78, radius, 32),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  baseRing.rotation.x = -Math.PI / 2;

  const pulseMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(radius * 0.82, radius * 1.05, 32), pulseMat);
  pulseRing.rotation.x = -Math.PI / 2;

  const fillDisc = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.78, 32),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  );
  fillDisc.rotation.x = -Math.PI / 2;
  fillDisc.position.y = -0.002;

  group.add(fillDisc, baseRing, pulseRing);

  const animate: AnimatedHook = (elapsed) => {
    const cycle = (elapsed * 0.85 + (x * 0.13 + z * 0.07)) % 1;
    const norm = cycle < 0 ? cycle + 1 : cycle;
    const s = 1 + norm * 0.52;
    pulseRing.scale.set(s, s, 1);
    pulseMat.opacity = (1 - norm) * 0.52;
  };

  return { group, animate };
}

/** Creates a crisp floating pill label sprite above a room/station */
export function createWorldLabel(
  materials: MaterialPalette,
  text: string,
  subtitle: string | undefined,
  accentColor: string,
  x: number,
  y: number,
  z: number,
  height = 0.78,
): THREE.Sprite {
  const { texture, aspect } = createLabelSpriteTexture(
    materials.registry,
    text,
    subtitle,
    accentColor,
  );
  const spriteMat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(height * aspect, height, 1);
  sprite.position.set(x, y, z);
  sprite.renderOrder = 10;
  return sprite;
}
