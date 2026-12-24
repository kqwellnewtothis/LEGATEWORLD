import * as THREE from 'three';
import type { MaterialPalette } from './materials';
import {
  createEmoteTexture,
  createFloorDecalTexture,
  createLabelSpriteTexture,
  createNametagTexture,
  createPopupBadgeTexture,
  createTargetChipTexture,
} from './textures';
import type {
  AnimatedHook,
  AvatarConfig,
  AvatarGender,
  AvatarOutfit,
  EmoteSymbol,
} from './types';

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  username: 'Guest',
  gender: 'male',
  outfit: 'neon_orange',
};

interface ActiveEmote {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  ownedTex?: THREE.CanvasTexture;
  age: number;
  duration: number;
  baseY: number;
  driftX: number;
  baseScaleX: number;
  baseScaleY: number;
}

const emoteTexCache = new WeakMap<MaterialPalette, Map<string, THREE.CanvasTexture>>();

function getCachedEmoteTexture(
  materials: MaterialPalette,
  emoji: string,
): THREE.CanvasTexture {
  let map = emoteTexCache.get(materials);
  if (!map) {
    map = new Map<string, THREE.CanvasTexture>();
    emoteTexCache.set(materials, map);
  }
  let tex = map.get(emoji);
  if (!tex) {
    tex = createEmoteTexture(materials.registry, emoji);
    map.set(emoji, tex);
  }
  return tex;
}

export interface PlayerAvatarHandle {
  group: THREE.Group;
  updateWalkAnimation: (speedRatio: number, elapsed: number) => void;
  setRotationY: (rotY: number) => void;
  setSeated: (seated: boolean) => void;
  applyConfig: (config: AvatarConfig) => void;
  setVisible: (visible: boolean) => void;
  spawnEmote: (emoji: EmoteSymbol) => void;
  spawnPopup: (text: string, bgColor?: string) => void;
  updateEmotes: (dt: number) => void;
  dispose: () => void;
}

