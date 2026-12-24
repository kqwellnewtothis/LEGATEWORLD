import * as THREE from 'three';
import type { CameraMode, HostCameraPreset } from './types';

const ISO_DIR = new THREE.Vector3(1, 1.06, 1).normalize();
const ISO_DIST = 48;
const FP_EYE_HEIGHT = 1.48;
const FP_SEATED_EYE_HEIGHT = 1.18;
const FP_PITCH_LIMIT = 0.32;
const FP_TURN_SPEED = 1.05;

// Screen-aligned ground basis vectors for South-East isometric view
const RIGHT_VEC = new THREE.Vector3(1, 0, -1).normalize();
const UP_VEC = new THREE.Vector3(-1, 0, -1).normalize();

export const OVERVIEW_CENTER: [number, number] = [-6.6, -3.5];

export class IsometricCameraController {
  public readonly orthoCamera: THREE.OrthographicCamera;
  public readonly fpCamera: THREE.PerspectiveCamera;
  private mode: CameraMode = 'isometric';
  private targetPos = new THREE.Vector3();
  private currentLook = new THREE.Vector3();
  private panOffset = new THREE.Vector3();
  private presetCenter: THREE.Vector3 | null = null;
  private desiredFrustum = 16;
  private currentFrustum = 16;
  private aspect = 16 / 9;
  private playerFocus = new THREE.Vector3();

  // First-person damped look angles (Three.js YXZ Euler: yaw = 0 faces -Z North)
  private targetYaw = Math.PI * 1.5; // default facing East (+X)
  private currentYaw = Math.PI * 1.5;
  private targetPitch = 0;
  private currentPitch = 0;
  private currentEyeY = FP_EYE_HEIGHT;

  constructor(width: number, height: number, isHostMode: boolean) {
    this.aspect = Math.max(0.4, width / Math.max(1, height));
    this.mode = isHostMode ? 'overview' : 'isometric';
    this.desiredFrustum = isHostMode ? this.computeOverviewFrustum() : this.aspect < 0.85 ? 19 : 16;
    this.currentFrustum = this.desiredFrustum;

    const halfH = this.currentFrustum * 0.5;
    const halfW = halfH * this.aspect;
    this.orthoCamera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.5, 160);
    this.orthoCamera.up.set(0, 1, 0);

