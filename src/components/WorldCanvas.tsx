import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { createDestinationRing, createPlayerAvatar } from '../world/buildAvatar';
import { buildIslands } from '../world/buildIslands';
import { buildOffice } from '../world/buildOffice';
import { IsometricCameraController } from '../world/camera';
import { createMaterialPalette } from '../world/materials';
import type { AvatarConfig, CameraMode, ZoneDef, ZoneId } from '../world/types';
import {
  findPath,
  getFloorHeight,
  MEZZANINE_HEIGHT,
  moveWithSlide,
  OPS_MEZZ_BOUNDS,
  STAIR_BOUNDS,
} from '../world/walkable';
import { getZoneAt, getZoneById, PLAYER_SPAWN } from '../world/zones';

export interface WorldCanvasHandle {
  setCameraMode: (mode: CameraMode) => void;
  recenter: () => void;
  jumpToZone: (zoneId: ZoneId) => void;
  updateAvatarConfig: (config: AvatarConfig) => void;
  setVirtualMove: (right: number, forward: number) => void;
}

interface WorldCanvasProps {
  isHostMode: boolean;
  initialAvatarConfig: AvatarConfig;
  onZoneChange: (zone: ZoneDef | null) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  onPannedChange: (isPanned: boolean) => void;
}

function lerpAngle(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export const WorldCanvas = forwardRef<WorldCanvasHandle, WorldCanvasProps>(
  function WorldCanvas(
    { isHostMode, initialAvatarConfig, onZoneChange, onCameraModeChange, onPannedChange },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const controllerRef = useRef<IsometricCameraController | null>(null);
    const virtualMoveRef = useRef<{ right: number; forward: number }>({ right: 0, forward: 0 });
    const initialAvatarRef = useRef<AvatarConfig>(initialAvatarConfig);

    const stateRef = useRef<{
      x: number;
      z: number;
      rotY: number;
      path: Array<[number, number]>;
      ring: ReturnType<typeof createDestinationRing> | null;
      avatar: ReturnType<typeof createPlayerAvatar> | null;
    }>({
      x: PLAYER_SPAWN[0],
      z: PLAYER_SPAWN[1],
      rotY: Math.PI * 0.5,
      path: [],
      ring: null,
      avatar: null,
    });

    const callbacksRef = useRef({ onZoneChange, onCameraModeChange, onPannedChange });
    callbacksRef.current = { onZoneChange, onCameraModeChange, onPannedChange };

    useImperativeHandle(ref, () => ({
      setCameraMode: (mode: CameraMode) => {
        const ctrl = controllerRef.current;
        const st = stateRef.current;
        if (!ctrl) return;
        ctrl.setMode(mode, st.rotY);
        if (mode === 'first_person') {
          st.path = [];
          st.ring?.hide();
          st.avatar?.setVisible(false);
        } else {
          st.avatar?.setVisible(true);
        }
        callbacksRef.current.onCameraModeChange(mode);
        callbacksRef.current.onPannedChange(false);
      },
      recenter: () => {
        const ctrl = controllerRef.current;
        if (!ctrl) return;
        ctrl.recenter();
        callbacksRef.current.onPannedChange(false);
      },
      jumpToZone: (zoneId: ZoneId) => {
        const zone = getZoneById(zoneId);
        const ctrl = controllerRef.current;
        if (!zone || !ctrl) return;

        const [tx, tz] = zone.focusPos;
        const ty = getFloorHeight(tx, tz);
        const st = stateRef.current;
        st.x = tx;
        st.z = tz;
        st.path = [];
        st.ring?.hide();
        st.avatar?.group.position.set(tx, ty, tz);

        if (ctrl.getMode() === 'overview') {
          ctrl.setMode('isometric');
          st.avatar?.setVisible(true);
          callbacksRef.current.onCameraModeChange('isometric');
        }
        ctrl.recenter();
        callbacksRef.current.onPannedChange(false);
        callbacksRef.current.onZoneChange(zone);
      },
      updateAvatarConfig: (config: AvatarConfig) => {
        stateRef.current.avatar?.applyConfig(config);
      },
      setVirtualMove: (right: number, forward: number) => {
        virtualMoveRef.current = { right, forward };
      },
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      // Renderer: strictly NO real-time shadows per AGENTS.md mobile performance budget
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = false;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xdce8f2);
      scene.fog = new THREE.Fog(0xdce8f2, 54, 118);

      // Clean bright daylight illumination (no shadow maps)
      const hemi = new THREE.HemisphereLight(0xf8fbff, 0xcabca8, 1.18);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff7eb, 1.12);
      keyLight.position.set(24, 34, 18);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xd8e9ff, 0.36);
      fillLight.position.set(-22, 18, -16);
      scene.add(fillLight);

      // Subtle architectural backdrop grid plane far underneath diorama
      const skyBase = new THREE.Mesh(
        new THREE.CircleGeometry(75, 48),
        new THREE.MeshBasicMaterial({ color: 0xd0dfeb, depthWrite: false }),
      );
      skyBase.rotation.x = -Math.PI / 2;
      skyBase.position.set(-6.5, -2.5, -3.5);
      scene.add(skyBase);

      // Build world assets
      const materials = createMaterialPalette();
      const office = buildOffice(materials);
      const islands = buildIslands(materials);
      const avatar = createPlayerAvatar(materials, initialAvatarRef.current);
      const ring = createDestinationRing();

      const st = stateRef.current;
      st.avatar = avatar;
      st.ring = ring;
      const startY = getFloorHeight(st.x, st.z);
      avatar.group.position.set(st.x, startY, st.z);
      avatar.setRotationY(st.rotY);

      scene.add(office.group, islands.group, avatar.group, ring.group);

      const animateHooks = [...office.animate, ...islands.animate];

      // Camera controller (Isometric / 1st Person / Overview)
      const camCtrl = new IsometricCameraController(width, height, isHostMode);
      controllerRef.current = camCtrl;
      camCtrl.snapTo(st.x, st.z, startY);
      callbacksRef.current.onCameraModeChange(camCtrl.getMode());

      let lastZoneId: ZoneId | null = null;
      const syncZone = () => {
        const z = getZoneAt(st.x, st.z);
        const nextId = z?.id ?? null;
        if (nextId !== lastZoneId) {
          lastZoneId = nextId;
          callbacksRef.current.onZoneChange(z);
        }
      };
      syncZone();

      // Input state
      const keys = new Set<string>();
      const raycaster = new THREE.Raycaster();
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const mezzPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -MEZZANINE_HEIGHT);
      const stairRun = STAIR_BOUNDS.bottomZ - STAIR_BOUNDS.topZ;
      const stairPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
        new THREE.Vector3(0, stairRun, MEZZANINE_HEIGHT).normalize(),
        new THREE.Vector3((STAIR_BOUNDS.minX + STAIR_BOUNDS.maxX) * 0.5, 0, STAIR_BOUNDS.bottomZ),
      );
      const pointerNdc = new THREE.Vector2();
      const hitPoint = new THREE.Vector3();

      const activePointers = new Map<
        number,
        { x: number; y: number; startX: number; startY: number; startTime: number }
      >();
      let isDragging = false;
      let lastPinchDist: number | null = null;
      let lastReportedPanned = false;

      const reportPanned = () => {
        const p = camCtrl.getIsPanned();
        if (p !== lastReportedPanned) {
          lastReportedPanned = p;
          callbacksRef.current.onPannedChange(p);
        }
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        ) {
          return;
        }
        const code = e.code;
        if (
          code === 'KeyW' ||
          code === 'KeyA' ||
          code === 'KeyS' ||
          code === 'KeyD' ||
          code === 'ArrowUp' ||
          code === 'ArrowDown' ||
          code === 'ArrowLeft' ||
          code === 'ArrowRight'
        ) {
          keys.add(code);
          // Cancel click-to-walk when keyboard takes control
          st.path = [];
          ring.hide();
          if (camCtrl.getMode() === 'overview' && !isHostMode) {
            camCtrl.setMode('isometric');
            avatar.setVisible(true);
            callbacksRef.current.onCameraModeChange('isometric');
          }
          camCtrl.recenter();
          reportPanned();
          e.preventDefault();
        }
      };

      const onKeyUp = (e: KeyboardEvent) => {
        keys.delete(e.code);
      };

      const onPointerDown = (e: PointerEvent) => {
        renderer.domElement.setPointerCapture(e.pointerId);
        activePointers.set(e.pointerId, {
          x: e.clientX,
          y: e.clientY,
          startX: e.clientX,
          startY: e.clientY,
          startTime: performance.now(),
        });
        if (activePointers.size === 1) {
          isDragging = false;
          lastPinchDist = null;
        } else if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          isDragging = true;
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        const rec = activePointers.get(e.pointerId);
        if (!rec) return;

        const prevX = rec.x;
        const prevY = rec.y;
        rec.x = e.clientX;
        rec.y = e.clientY;

        if (camCtrl.getMode() === 'first_person') {
          if (activePointers.size === 1) {
            camCtrl.rotateFirstPerson(rec.x - prevX, rec.y - prevY);
            isDragging = true;
          }
          return;
        }

        if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (lastPinchDist !== null && dist > 10) {
            camCtrl.zoomBy(lastPinchDist / dist);
          }
          lastPinchDist = dist;
          isDragging = true;
          return;
        }

        const totalDist = Math.hypot(rec.x - rec.startX, rec.y - rec.startY);
        if (totalDist > 10) {
          isDragging = true;
          camCtrl.panByScreenDelta(rec.x - prevX, rec.y - prevY, container.clientHeight || height);
          reportPanned();
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        const rec = activePointers.get(e.pointerId);
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) lastPinchDist = null;
        if (!rec) return;

        if (camCtrl.getMode() === 'first_person') return;

        const elapsedMs = performance.now() - rec.startTime;
        const movedPx = Math.hypot(e.clientX - rec.startX, e.clientY - rec.startY);
        if (!isDragging && activePointers.size === 0 && movedPx < 10 && elapsedMs < 380) {
          const rect = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerNdc, camCtrl.camera);
          let hasHit = false;
          if (
            raycaster.ray.intersectPlane(mezzPlane, hitPoint) &&
            hitPoint.x >= OPS_MEZZ_BOUNDS.minX &&
            hitPoint.x <= OPS_MEZZ_BOUNDS.maxX &&
            hitPoint.z >= OPS_MEZZ_BOUNDS.minZ &&
            hitPoint.z <= OPS_MEZZ_BOUNDS.maxZ
          ) {
            hasHit = true;
          } else if (
            raycaster.ray.intersectPlane(stairPlane, hitPoint) &&
            hitPoint.x >= STAIR_BOUNDS.minX &&
            hitPoint.x <= STAIR_BOUNDS.maxX &&
            hitPoint.z >= STAIR_BOUNDS.topZ &&
            hitPoint.z <= STAIR_BOUNDS.bottomZ
          ) {
            hasHit = true;
          } else if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
            hasHit = true;
          }
          if (hasHit) {
            const path = findPath(st.x, st.z, hitPoint.x, hitPoint.z);
            if (path.length > 0) {
              st.path = path;
              const [gx, gz] = path[path.length - 1];
              ring.showAt(gx, gz, getFloorHeight(gx, gz));
              if (camCtrl.getMode() === 'overview' && !isHostMode) {
                camCtrl.setMode('isometric');
                avatar.setVisible(true);
                callbacksRef.current.onCameraModeChange('isometric');
                camCtrl.recenter();
                reportPanned();
              }
            }
          }
        }
      };

      const onWheel = (e: WheelEvent) => {
        if (camCtrl.getMode() === 'first_person') return;
        e.preventDefault();
        camCtrl.zoomBy(e.deltaY > 0 ? 1.1 : 0.91);
      };

      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        renderer.setSize(w, h);
        camCtrl.resize(w, h);
      };

      const canvas = renderer.domElement;
      canvas.style.touchAction = 'none';
      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      window.addEventListener('keydown', onKeyDown, { passive: false });
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('resize', onResize);
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      canvas.addEventListener('wheel', onWheel, { passive: false });

      // Main animation loop
      const ISO_SPEED = 4.6;
      const FP_SPEED = 3.8;
      let rafId = 0;
      let lastTime = performance.now();
      let totalElapsed = 0;

      const tick = (now: number) => {
        rafId = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - lastTime) * 0.001);
        lastTime = now;
        totalElapsed += dt;

        // Gather keyboard + virtual joystick input
        let inRight = 0;
        let inUp = 0;
        if (keys.has('KeyD') || keys.has('ArrowRight')) inRight += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) inRight -= 1;
        if (keys.has('KeyW') || keys.has('ArrowUp')) inUp += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) inUp -= 1;

        const vj = virtualMoveRef.current;
        const moveRight = inRight + vj.right;
        const moveUp = inUp + vj.forward;
        const hasMoveInput = Math.hypot(moveRight, moveUp) > 0.08;

        let speedRatio = 0;
        const activeMode = camCtrl.getMode();

        if (activeMode === 'first_person') {
          if (hasMoveInput) {
            const [wx, wz] = camCtrl.getFirstPersonWorldDir(moveRight, moveUp);
            const mag = Math.min(1, Math.hypot(moveRight, moveUp));
            const step = FP_SPEED * mag * dt;
            const [nx, nz] = moveWithSlide(st.x, st.z, wx * step, wz * step, 0.22);
            st.x = nx;
            st.z = nz;
            speedRatio = mag;
          }
          st.rotY = camCtrl.getFirstPersonAvatarRotY();
        } else if (hasMoveInput) {
          const [wx, wz] = IsometricCameraController.screenToWorldDir(moveRight, moveUp);
          const mag = Math.min(1, Math.hypot(moveRight, moveUp));
          const step = ISO_SPEED * mag * dt;
          const [nx, nz] = moveWithSlide(st.x, st.z, wx * step, wz * step, 0.22);
          const movedDist = Math.hypot(nx - st.x, nz - st.z);
          st.x = nx;
          st.z = nz;
          st.rotY = lerpAngle(st.rotY, Math.atan2(wx, wz), 1 - Math.exp(-14 * dt));
          speedRatio = movedDist > 0.0005 ? 1 : 0.25;
        } else if (st.path.length > 0) {
          const [tx, tz] = st.path[0];
          const dx = tx - st.x;
          const dz = tz - st.z;
          const dist = Math.hypot(dx, dz);
          const step = ISO_SPEED * dt;
          if (dist <= step + 0.06) {
            st.x = tx;
            st.z = tz;
            st.path.shift();
            if (st.path.length === 0) {
              ring.hide();
            }
          } else {
            const nx = st.x + (dx / dist) * step;
            const nz = st.z + (dz / dist) * step;
            const [sx, sz] = moveWithSlide(st.x, st.z, nx - st.x, nz - st.z, 0.16);
            st.x = sx;
            st.z = sz;
            st.rotY = lerpAngle(st.rotY, Math.atan2(dx, dz), 1 - Math.exp(-14 * dt));
          }
          speedRatio = 1;
        }

        const py = getFloorHeight(st.x, st.z);
        avatar.group.position.set(st.x, py, st.z);
        avatar.setRotationY(st.rotY);
        avatar.updateWalkAnimation(speedRatio, totalElapsed);
        ring.update(dt);

        for (const fn of animateHooks) {
          fn(totalElapsed, dt);
        }

        syncZone();
        camCtrl.update(st.x, st.z, dt, py);
        renderer.render(scene, camCtrl.camera);
      };

      rafId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('resize', onResize);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);

        avatar.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
            obj.geometry?.dispose();
          }
        });
        materials.dispose();
        renderer.dispose();
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
        controllerRef.current = null;
      };
    }, [isHostMode]);

    return <div ref={containerRef} className="world-canvas-container" />;
  },
);