export interface RemoteAvatarHandle {
  group: THREE.Group;
  snapPose: (x: number, y: number, z: number, rotY: number) => void;
  setTargetPose: (x: number, y: number, z: number, rotY: number) => void;
  applyConfigIfChanged: (config: AvatarConfig) => void;
  spawnEmote: (emoji: EmoteSymbol) => void;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

export interface DestinationRingHandle {
  group: THREE.Group;
  showAt: (x: number, z: number, y?: number) => void;
  hide: () => void;
  update: (dt: number) => void;
  dispose: () => void;
}

export interface StationBeaconHandle {
  group: THREE.Group;
  animate: AnimatedHook;
  setHighlighted: (active: boolean) => void;
  x: number;
  z: number;
}

export function getOutfitAppearance(
  materials: MaterialPalette,
  outfit: AvatarOutfit,
): { shirt: THREE.Material; collar: THREE.Material; accent: string } {
  switch (outfit) {
    case 'neon_orange':
      return { shirt: materials.poloNeonOrange, collar: materials.collarDark, accent: '#FF5E00' };
    case 'legate_red':
      return { shirt: materials.poloRed, collar: materials.shirtWhite, accent: '#E53935' };
    case 'white_polo':
      return { shirt: materials.shirtWhite, collar: materials.collarDark, accent: '#64748B' };
    case 'black_tee':
      return { shirt: materials.shirtBlack, collar: materials.shirtWhite, accent: '#1E2228' };
  }
}

function lerpAngle(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

/** Smooth low-poly rounded "toy diorama" avatar builder */
export function createAvatar(
  materials: MaterialPalette,
  shirtMat: THREE.Material,
  options?: {
    seated?: boolean;
    holdingTablet?: boolean;
    withYouTag?: boolean;
    hairColor?: number;
    apron?: boolean;
    gender?: AvatarGender;
    collarMat?: THREE.Material;
    nametagText?: string;
    nametagAccent?: string;
  },
): {
  group: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  bodyGroup: THREE.Group;
  headTopY: number;
  nametagBadge?: THREE.Sprite;
  nametagBaseY?: number;
  ownedDisposables: Array<{ dispose: () => void }>;
} {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);
  const ownedDisposables: Array<{ dispose: () => void }> = [];

  const isFemale = options?.gender === 'female';
  const collarMat = options?.collarMat ?? materials.shirtWhite;

  // Soft fake contact shadow on the floor (y = 0.016 avoids z-fighting)
  const shadowGeo = new THREE.CircleGeometry(options?.seated ? 0.3 : 0.32, 16);
  const shadow = new THREE.Mesh(shadowGeo, materials.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.016;
  group.add(shadow);

  const legPivotY = options?.seated ? 0.42 : 0.54;
  const hipOffset = isFemale ? 0.092 : 0.106;

  // Rounded capsule legs & chunky low-poly sneakers
  const legRadius = isFemale ? 0.07 : 0.078;
  const legGeo = new THREE.CapsuleGeometry(legRadius, 0.28, 4, 8);
  const shoeGeo = new THREE.CapsuleGeometry(isFemale ? 0.056 : 0.062, 0.09, 3, 7);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-hipOffset, legPivotY, 0);
  const leftLegMesh = new THREE.Mesh(legGeo, materials.navyPants);
  leftLegMesh.position.y = -0.22;
  const leftShoe = new THREE.Mesh(shoeGeo, materials.sneakerWhite);
  leftShoe.rotation.x = Math.PI / 2;
  leftShoe.position.set(0, -0.46, 0.035);
  leftLeg.add(leftLegMesh, leftShoe);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(hipOffset, legPivotY, 0);
  const rightLegMesh = new THREE.Mesh(legGeo, materials.navyPants);
  rightLegMesh.position.y = -0.22;
  const rightShoe = new THREE.Mesh(shoeGeo, materials.sneakerWhite);
  rightShoe.rotation.x = Math.PI / 2;
  rightShoe.position.set(0, -0.46, 0.035);
  rightLeg.add(rightLegMesh, rightShoe);

  if (options?.seated) {
    leftLeg.rotation.x = -Math.PI / 2.2;
    rightLeg.rotation.x = -Math.PI / 2.2;
  }
  bodyGroup.add(leftLeg, rightLeg);

  // Rounded capsule torso (squashed gently front-to-back for charming toy proportion)
  const torsoY = options?.seated ? 0.72 : 0.85;
  const torsoRadius = isFemale ? 0.19 : 0.215;
  const torsoLen = isFemale ? 0.22 : 0.24;
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(torsoRadius, torsoLen, 4, 10),
    shirtMat,
  );
  torso.scale.set(1.06, 1, 0.74);
  torso.position.y = torsoY;
  bodyGroup.add(torso);

