import * as THREE from 'three';

const ISO_DIR = new THREE.Vector3(1, 1.06, 1).normalize();
const ISO_DIST = 48;

// Screen-aligned ground basis vectors for South-East isometric view
const RIGHT_VEC = new THREE.Vector3(1, 0, -1).normalize();
const UP_VEC = new THREE.Vector3(-1, 0, -1).normalize();

export const OVERVIEW_CENTER: [number, number] = [-6.6, -3.5];

export class IsometricCameraController {
  public readonly camera: THREE.OrthographicCamera;
  private targetPos = new THREE.Vector3();
  private currentLook = new THREE.Vector3();
  private panOffset = new THREE.Vector3();
  private desiredFrustum = 16;
  private currentFrustum = 16;
  private aspect = 16 / 9;
  private isOverview = false;
  private isHostMode = false;
  private playerFocus = new THREE.Vector3();

  constructor(width: number, height: number, isHostMode: boolean) {
    this.isHostMode = isHostMode;
    this.aspect = Math.max(0.4, width / Math.max(1, height));
    this.desiredFrustum = isHostMode ? 33 : this.aspect < 0.85 ? 19 : 16;
    this.currentFrustum = this.desiredFrustum;
    this.isOverview = isHostMode;

    const halfH = this.currentFrustum * 0.5;
    const halfW = halfH * this.aspect;
    this.camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.5, 160);
    this.camera.up.set(0, 1, 0);
  }

  public snapTo(x: number, z: number, y = 0): void {
    this.playerFocus.set(x, y, z);
    if (this.isOverview) {
      this.currentLook.set(OVERVIEW_CENTER[0], 0.4, OVERVIEW_CENTER[1]);
      this.targetPos.copy(this.currentLook);
    } else {
      this.currentLook.set(x, y, z);
      this.targetPos.set(x, y, z);
    }
    this.applyCamera();
  }

  public resize(width: number, height: number): void {
    this.aspect = Math.max(0.4, width / Math.max(1, height));
    if (this.isOverview) {
      this.desiredFrustum = this.computeOverviewFrustum();
    }
    this.applyCamera();
  }

  private computeOverviewFrustum(): number {
    // Ensure entire X: -25..11.5 (36.5m) & Z: -16..9 (25m) diorama fits comfortably
    if (this.aspect < 1.0) return 46;
    if (this.aspect < 1.35) return 38;
    return 33;
  }

  public setOverviewMode(enabled: boolean): void {
    this.isOverview = enabled;
    this.panOffset.set(0, 0, 0);
    if (enabled) {
      this.desiredFrustum = this.computeOverviewFrustum();
    } else {
      this.desiredFrustum = this.aspect < 0.85 ? 19 : 16;
    }
  }

  public getOverviewMode(): boolean {
    return this.isOverview;
  }

  public getIsPanned(): boolean {
    return this.panOffset.lengthSq() > 0.25;
  }

  public recenter(): void {
    this.panOffset.set(0, 0, 0);
  }

  public zoomBy(deltaFactor: number): void {
    this.desiredFrustum = THREE.MathUtils.clamp(this.desiredFrustum * deltaFactor, 8.5, 48);
  }

  /**
   * Pans camera target in world XZ using screen-space pixel deltas.
   */
  public panByScreenDelta(dxPx: number, dyPx: number, viewportHeight: number): void {
    const worldPerPx = this.currentFrustum / Math.max(200, viewportHeight);
    const moveRight = -dxPx * worldPerPx;
    const moveUp = dyPx * worldPerPx * 1.45;
    this.panOffset.addScaledVector(RIGHT_VEC, moveRight);
    this.panOffset.addScaledVector(UP_VEC, moveUp);
    this.panOffset.x = THREE.MathUtils.clamp(this.panOffset.x, -30, 30);
    this.panOffset.z = THREE.MathUtils.clamp(this.panOffset.z, -24, 24);
  }

  /** Projects a horizontal input vector (right, up) to world XZ direction */
  public static screenToWorldDir(right: number, up: number): [number, number] {
    const wx = RIGHT_VEC.x * right + UP_VEC.x * up;
    const wz = RIGHT_VEC.z * right + UP_VEC.z * up;
    const len = Math.hypot(wx, wz);
    if (len < 1e-5) return [0, 0];
    return [wx / len, wz / len];
  }

  public update(playerX: number, playerZ: number, dt: number, playerY = 0): void {
    this.playerFocus.set(playerX, playerY, playerZ);
    if (this.isOverview || this.isHostMode) {
      this.targetPos.set(OVERVIEW_CENTER[0], 0.4, OVERVIEW_CENTER[1]).add(this.panOffset);
    } else {
      this.targetPos.set(playerX, playerY, playerZ).add(this.panOffset);
    }

    const lerpAmt = 1 - Math.exp(-8 * dt);
    this.currentLook.lerp(this.targetPos, lerpAmt);
    this.currentFrustum = THREE.MathUtils.lerp(this.currentFrustum, this.desiredFrustum, lerpAmt);
    this.applyCamera();
  }

  private applyCamera(): void {
    const halfH = this.currentFrustum * 0.5;
    const halfW = halfH * this.aspect;
    this.camera.left = -halfW;
    this.camera.right = halfW;
    this.camera.top = halfH;
    this.camera.bottom = -halfH;
    this.camera.updateProjectionMatrix();

    this.camera.position.copy(this.currentLook).addScaledVector(ISO_DIR, ISO_DIST);
    this.camera.lookAt(this.currentLook);
  }
}