    this.fpCamera = new THREE.PerspectiveCamera(66, this.aspect, 0.08, 140);
    this.fpCamera.rotation.order = 'YXZ';
  }

  public get camera(): THREE.Camera {
    return this.mode === 'first_person' ? this.fpCamera : this.orthoCamera;
  }

  public getMode(): CameraMode {
    return this.mode;
  }

  public getOverviewMode(): boolean {
    return this.mode === 'overview';
  }

  public snapTo(x: number, z: number, y = 0): void {
    this.playerFocus.set(x, y, z);
    this.currentEyeY = y + FP_EYE_HEIGHT;
    if (this.mode === 'overview') {
      this.currentLook.set(OVERVIEW_CENTER[0], 0.4, OVERVIEW_CENTER[1]);
      this.targetPos.copy(this.currentLook);
    } else {
      this.currentLook.set(x, y, z);
      this.targetPos.set(x, y, z);
    }
    this.applyOrthoCamera();
    this.applyFirstPersonCamera(x, z);
  }

  public resize(width: number, height: number): void {
    this.aspect = Math.max(0.4, width / Math.max(1, height));
    if (this.mode === 'overview' && !this.presetCenter) {
      this.desiredFrustum = this.computeOverviewFrustum();
    }
    this.fpCamera.aspect = this.aspect;
    this.fpCamera.updateProjectionMatrix();
    this.applyOrthoCamera();
  }

  private computeOverviewFrustum(): number {
    if (this.aspect < 1.0) return 46;
    if (this.aspect < 1.35) return 38;
    return 33;
  }

  public setMode(nextMode: CameraMode, currentAvatarRotY?: number): void {
    this.mode = nextMode;
    this.panOffset.set(0, 0, 0);
    this.presetCenter = null;
    if (nextMode === 'overview') {
      this.desiredFrustum = this.computeOverviewFrustum();
    } else if (nextMode === 'isometric') {
      this.desiredFrustum = this.aspect < 0.85 ? 19 : 16;
    } else {
      if (currentAvatarRotY !== undefined) {
        this.targetYaw = currentAvatarRotY + Math.PI;
        this.currentYaw = this.targetYaw;
      }
      this.targetPitch = 0;
      this.currentPitch = 0;
    }
  }

  public focusPreset(preset: HostCameraPreset): void {
    this.mode = 'overview';
    this.panOffset.set(0, 0, 0);
    switch (preset) {
      case 'overview':
        this.presetCenter = new THREE.Vector3(OVERVIEW_CENTER[0], 0.4, OVERVIEW_CENTER[1]);
        this.desiredFrustum = this.computeOverviewFrustum();
        break;
      case 'office':
        this.presetCenter = new THREE.Vector3(5.75, 0.4, -7.5);
        this.desiredFrustum = 16.5;
        break;
      case 'giant':
        this.presetCenter = new THREE.Vector3(-8.5, 0.4, 5.5);
        this.desiredFrustum = 12.5;
        break;
      case 'operations':
        this.presetCenter = new THREE.Vector3(7.25, 1.35, -12.6);
        this.desiredFrustum = 10.5;
        break;
    }
  }

  public setOverviewMode(enabled: boolean): void {
    this.setMode(enabled ? 'overview' : 'isometric');
  }

  public getIsPanned(): boolean {
    return this.mode !== 'first_person' && this.panOffset.lengthSq() > 0.25;
  }

  public recenter(): void {
    this.panOffset.set(0, 0, 0);
    this.presetCenter = null;
  }

  public zoomBy(deltaFactor: number): void {
    if (this.mode === 'first_person') return;
    this.desiredFrustum = THREE.MathUtils.clamp(this.desiredFrustum * deltaFactor, 8.5, 48);
  }

  public rotateFirstPerson(dxPx: number, dyPx: number): void {
    const yawSens = 0.0026;
    const pitchSens = 0.0011;
    this.targetYaw += dxPx * yawSens;
    this.targetPitch = THREE.MathUtils.clamp(
      this.targetPitch + dyPx * pitchSens,
      -FP_PITCH_LIMIT,
      FP_PITCH_LIMIT,
    );
  }

  public getFirstPersonAvatarRotY(): number {
    return this.currentYaw + Math.PI;
  }

  public getFirstPersonYaw(): number {
    return this.currentYaw;
  }

  /** Turns smoothly in place at a calm, steady speed without forward drift or strafe */
  public turnFirstPersonInPlace(turnRight: number, dt: number): void {
    if (Math.abs(turnRight) > 0.05) {
      this.targetYaw -= turnRight * FP_TURN_SPEED * dt;
    }
    this.targetPitch = 0;
  }

  /** Locks vertical pitch to level horizon (0 rad) while walking */
  public lockPitchToHorizon(): void {
    this.targetPitch = 0;
  }

  /** Smoothly faces target yaw via shortest angular path (e.g. sitting at a desk) */
  public setFirstPersonYaw(targetYaw: number): void {
    let diff = ((targetYaw - this.currentYaw + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    this.targetYaw = this.currentYaw + diff;
    this.targetPitch = 0;
  }

  /** Projects first-person D-pad/WASD input into normalized world XZ direction */
  public getFirstPersonWorldDir(strafeRight: number, forward: number): [number, number] {
    const fx = -Math.sin(this.currentYaw);
    const fz = -Math.cos(this.currentYaw);
    const rx = Math.cos(this.currentYaw);
    const rz = -Math.sin(this.currentYaw);
    const wx = rx * strafeRight + fx * forward;
    const wz = rz * strafeRight + fz * forward;
    const len = Math.hypot(wx, wz);
    if (len < 1e-5) return [0, 0];
    return [wx / len, wz / len];
  }

  /** Pans ortho camera target in world XZ using screen-space pixel deltas */
  public panByScreenDelta(dxPx: number, dyPx: number, viewportHeight: number): void {
    if (this.mode === 'first_person') return;
    const worldPerPx = this.currentFrustum / Math.max(200, viewportHeight);
    const moveRight = -dxPx * worldPerPx;
    const moveUp = dyPx * worldPerPx * 1.45;
    this.panOffset.addScaledVector(RIGHT_VEC, moveRight);
    this.panOffset.addScaledVector(UP_VEC, moveUp);
    this.panOffset.x = THREE.MathUtils.clamp(this.panOffset.x, -30, 30);
    this.panOffset.z = THREE.MathUtils.clamp(this.panOffset.z, -24, 24);
  }

  /** Projects horizontal isometric input vector (right, up) to world XZ direction */
  public static screenToWorldDir(right: number, up: number): [number, number] {
    const wx = RIGHT_VEC.x * right + UP_VEC.x * up;
    const wz = RIGHT_VEC.z * right + UP_VEC.z * up;
    const len = Math.hypot(wx, wz);
    if (len < 1e-5) return [0, 0];
    return [wx / len, wz / len];
  }

  public update(playerX: number, playerZ: number, dt: number, playerY = 0, isSeated = false): void {
    this.playerFocus.set(playerX, playerY, playerZ);
    const lerpAmt = 1 - Math.exp(-10 * dt);

    if (this.mode === 'first_person') {
      const lookLerp = 1 - Math.exp(-18 * dt);
      this.currentYaw = THREE.MathUtils.lerp(this.currentYaw, this.targetYaw, lookLerp);
      this.currentPitch = THREE.MathUtils.lerp(this.currentPitch, this.targetPitch, lookLerp);
      const desiredEyeY = playerY + (isSeated ? FP_SEATED_EYE_HEIGHT : FP_EYE_HEIGHT);
      this.currentEyeY = THREE.MathUtils.lerp(this.currentEyeY, desiredEyeY, lerpAmt);
      this.applyFirstPersonCamera(playerX, playerZ);
      return;
    }

    if (this.mode === 'overview') {
      if (this.presetCenter) {
        this.targetPos.copy(this.presetCenter).add(this.panOffset);
      } else {
        this.targetPos.set(OVERVIEW_CENTER[0], 0.4, OVERVIEW_CENTER[1]).add(this.panOffset);
      }
    } else {
      this.targetPos.set(playerX, playerY, playerZ).add(this.panOffset);
    }

    const camLerp = 1 - Math.exp(-8 * dt);
    this.currentLook.lerp(this.targetPos, camLerp);
    this.currentFrustum = THREE.MathUtils.lerp(this.currentFrustum, this.desiredFrustum, camLerp);
    this.applyOrthoCamera();
  }

  private applyFirstPersonCamera(x: number, z: number): void {
    this.fpCamera.position.set(x, this.currentEyeY, z);
    this.fpCamera.rotation.set(this.currentPitch, this.currentYaw, 0);
  }

  private applyOrthoCamera(): void {
    const halfH = this.currentFrustum * 0.5;
    const halfW = halfH * this.aspect;
    this.orthoCamera.left = -halfW;
    this.orthoCamera.right = halfW;
    this.orthoCamera.top = halfH;
    this.orthoCamera.bottom = -halfH;
    this.orthoCamera.updateProjectionMatrix();

    this.orthoCamera.position.copy(this.currentLook).addScaledVector(ISO_DIR, ISO_DIST);
    this.orthoCamera.lookAt(this.currentLook);
  }
}