  // Rounded polo collar ring + placket strip
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(torsoRadius * 0.62, torsoRadius * 0.72, 0.08, 12),
    collarMat,
  );
  collar.position.set(0, torsoY + torsoLen * 0.5 + torsoRadius * 0.84, 0);
  bodyGroup.add(collar);

  const placket = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.022, 0.1, 3, 6),
    collarMat,
  );
  placket.position.set(0, torsoY + torsoLen * 0.5 + 0.04, torsoRadius * 0.74);
  bodyGroup.add(placket);

  // Optional butcher/cashier apron
  if (options?.apron) {
    const apron = new THREE.Mesh(
      new THREE.CapsuleGeometry(torsoRadius * 0.92, torsoLen * 0.72, 3, 8),
      materials.shirtWhite,
    );
    apron.scale.set(0.95, 1, 0.25);
    apron.position.set(0, torsoY - 0.12, torsoRadius * 0.66);
    bodyGroup.add(apron);
  }

  // Rounded arms with sleeve caps & sphere hands
  const armX = isFemale ? 0.255 : 0.29;
  const sleeveGeo = new THREE.CapsuleGeometry(isFemale ? 0.068 : 0.075, 0.09, 3, 8);
  const armGeo = new THREE.CapsuleGeometry(isFemale ? 0.052 : 0.058, 0.2, 3, 8);
  const handGeo = new THREE.SphereGeometry(0.062, 8, 6);

  const makeArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * armX, torsoY + 0.16, 0);
    const sleeve = new THREE.Mesh(sleeveGeo, shirtMat);
    sleeve.position.y = -0.05;
    const forearm = new THREE.Mesh(armGeo, materials.skinTone);
    forearm.position.y = -0.22;
    const hand = new THREE.Mesh(handGeo, materials.skinTone);
    hand.position.y = -0.36;
    arm.add(sleeve, forearm, hand);
    return arm;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  if (options?.holdingTablet) {
    rightArm.rotation.x = -0.95;
    leftArm.rotation.x = -0.75;
    const tabletFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.03, 0.32),
      materials.blackMetal,
    );
    tabletFrame.position.set(0, -0.38, 0.12);
    const tabletScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.036, 0.27),
      materials.screenGlow,
    );
    tabletScreen.position.set(0, -0.38, 0.12);
    rightArm.add(tabletFrame, tabletScreen);
  } else if (options?.seated) {
    leftArm.rotation.x = -0.72;
    rightArm.rotation.x = -0.72;
  }
  bodyGroup.add(leftArm, rightArm);

  // Smooth rounded sphere head (slightly cute oversized toy diorama ratio)
  const headY = torsoY + 0.48;
  const headRadius = 0.215;
  const head = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 12, 10), materials.skinTone);
  head.scale.set(1.02, 0.98, 0.96);
  head.position.y = headY;
  bodyGroup.add(head);

  // Hair styling
  const hairMat = options?.hairColor
    ? new THREE.MeshStandardMaterial({ color: options.hairColor, roughness: 0.68, metalness: 0.04 })
    : materials.hairDark;
  if (options?.hairColor) ownedDisposables.push(hairMat);

  // Rounded hair cap wrapping top/back of sphere head
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 1.07, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hairCap.position.set(0, headY + 0.012, -0.015);
  hairCap.rotation.x = -0.28;
  bodyGroup.add(hairCap);

  if (isFemale) {
    // Soft side drapes & playful rounded ponytail
    const lockGeo = new THREE.CapsuleGeometry(0.056, 0.18, 3, 7);
    const lockL = new THREE.Mesh(lockGeo, hairMat);
    lockL.position.set(-0.185, headY - 0.05, -0.04);
    const lockR = new THREE.Mesh(lockGeo, hairMat);
    lockR.position.set(0.185, headY - 0.05, -0.04);
    const backHair = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.135, 0.1, 3, 8),
      hairMat,
    );
    backHair.scale.set(1.2, 1, 0.55);
    backHair.position.set(0, headY - 0.06, -0.175);

    const hairTie = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.022, 6, 12),
      collarMat,
    );
    hairTie.position.set(0, headY + 0.04, -0.22);

    const ponytail = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.18, 3, 8),
      hairMat,
    );
    ponytail.position.set(0, headY - 0.09, -0.285);
    ponytail.rotation.x = 0.36;
    bodyGroup.add(lockL, lockR, backHair, hairTie, ponytail);
  } else {
    // Subtle rounded front tuft / back fullness for male
    const backCap = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 0.96, 10, 6),
      hairMat,
    );
    backCap.scale.set(1.04, 0.65, 0.68);
    backCap.position.set(0, headY + 0.02, -0.1);
    bodyGroup.add(backCap);
  }

  // Glossy bead eyes facing +Z
  const eyeGeo = new THREE.SphereGeometry(0.028, 7, 6);
  const leftEye = new THREE.Mesh(eyeGeo, materials.blackMetal);
  leftEye.position.set(-0.072, headY - 0.005, 0.188);
  const rightEye = new THREE.Mesh(eyeGeo, materials.blackMetal);
  rightEye.position.set(0.072, headY - 0.005, 0.188);
  bodyGroup.add(leftEye, rightEye);

  const headTopY = headY + headRadius;

  // Compact sleek dark nametag pill
  let nametagBadge: THREE.Sprite | undefined;
  let nametagBaseY: number | undefined;
  if (options?.nametagText) {
    const { texture, aspect } = createNametagTexture(
      options.nametagText,
      options.nametagAccent ?? '#FF5E00',
    );
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
    });
    ownedDisposables.push(texture, spriteMat);
    const badge = new THREE.Sprite(spriteMat);
    const h = 0.35;
    badge.scale.set(h * aspect, h, 1);
    nametagBaseY = headTopY + 0.34;
    badge.position.y = nametagBaseY;
    badge.renderOrder = 25;
    group.add(badge);
    nametagBadge = badge;
  } else if (options?.withYouTag) {
    const { texture, aspect } = createLabelSpriteTexture(
      materials.registry,
      'YOU',
      undefined,
      '#FF5E00',
    );
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
    });
    ownedDisposables.push(spriteMat);
    const badge = new THREE.Sprite(spriteMat);
    const h = 0.36;
    badge.scale.set(h * aspect * 0.72, h, 1);
    nametagBaseY = headTopY + 0.34;
    badge.position.y = nametagBaseY;
    badge.renderOrder = 25;
    group.add(badge);
    nametagBadge = badge;
  }

  return {
    group,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    bodyGroup,
    headTopY,
    nametagBadge,
    nametagBaseY,
    ownedDisposables,
  };
}

export function createPlayerAvatar(
  materials: MaterialPalette,
  initialConfig: AvatarConfig = DEFAULT_AVATAR_CONFIG,
): PlayerAvatarHandle {
  const rootGroup = new THREE.Group();
  let phase = 0;
  let currentRotY = 0;
  let seated = false;
  let currentBuild: ReturnType<typeof createAvatar> | null = null;
  const activeEmotes: ActiveEmote[] = [];

  const disposeCurrent = () => {
    if (!currentBuild) return;
    rootGroup.remove(currentBuild.group);
    currentBuild.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
      }
    });
    for (const d of currentBuild.ownedDisposables) {
      d.dispose();
    }
    currentBuild = null;
  };

  const rebuild = (config: AvatarConfig) => {
    disposeCurrent();
    const appearance = getOutfitAppearance(materials, config.outfit);
    currentBuild = createAvatar(materials, appearance.shirt, {
      gender: config.gender,
      collarMat: appearance.collar,
      nametagText: config.username || 'Guest',
      nametagAccent: appearance.accent,
    });
    currentBuild.bodyGroup.rotation.y = currentRotY;
    rootGroup.add(currentBuild.group);
  };

  rebuild(initialConfig);

  const spawnFloatingSprite = (
    tex: THREE.CanvasTexture,
    baseScaleX: number,
    baseScaleY: number,
    duration: number,
    ownedTex?: THREE.CanvasTexture,
  ) => {
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      opacity: 1,
    });
    const sprite = new THREE.Sprite(mat);
    const baseY = (currentBuild?.headTopY ?? 1.54) + 0.62 + (seated ? -0.14 : 0);
    const driftX = (Math.random() - 0.5) * 0.24;
    sprite.position.set(driftX * 0.25, baseY, 0);
    sprite.scale.set(0.01, 0.01, 1);
    sprite.renderOrder = 32;
    rootGroup.add(sprite);
    activeEmotes.push({
      sprite,
      mat,
      ownedTex,
      age: 0,
      duration,
      baseY,
      driftX,
      baseScaleX,
      baseScaleY,
    });
    // Cap stacked emotes/popups so spam cannot hurt mobile FPS
    while (activeEmotes.length > 5) {
      const oldest = activeEmotes.shift()!;
      rootGroup.remove(oldest.sprite);
      oldest.mat.dispose();
      oldest.ownedTex?.dispose();
    }
  };

  const spawnEmote = (emoji: EmoteSymbol) => {
    const tex = getCachedEmoteTexture(materials, emoji);
    spawnFloatingSprite(tex, 0.68, 0.68, 1.85);
  };

  const spawnPopup = (text: string, bgColor = '#0E8A72') => {
    const { texture, aspect } = createPopupBadgeTexture(text, bgColor);
    const h = 0.48;
    spawnFloatingSprite(texture, h * aspect, h, 2.15, texture);
  };

  const updateEmotes = (dt: number) => {
    for (let i = activeEmotes.length - 1; i >= 0; i--) {
      const em = activeEmotes[i];
      em.age += dt;
      const t = em.age / em.duration;
      if (t >= 1) {
        rootGroup.remove(em.sprite);
        em.mat.dispose();
        em.ownedTex?.dispose();
        activeEmotes.splice(i, 1);
        continue;
      }
      const mult = t < 0.14 ? 0.15 + (t / 0.14) * 0.85 : 1 - Math.max(0, t - 0.62) * 0.28;
      em.sprite.scale.set(em.baseScaleX * mult, em.baseScaleY * mult, 1);
      em.sprite.position.y = em.baseY + t * 1.18;
      em.sprite.position.x = em.driftX * t;
      em.mat.opacity = t > 0.64 ? (1 - t) / 0.36 : 1;
    }
  };

  return {
    group: rootGroup,
    setRotationY: (rotY: number) => {
      currentRotY = rotY;
      if (currentBuild) {
        currentBuild.bodyGroup.rotation.y = rotY;
      }
    },
    setSeated: (nextSeated: boolean) => {
      seated = nextSeated;
    },
    applyConfig: (config: AvatarConfig) => {
      rebuild(config);
    },
    setVisible: (visible: boolean) => {
      rootGroup.visible = visible;
    },
    spawnEmote,
    spawnPopup,
    updateEmotes,
    dispose: () => {
      disposeCurrent();
      for (const em of activeEmotes) {
        rootGroup.remove(em.sprite);
        em.mat.dispose();
        em.ownedTex?.dispose();
      }
      activeEmotes.length = 0;
    },
    updateWalkAnimation: (speedRatio: number, elapsed: number) => {
      if (!currentBuild) return;
      const { leftLeg, rightLeg, leftArm, rightArm, bodyGroup, nametagBadge, nametagBaseY } =
        currentBuild;
      if (seated) {
        leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, -Math.PI / 2.15, 0.28);
        rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -Math.PI / 2.15, 0.28);
        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -0.74, 0.28);
        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -0.74, 0.28);
        bodyGroup.position.y = -0.14 + Math.sin(elapsed * 2.0) * 0.008;
        if (nametagBadge && nametagBaseY !== undefined) {
          nametagBadge.position.y = nametagBaseY - 0.14;
        }
        return;
      }
      if (nametagBadge && nametagBaseY !== undefined) {
        nametagBadge.position.y = nametagBaseY;
      }
      const moving = THREE.MathUtils.clamp(speedRatio, 0, 1);
      if (moving > 0.02) {
        phase += 0.22 * moving;
        const swing = Math.sin(phase * 1.45) * 0.62 * moving;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.78;
        rightArm.rotation.x = swing * 0.78;
        bodyGroup.position.y = Math.abs(Math.sin(phase * 1.45)) * 0.06 * moving;
      } else {
        leftLeg.rotation.x *= 0.82;
        rightLeg.rotation.x *= 0.82;
        leftArm.rotation.x *= 0.82;
        rightArm.rotation.x *= 0.82;
        bodyGroup.position.y = Math.sin(elapsed * 2.4) * 0.012;
      }
    },
  };
}

/**
 * Reusable remote multiplayer avatar supporting smooth position/rotation lerping,
 * dynamic nametag/outfit updates, and floating emote reactions.
 */
export function createRemoteAvatar(
  materials: MaterialPalette,
  initialConfig: AvatarConfig,
): RemoteAvatarHandle {
  const handle = createPlayerAvatar(materials, initialConfig);
  let lastConfig: AvatarConfig = { ...initialConfig };
  const targetPos = new THREE.Vector3(0, 0, 0);
  let targetRotY = 0;
  let currentRotY = 0;

  return {
    group: handle.group,
    snapPose: (x: number, y: number, z: number, rotY: number) => {
      targetPos.set(x, y, z);
      handle.group.position.set(x, y, z);
      targetRotY = rotY;
      currentRotY = rotY;
      handle.setRotationY(rotY);
    },
    setTargetPose: (x: number, y: number, z: number, rotY: number) => {
      targetPos.set(x, y, z);
      targetRotY = rotY;
    },
    applyConfigIfChanged: (config: AvatarConfig) => {
      if (
        config.username !== lastConfig.username ||
        config.gender !== lastConfig.gender ||
        config.outfit !== lastConfig.outfit
      ) {
        lastConfig = { ...config };
        handle.applyConfig(config);
      }
    },
    spawnEmote: (emoji: EmoteSymbol) => {
      handle.spawnEmote(emoji);
    },
    update: (dt: number, elapsed: number) => {
      const prevX = handle.group.position.x;
      const prevZ = handle.group.position.z;
      const t = 1 - Math.exp(-10 * dt);
      handle.group.position.lerp(targetPos, t);
      currentRotY = lerpAngle(currentRotY, targetRotY, t);
      handle.setRotationY(currentRotY);

      const movedSpeed = Math.hypot(
        handle.group.position.x - prevX,
        handle.group.position.z - prevZ,
      ) / Math.max(0.008, dt);
      const speedRatio = THREE.MathUtils.clamp(movedSpeed / 3.8, 0, 1);
      handle.updateWalkAnimation(speedRatio > 0.06 ? speedRatio : 0, elapsed);
      handle.updateEmotes(dt);
    },
    dispose: () => {
      handle.dispose();
    },
  };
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
    dispose: () => {
      innerGeo.dispose();
      innerMat.dispose();
      outerGeo.dispose();
      outerMat.dispose();
      centerGeo.dispose();
      centerMat.dispose();
    },
  };
}

/**
 * Creates a pulsing floor beacon ring for interactive SOP stations, with an
 * optional target arrow + compact chip shown ONLY when highlighted as next step.
 */
export function createStationBeacon(
  materials: MaterialPalette,
  x: number,
  z: number,
  colorHex: number,
  radius = 0.72,
  targetChipText?: string,
  accentHex?: string,
): StationBeaconHandle {
  const group = new THREE.Group();
  group.position.set(x, 0.024, z);

  const baseMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.78, radius, 32),
    baseMat,
  );
  baseRing.rotation.x = -Math.PI / 2;

  const pulseMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const pulseRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.82, radius * 1.05, 32),
    pulseMat,
  );
  pulseRing.rotation.x = -Math.PI / 2;

  const fillMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const fillDisc = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.78, 32),
    fillMat,
  );
  fillDisc.rotation.x = -Math.PI / 2;
  fillDisc.position.y = -0.002;

  // Bouncing downward arrow + compact chip (visible ONLY when highlighted as active target)
  const targetGroup = new THREE.Group();
  targetGroup.visible = false;
  targetGroup.position.y = 2.05;

  const arrowMat = new THREE.MeshBasicMaterial({ color: colorHex });
  const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 6), arrowMat);
  arrowHead.rotation.x = Math.PI;
  arrowHead.position.y = 0;

  const arrowStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.34, 6),
    arrowMat,
  );
  arrowStem.position.y = 0.34;
  targetGroup.add(arrowHead, arrowStem);

  if (targetChipText) {
    const cssColor = accentHex ?? `#${colorHex.toString(16).padStart(6, '0')}`;
    const { texture, aspect } = createTargetChipTexture(
      materials.registry,
      targetChipText,
      cssColor,
    );
    const chipMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
    });
    const chip = new THREE.Sprite(chipMat);
    const h = 0.46;
    chip.scale.set(h * aspect, h, 1);
    chip.position.y = 0.88;
    chip.renderOrder = 22;
    targetGroup.add(chip);
  }

  group.add(fillDisc, baseRing, pulseRing, targetGroup);

  let highlighted = false;

  const animate: AnimatedHook = (elapsed) => {
    const speed = highlighted ? 1.45 : 0.8;
    const cycle = (elapsed * speed + (x * 0.13 + z * 0.07)) % 1;
    const norm = cycle < 0 ? cycle + 1 : cycle;
    const s = 1 + norm * (highlighted ? 0.78 : 0.45);
    pulseRing.scale.set(s, s, 1);
    pulseMat.opacity = (1 - norm) * (highlighted ? 0.82 : 0.42);
    baseMat.opacity = highlighted ? 0.98 : 0.65;
    fillMat.opacity = highlighted ? 0.28 + Math.sin(elapsed * 4) * 0.08 : 0.12;
    if (highlighted) {
      targetGroup.position.y = 2.08 + Math.sin(elapsed * 4.2) * 0.22;
      targetGroup.rotation.y = elapsed * 1.4;
    }
  };

  return {
    group,
    animate,
    x,
    z,
    setHighlighted: (active: boolean) => {
      highlighted = active;
      targetGroup.visible = active;
    },
  };
}

/** Creates a sleek flat architectural floor decal at y = 0.014 */
export function createFloorDecal(
  materials: MaterialPalette,
  title: string,
  subtitle: string | undefined,
  accentColor: string,
  x: number,
  z: number,
  width: number,
  rotY = 0,
  y = 0.014,
): THREE.Mesh {
  const { texture, aspect } = createFloorDecalTexture(
    materials.registry,
    title,
    subtitle,
    accentColor,
  );
  const height = width / aspect;
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = rotY;
  mesh.position.set(x, y, z);
  mesh.renderOrder = 2;
  return mesh;
}

/** Creates a crisp floating pill label sprite above a room/station (retained for special markers) */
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
