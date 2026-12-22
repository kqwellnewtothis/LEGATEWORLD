import { forwardRef, useEffect, useImperativeHandle, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { playTap, unlockAudio } from '../lib/sfx';
import type { RemotePlayerState } from '../lib/useMultiplayer';
import {
  isPointLockedByPhase,
  isStationLockedByPhase,
  isZoneIdLockedByPhase,
  OFFICE_EASTER_EGGS,
  SOP_STATION_LIST,
  SOP_STATIONS,
} from '../state/sopState';
import {
  createDestinationRing,
  createPlayerAvatar,
  createRemoteAvatar,
  type RemoteAvatarHandle,
  type StationBeaconHandle,
} from '../world/buildAvatar';
import { buildIslands } from '../world/buildIslands';
import { buildOffice } from '../world/buildOffice';
import { IsometricCameraController } from '../world/camera';
import { createMaterialPalette } from '../world/materials';
import { createSkyDomeTexture } from '../world/textures';
import type {
  AvatarConfig,
  CameraMode,
  EasterEggId,
  EmoteSymbol,
  HostCameraPreset,
  HostPhase,
  LocalPoseSnapshot,
  SopStationId,
  ZoneDef,
  ZoneId,
} from '../world/types';
import {
  findPath,
  getFloorHeight,
  isOnMezzanine,
  MEZZANINE_HEIGHT,
  moveWithSlide,
  STAIR_BOUNDS,
} from '../world/walkable';
import { getZoneAt, getZoneById, PLAYER_SPAWN } from '../world/zones';

export interface WorldCanvasHandle {
  setCameraMode: (mode: CameraMode) => void;
  recenter: () => void;
  jumpToZone: (zoneId: ZoneId) => void;
  updateAvatarConfig: (config: AvatarConfig) => void;
  setVirtualMove: (right: number, forward: number) => void;
  focusCameraPreset: (preset: HostCameraPreset) => void;
  triggerLocalEmote: (emoji: EmoteSymbol) => void;
  triggerRemoteEmote: (playerId: string, emoji: EmoteSymbol) => void;
  triggerLocalPopup: (text: string, bgColor?: string) => void;
  triggerEasterEggVisual: (eggId: EasterEggId) => boolean | void;
  walkToStationAndInteract: (stationId: SopStationId) => void;
}

interface WorldCanvasProps {
  isHostMode: boolean;
  initialAvatarConfig: AvatarConfig;
  targetStation: SopStationId | null;
  hostPhase: HostPhase;
  remotePlayersRef: MutableRefObject<Map<string, RemotePlayerState>>;
  localPoseRef: MutableRefObject<LocalPoseSnapshot>;
  presenceVersion: number;
  onZoneChange: (zone: ZoneDef | null) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  onPannedChange: (isPanned: boolean) => void;
  onNearbyStationChange: (station: SopStationId | null) => void;
  onNearbyEasterEggChange: (egg: EasterEggId | null) => void;
  onInteractStation: (station: SopStationId) => void;
  onInteractEasterEgg: (egg: EasterEggId) => void;
  onZoneLockedToast: () => void;
  onLocalPositionChange: (x: number, y: number, z: number, rotY: number) => void;
}

function lerpAngle(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export const WorldCanvas = forwardRef<WorldCanvasHandle, WorldCanvasProps>(
  function WorldCanvas(
    {
      isHostMode,
      initialAvatarConfig,
      targetStation,
      hostPhase,
      remotePlayersRef,
      localPoseRef,
      presenceVersion,
      onZoneChange,
      onCameraModeChange,
      onPannedChange,
      onNearbyStationChange,
      onNearbyEasterEggChange,
      onInteractStation,
      onInteractEasterEgg,
      onZoneLockedToast,
      onLocalPositionChange,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const controllerRef = useRef<IsometricCameraController | null>(null);
    const virtualMoveRef = useRef<{ right: number; forward: number }>({ right: 0, forward: 0 });
    const initialAvatarRef = useRef<AvatarConfig>(initialAvatarConfig);
    const targetStationRef = useRef<SopStationId | null>(targetStation);
    const hostPhaseRef = useRef<HostPhase>(hostPhase);
    const lastToastRef = useRef<number>(0);

    const beaconsRef = useRef<Partial<Record<SopStationId, StationBeaconHandle>>>({});
    const ceilingGroupRef = useRef<THREE.Group | null>(null);
    const easterHooksRef = useRef<{
      triggerGong?: () => void;
      toggleToiletDoor?: () => boolean;
    }>({});
    const barrierRefs = useRef<{
      lobby: THREE.Mesh | null;
      sales: THREE.Mesh | null;
      warehouse: THREE.Mesh | null;
    }>({ lobby: null, sales: null, warehouse: null });
    const syncRemoteAvatarsRef = useRef<() => void>(() => {});
    const remoteAvatarsMapRef = useRef<Map<string, RemoteAvatarHandle>>(new Map());

    const stateRef = useRef<{
      x: number;
      z: number;
      rotY: number;
      fpVelX: number;
      fpVelZ: number;
      path: Array<[number, number]>;
      pendingInteractStation: SopStationId | null;
      pendingEasterEgg: EasterEggId | null;
      ring: ReturnType<typeof createDestinationRing> | null;
      avatar: ReturnType<typeof createPlayerAvatar> | null;
    }>({
      x: PLAYER_SPAWN[0],
      z: PLAYER_SPAWN[1],
      rotY: Math.PI * 0.5,
      fpVelX: 0,
      fpVelZ: 0,
      path: [],
      pendingInteractStation: null,
      pendingEasterEgg: null,
      ring: null,
      avatar: null,
    });

    const callbacksRef = useRef({
      onZoneChange,
      onCameraModeChange,
      onPannedChange,
      onNearbyStationChange,
      onNearbyEasterEggChange,
      onInteractStation,
      onInteractEasterEgg,
      onZoneLockedToast,
      onLocalPositionChange,
    });
    callbacksRef.current = {
      onZoneChange,
      onCameraModeChange,
      onPannedChange,
      onNearbyStationChange,
      onNearbyEasterEggChange,
      onInteractStation,
      onInteractEasterEgg,
      onZoneLockedToast,
      onLocalPositionChange,
    };

    const fireLockedToast = () => {
      const now = performance.now();
      if (now - lastToastRef.current > 1800) {
        lastToastRef.current = now;
        callbacksRef.current.onZoneLockedToast();
      }
    };

    // Sync target beacon highlights whenever targetStation changes
    useEffect(() => {
      targetStationRef.current = targetStation;
      const map = beaconsRef.current;
      (Object.keys(map) as SopStationId[]).forEach((id) => {
        map[id]?.setHighlighted(id === targetStation);
      });
    }, [targetStation]);

    // Sync visual phase barriers whenever hostPhase changes
    useEffect(() => {
      hostPhaseRef.current = hostPhase;
      const b = barrierRefs.current;
      if (b.lobby) b.lobby.visible = hostPhase === 'LOBBY_ONLY';
      if (b.sales) b.sales.visible = hostPhase === 'ACT1_GIANT';
      if (b.warehouse) b.warehouse.visible = hostPhase === 'ACT1_GIANT';
      if (hostPhase !== 'FREE_ROAM' && hostPhase !== 'ACT2_FULL_SOP') {
        stateRef.current.path = [];
        stateRef.current.pendingInteractStation = null;
        stateRef.current.ring?.hide();
      }
    }, [hostPhase]);

    // Sync remote multiplayer avatar meshes on presence updates
    useEffect(() => {
      syncRemoteAvatarsRef.current();
    }, [presenceVersion]);

    useImperativeHandle(ref, () => ({
      setCameraMode: (mode: CameraMode) => {
        const ctrl = controllerRef.current;
        const st = stateRef.current;
        if (!ctrl) return;
        st.fpVelX = 0;
        st.fpVelZ = 0;
        ctrl.setMode(mode, st.rotY);
        if (ceilingGroupRef.current) {
          ceilingGroupRef.current.visible = mode === 'first_person';
        }
        if (mode === 'first_person') {
          st.path = [];
          st.pendingInteractStation = null;
          st.pendingEasterEgg = null;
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
      focusCameraPreset: (preset: HostCameraPreset) => {
        const ctrl = controllerRef.current;
        if (!ctrl) return;
        ctrl.focusPreset(preset);
        if (ceilingGroupRef.current) {
          ceilingGroupRef.current.visible = false;
        }
        stateRef.current.avatar?.setVisible(true);
        callbacksRef.current.onCameraModeChange('overview');
        callbacksRef.current.onPannedChange(false);
      },
      jumpToZone: (zoneId: ZoneId) => {
        if (!isHostMode && isZoneIdLockedByPhase(hostPhaseRef.current, zoneId)) {
          fireLockedToast();
          return;
        }
        const zone = getZoneById(zoneId);
        const ctrl = controllerRef.current;
        if (!zone || !ctrl) return;

        const [tx, tz] = zone.focusPos;
        const ty = getFloorHeight(tx, tz);
        const st = stateRef.current;
        st.x = tx;
        st.z = tz;
        st.fpVelX = 0;
        st.fpVelZ = 0;
        st.path = [];
        st.pendingInteractStation = null;
        st.pendingEasterEgg = null;
        st.ring?.hide();
        st.avatar?.group.position.set(tx, ty, tz);

        if (ctrl.getMode() === 'overview') {
          ctrl.setMode('isometric');
          if (ceilingGroupRef.current) {
            ceilingGroupRef.current.visible = false;
          }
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
      triggerLocalEmote: (emoji: EmoteSymbol) => {
        stateRef.current.avatar?.spawnEmote(emoji);
      },
      triggerRemoteEmote: (playerId: string, emoji: EmoteSymbol) => {
        remoteAvatarsMapRef.current.get(playerId)?.spawnEmote(emoji);
      },
      triggerLocalPopup: (text: string, bgColor?: string) => {
        stateRef.current.avatar?.spawnPopup(text, bgColor);
      },
      triggerEasterEggVisual: (eggId: EasterEggId) => {
        if (eggId === 'gong') {
          easterHooksRef.current.triggerGong?.();
          return;
        }
        if (eggId === 'toilet') {
          return easterHooksRef.current.toggleToiletDoor?.();
        }
      },
      walkToStationAndInteract: (stationId: SopStationId) => {
        if (isStationLockedByPhase(hostPhaseRef.current, stationId)) {
          fireLockedToast();
          return;
        }
        const meta = SOP_STATIONS[stationId];
        const st = stateRef.current;
        const py = getFloorHeight(st.x, st.z);
        const dist = Math.hypot(st.x - meta.pos[0], st.z - meta.pos[2]);
        if (dist <= meta.radius && Math.abs(py - meta.pos[1]) < 0.8) {
          callbacksRef.current.onInteractStation(stationId);
          return;
        }
        const path = findPath(st.x, st.z, meta.pos[0], meta.pos[2], hostPhaseRef.current);
        if (path.length > 0) {
          st.path = path;
          st.pendingInteractStation = stationId;
          st.pendingEasterEgg = null;
          const [gx, gz] = path[path.length - 1];
          st.ring?.showAt(gx, gz, getFloorHeight(gx, gz));
        }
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
      const gl = renderer.getContext();
      const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
      const gpuRenderer = debugExt
        ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? '')
        : '';
      const isSoftwareGpu = /swiftshader|llvmpipe|software|mesa offscreen/i.test(gpuRenderer);
      renderer.setPixelRatio(
        isSoftwareGpu ? 0.75 : Math.min(window.devicePixelRatio || 1, 1.75),
      );
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.shadowMap.enabled = false;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xdce8f2);
      scene.fog = new THREE.Fog(0xe8f0f7, 58, 125);

      // Bake procedural RoomEnvironment via PMREMGenerator (zero downloads, zero shadow cost)
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.48;
      roomEnv.dispose();
      pmrem.dispose();

      // Tuned bright daylight illumination balanced for ACES + RoomEnvironment (no shadow maps)
      const hemi = new THREE.HemisphereLight(0xfafcff, 0xcabca8, 0.92);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.25);
      keyLight.position.set(24, 34, 18);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xd8e9ff, 0.38);
      fillLight.position.set(-22, 18, -16);
      scene.add(fillLight);

      // Build world assets
      const materials = createMaterialPalette();

      // Sunlit vertical gradient sky dome
      const skyDomeTex = createSkyDomeTexture(materials.registry);
      const skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(105, 24, 16),
        new THREE.MeshBasicMaterial({
          map: skyDomeTex,
          side: THREE.BackSide,
          depthWrite: false,
          fog: false,
        }),
      );
      skyDome.position.set(-6.5, 0, -3.5);
      scene.add(skyDome);

      // Subtle architectural backdrop disc underneath floating diorama islands
      const skyBase = new THREE.Mesh(
        new THREE.CircleGeometry(75, 48),
        new THREE.MeshBasicMaterial({ color: 0xd4e2ee, depthWrite: false }),
      );
      skyBase.rotation.x = -Math.PI / 2;
      skyBase.position.set(-6.5, -2.5, -3.5);
      scene.add(skyBase);

      // 9 lightweight low-poly cloud clusters drifting gently around the exterior islands
      const cloudGroup = new THREE.Group();
      cloudGroup.name = 'drifting-clouds';
      const cloudPuffGeo = new THREE.IcosahedronGeometry(1, 0);
      const cloudMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xf4f8fc,
        emissiveIntensity: 0.25,
        roughness: 0.96,
        metalness: 0.0,
      });
      const cloudEntries: Array<{ g: THREE.Group; speed: number; minX: number; maxX: number }> = [];
      const cloudSeeds: Array<[number, number, number, number, number]> = [
        [-38, 10.5, -26, 1.4, 0.45],
        [-22, 12.2, -30, 1.15, 0.34],
        [4, 11.4, -31, 1.5, 0.38],
        [28, 13.0, -24, 1.35, 0.42],
        [33, 9.8, 2, 1.1, 0.36],
        [22, 13.8, 20, 1.55, 0.3],
        [-4, 11.2, 23, 1.25, 0.44],
        [-26, 10.2, 21, 1.4, 0.35],
        [-42, 12.8, 4, 1.2, 0.4],
      ];
      for (const [cx, cy, cz, scale, speed] of cloudSeeds) {
        const cluster = new THREE.Group();
        cluster.position.set(cx, cy, cz);
        cluster.scale.setScalar(scale);
        const offsets: Array<[number, number, number, number]> = [
          [-1.1, -0.1, 0.1, 0.9],
          [0, 0.35, 0, 1.25],
          [1.2, 0.0, -0.15, 0.95],
          [0.45, -0.12, 0.55, 0.72],
        ];
        for (const [ox, oy, oz, ps] of offsets) {
          const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
          puff.position.set(ox, oy, oz);
          puff.scale.set(ps * 1.3, ps * 0.7, ps);
          cluster.add(puff);
        }
        cloudGroup.add(cluster);
        cloudEntries.push({ g: cluster, speed, minX: -48, maxX: 42 });
      }
      scene.add(cloudGroup);

      const office = buildOffice(materials);
      ceilingGroupRef.current = office.ceilingGroup ?? null;
      easterHooksRef.current = {
        triggerGong: office.triggerGong,
        toggleToiletDoor: office.toggleToiletDoor,
      };
      const islands = buildIslands(materials);
      const avatar = createPlayerAvatar(materials, initialAvatarRef.current);
      const ring = createDestinationRing();

      beaconsRef.current = { ...office.beacons, ...islands.beacons };
      (Object.keys(beaconsRef.current) as SopStationId[]).forEach((id) => {
        beaconsRef.current[id]?.setHighlighted(id === targetStationRef.current);
      });

      // Subtle translucent phase barrier walls for Presenter locks
      const barrierMat = new THREE.MeshBasicMaterial({
        color: 0xff5e00,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const lobbyBarrier = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 2.0), barrierMat);
      lobbyBarrier.position.set(-1.62, 0.75, -3.2);
      lobbyBarrier.visible = hostPhaseRef.current === 'LOBBY_ONLY';

      const salesBarrier = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 2.0), barrierMat);
      salesBarrier.position.set(-9.6, 0.75, -3.2);
      salesBarrier.visible = hostPhaseRef.current === 'ACT1_GIANT';

      const warehouseBarrier = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 0.14), barrierMat);
      warehouseBarrier.position.set(-8.5, 0.75, -5.12);
      warehouseBarrier.visible = hostPhaseRef.current === 'ACT1_GIANT';

      barrierRefs.current = {
        lobby: lobbyBarrier,
        sales: salesBarrier,
        warehouse: warehouseBarrier,
      };

      // Remote players group (ZERO player-to-player collision)
      const remoteGroup = new THREE.Group();
      remoteGroup.name = 'remote-players';
      const remoteAvatars = new Map<string, RemoteAvatarHandle>();
      remoteAvatarsMapRef.current = remoteAvatars;

      const syncRemoteAvatars = () => {
        const dataMap = remotePlayersRef.current;
        for (const [id, handle] of Array.from(remoteAvatars.entries())) {
          if (!dataMap.has(id)) {
            remoteGroup.remove(handle.group);
            handle.dispose();
            remoteAvatars.delete(id);
          }
        }
        for (const [id, state] of dataMap.entries()) {
          let handle = remoteAvatars.get(id);
          if (!handle) {
            handle = createRemoteAvatar(materials, state.config);
            handle.snapPose(state.x, state.y, state.z, state.rotY);
            remoteGroup.add(handle.group);
            remoteAvatars.set(id, handle);
          } else {
            handle.applyConfigIfChanged(state.config);
          }
        }
      };
      syncRemoteAvatarsRef.current = syncRemoteAvatars;
      syncRemoteAvatars();

      const st = stateRef.current;
      st.avatar = avatar;
      st.ring = ring;
      const startY = getFloorHeight(st.x, st.z);
      avatar.group.position.set(st.x, startY, st.z);
      avatar.setRotationY(st.rotY);

      scene.add(
        office.group,
        islands.group,
        lobbyBarrier,
        salesBarrier,
        warehouseBarrier,
        remoteGroup,
        avatar.group,
        ring.group,
      );

      const animateHooks = [
        ...office.animate,
        ...islands.animate,
        (_elapsed: number, dt: number) => {
          for (const c of cloudEntries) {
            c.g.position.x += c.speed * dt;
            if (c.g.position.x > c.maxX) c.g.position.x = c.minX;
          }
        },
      ];

      // Camera controller
      const camCtrl = new IsometricCameraController(width, height, isHostMode);
      controllerRef.current = camCtrl;
      camCtrl.snapTo(st.x, st.z, startY);
      callbacksRef.current.onCameraModeChange(camCtrl.getMode());

      let lastZoneId: ZoneId | null = null;
      let lastNearbyStation: SopStationId | null = null;
      let lastNearbyEasterEgg: EasterEggId | null = null;

      const syncZoneAndProximity = (py: number) => {
        const z = getZoneAt(st.x, st.z);
        const nextId = z?.id ?? null;
        if (nextId !== lastZoneId) {
          lastZoneId = nextId;
          callbacksRef.current.onZoneChange(z);
        }

        let closest: SopStationId | null = null;
        let closestDist = Infinity;
        for (const s of SOP_STATION_LIST) {
          if (Math.abs(py - s.pos[1]) > 0.8) continue;
          const d = Math.hypot(st.x - s.pos[0], st.z - s.pos[2]);
          if (d <= s.radius && d < closestDist) {
            closestDist = d;
            closest = s.id;
          }
        }
        if (closest !== lastNearbyStation) {
          lastNearbyStation = closest;
          callbacksRef.current.onNearbyStationChange(closest);
        }

        let closestEgg: EasterEggId | null = null;
        let closestEggDist = Infinity;
        for (const egg of OFFICE_EASTER_EGGS) {
          if (Math.abs(py - egg.pos[1]) > 0.7) continue;
          const d = Math.hypot(st.x - egg.pos[0], st.z - egg.pos[2]);
          if (d <= egg.radius && d < closestEggDist) {
            closestEggDist = d;
            closestEgg = egg.id;
          }
        }
        if (closestEgg !== lastNearbyEasterEgg) {
          lastNearbyEasterEgg = closestEgg;
          callbacksRef.current.onNearbyEasterEggChange(closestEgg);
        }
      };
      syncZoneAndProximity(startY);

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
      let fpLookPointerId: number | null = null;

      const isFpMovingNow = (): boolean => {
        if (
          keys.has('KeyW') ||
          keys.has('KeyA') ||
          keys.has('KeyS') ||
          keys.has('KeyD') ||
          keys.has('ArrowUp') ||
          keys.has('ArrowDown') ||
          keys.has('ArrowLeft') ||
          keys.has('ArrowRight')
        ) {
          return true;
        }
        const vjNow = virtualMoveRef.current;
        return Math.hypot(vjNow.right, vjNow.forward) > 0.08;
      };

      const reportPanned = () => {
        const p = camCtrl.getIsPanned();
        if (p !== lastReportedPanned) {
          lastReportedPanned = p;
          callbacksRef.current.onPannedChange(p);
        }
      };

      const onKeyDown = (e: KeyboardEvent) => {
        unlockAudio();
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        ) {
          return;
        }
        const code = e.code;
        if (code === 'KeyE') {
          if (lastNearbyStation) {
            if (isStationLockedByPhase(hostPhaseRef.current, lastNearbyStation)) {
              fireLockedToast();
            } else {
              callbacksRef.current.onInteractStation(lastNearbyStation);
            }
            return;
          }
          if (lastNearbyEasterEgg) {
            callbacksRef.current.onInteractEasterEgg(lastNearbyEasterEgg);
            return;
          }
        }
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
          st.path = [];
          st.pendingInteractStation = null;
          st.pendingEasterEgg = null;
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
        unlockAudio();
        try {
          renderer.domElement.setPointerCapture(e.pointerId);
        } catch {
          // ignore synthetic pointer events
        }
        activePointers.set(e.pointerId, {
          x: e.clientX,
          y: e.clientY,
          startX: e.clientX,
          startY: e.clientY,
          startTime: performance.now(),
        });
        if (camCtrl.getMode() === 'first_person') {
          if (fpLookPointerId === null) {
            fpLookPointerId = e.pointerId;
          }
          return;
        }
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
          // Item 10: Lock screen-swipe look rotation whenever the player is moving
          if (e.pointerId === fpLookPointerId && !isFpMovingNow()) {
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
        if (e.pointerId === fpLookPointerId) {
          fpLookPointerId = null;
        }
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
          let hitY = 0;
          if (
            raycaster.ray.intersectPlane(mezzPlane, hitPoint) &&
            isOnMezzanine(hitPoint.x, hitPoint.z)
          ) {
            hasHit = true;
            hitY = MEZZANINE_HEIGHT;
          } else if (
            raycaster.ray.intersectPlane(stairPlane, hitPoint) &&
            hitPoint.x >= STAIR_BOUNDS.minX &&
            hitPoint.x <= STAIR_BOUNDS.maxX &&
            hitPoint.z >= STAIR_BOUNDS.topZ &&
            hitPoint.z <= STAIR_BOUNDS.bottomZ
          ) {
            hasHit = true;
            hitY = getFloorHeight(hitPoint.x, hitPoint.z);
          } else if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
            hasHit = true;
            hitY = 0;
          }

          if (hasHit) {
            const phase = hostPhaseRef.current;

            // Direct tap on or near an SOP station beacon
            let tappedStation: SopStationId | null = null;
            for (const s of SOP_STATION_LIST) {
              if (Math.abs(hitY - s.pos[1]) > 0.9) continue;
              if (Math.hypot(hitPoint.x - s.pos[0], hitPoint.z - s.pos[2]) <= 1.35) {
                tappedStation = s.id;
                break;
              }
            }

            // Direct tap on an office easter egg landmark
            let tappedEgg: EasterEggId | null = null;
            if (!tappedStation) {
              for (const egg of OFFICE_EASTER_EGGS) {
                if (Math.abs(hitY - egg.pos[1]) > 0.7) continue;
                if (Math.hypot(hitPoint.x - egg.pos[0], hitPoint.z - egg.pos[2]) <= 0.92) {
                  tappedEgg = egg.id;
                  break;
                }
              }
            }

            if (isPointLockedByPhase(phase, hitPoint.x, hitPoint.z)) {
              fireLockedToast();
              return;
            }

            if (tappedStation) {
              if (isStationLockedByPhase(phase, tappedStation)) {
                fireLockedToast();
                return;
              }
              const sMeta = SOP_STATIONS[tappedStation];
              const pyNow = getFloorHeight(st.x, st.z);
              if (
                Math.hypot(st.x - sMeta.pos[0], st.z - sMeta.pos[2]) <= sMeta.radius + 0.25 &&
                Math.abs(pyNow - sMeta.pos[1]) < 0.8
              ) {
                callbacksRef.current.onInteractStation(tappedStation);
                return;
              }
              st.pendingInteractStation = tappedStation;
              st.pendingEasterEgg = null;
            } else if (tappedEgg) {
              const eMeta = OFFICE_EASTER_EGGS.find((item) => item.id === tappedEgg)!;
              const pyNow = getFloorHeight(st.x, st.z);
              if (
                Math.hypot(st.x - eMeta.pos[0], st.z - eMeta.pos[2]) <= eMeta.radius + 0.2 &&
                Math.abs(pyNow - eMeta.pos[1]) < 0.7
              ) {
                callbacksRef.current.onInteractEasterEgg(tappedEgg);
                return;
              }
              st.pendingEasterEgg = tappedEgg;
              st.pendingInteractStation = null;
            } else {
              st.pendingInteractStation = null;
              st.pendingEasterEgg = null;
            }

            const path = findPath(st.x, st.z, hitPoint.x, hitPoint.z, phase);
            if (path.length > 0) {
              st.path = path;
              const [gx, gz] = path[path.length - 1];
              ring.showAt(gx, gz, getFloorHeight(gx, gz));
              playTap();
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
      window.visualViewport?.addEventListener('resize', onResize);
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      canvas.addEventListener('wheel', onWheel, { passive: false });

      // Main animation loop
      const ISO_SPEED = 4.6;
      const FP_SPEED = 3.2;
      let rafId = 0;
      let lastTime = performance.now();
      let totalElapsed = 0;

      let lastSoftwareRender = 0;

      const tick = (now: number) => {
        rafId = requestAnimationFrame(tick);
        if (document.hidden) {
          lastTime = now;
          return;
        }
        if (isSoftwareGpu && now - lastSoftwareRender < 55) {
          return;
        }
        lastSoftwareRender = now;
        const dt = Math.min(0.05, (now - lastTime) * 0.001);
        lastTime = now;
        totalElapsed += dt;

        const phase = hostPhaseRef.current;

        // Gather keyboard + virtual D-pad input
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
        if (office.ceilingGroup) {
          office.ceilingGroup.visible = activeMode === 'first_person';
        }

        if (activeMode === 'first_person') {
          let targetVx = 0;
          let targetVz = 0;
          if (hasMoveInput) {
            // Item 10: Steer camera smoothly with Left/Right and gently level pitch while walking
            camCtrl.steerFirstPerson(moveRight, dt);
            const hasFwd = Math.abs(moveUp) >= 0.1;
            const forwardInput = hasFwd ? moveUp : Math.abs(moveRight) * 0.45;
            const strafeInput = hasFwd ? moveRight * 0.2 : moveRight * 0.15;
            const [wx, wz] = camCtrl.getFirstPersonWorldDir(strafeInput, forwardInput);
            const mag = Math.min(1, Math.hypot(moveRight, moveUp));
            targetVx = wx * FP_SPEED * mag;
            targetVz = wz * FP_SPEED * mag;
          }
          const accelRate = hasMoveInput ? 10 : 12;
          const velLerp = 1 - Math.exp(-accelRate * dt);
          st.fpVelX = THREE.MathUtils.lerp(st.fpVelX, targetVx, velLerp);
          st.fpVelZ = THREE.MathUtils.lerp(st.fpVelZ, targetVz, velLerp);
          if (Math.hypot(st.fpVelX, st.fpVelZ) < 0.01 && !hasMoveInput) {
            st.fpVelX = 0;
            st.fpVelZ = 0;
          }

          const stepX = st.fpVelX * dt;
          const stepZ = st.fpVelZ * dt;
          if (Math.abs(stepX) > 1e-5 || Math.abs(stepZ) > 1e-5) {
            const [nx, nz] = moveWithSlide(st.x, st.z, stepX, stepZ, 0.22, phase);
            if (isPointLockedByPhase(phase, st.x + stepX, st.z + stepZ)) {
              fireLockedToast();
            }
            if (Math.abs(nx - st.x) < Math.abs(stepX) * 0.25) st.fpVelX = 0;
            if (Math.abs(nz - st.z) < Math.abs(stepZ) * 0.25) st.fpVelZ = 0;
            st.x = nx;
            st.z = nz;
          }
          speedRatio = Math.min(1, Math.hypot(st.fpVelX, st.fpVelZ) / FP_SPEED);
          st.rotY = camCtrl.getFirstPersonAvatarRotY();
        } else if (hasMoveInput) {
          const [wx, wz] = IsometricCameraController.screenToWorldDir(moveRight, moveUp);
          const mag = Math.min(1, Math.hypot(moveRight, moveUp));
          const step = ISO_SPEED * mag * dt;
          const [nx, nz] = moveWithSlide(st.x, st.z, wx * step, wz * step, 0.22, phase);
          if (isPointLockedByPhase(phase, st.x + wx * step, st.z + wz * step)) {
            fireLockedToast();
          }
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
              if (st.pendingInteractStation) {
                const sid = st.pendingInteractStation;
                st.pendingInteractStation = null;
                if (!isStationLockedByPhase(phase, sid)) {
                  callbacksRef.current.onInteractStation(sid);
                }
              } else if (st.pendingEasterEgg) {
                const eid = st.pendingEasterEgg;
                st.pendingEasterEgg = null;
                callbacksRef.current.onInteractEasterEgg(eid);
              }
            }
          } else {
            const nx = st.x + (dx / dist) * step;
            const nz = st.z + (dz / dist) * step;
            const [sx, sz] = moveWithSlide(st.x, st.z, nx - st.x, nz - st.z, 0.16, phase);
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
        avatar.updateEmotes(dt);
        ring.update(dt);

        // Smoothly lerp remote players (zero player-to-player collision)
        const remoteData = remotePlayersRef.current;
        for (const [id, handle] of remoteAvatars.entries()) {
          const rState = remoteData.get(id);
          if (rState) {
            handle.setTargetPose(rState.x, rState.y, rState.z, rState.rotY);
          }
          handle.update(dt, totalElapsed);
        }

        for (const fn of animateHooks) {
          fn(totalElapsed, dt);
        }

        syncZoneAndProximity(py);
        localPoseRef.current.x = st.x;
        localPoseRef.current.y = py;
        localPoseRef.current.z = st.z;
        localPoseRef.current.rotY = st.rotY;
        localPoseRef.current.camYaw = camCtrl.getFirstPersonYaw();

        callbacksRef.current.onLocalPositionChange(st.x, py, st.z, st.rotY);
        camCtrl.update(st.x, st.z, dt, py);
        renderer.render(scene, camCtrl.camera);
      };

      rafId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('resize', onResize);
        window.visualViewport?.removeEventListener('resize', onResize);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);

        syncRemoteAvatarsRef.current = () => {};
        for (const handle of remoteAvatars.values()) {
          handle.dispose();
        }
        remoteAvatars.clear();
        avatar.dispose();
        ring.dispose();

        scene.environment = null;
        envRT.dispose();

        // Thorough unmount disposal of unique geometries & custom materials
        const disposedGeos = new Set<THREE.BufferGeometry>();
        const disposedMats = new Set<THREE.Material>();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
            if (obj.geometry && !disposedGeos.has(obj.geometry)) {
              disposedGeos.add(obj.geometry);
              obj.geometry.dispose();
            }
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
              if (m && !disposedMats.has(m)) {
                disposedMats.add(m);
                m.dispose();
              }
            }
          } else if (obj instanceof THREE.Sprite) {
            if (obj.material && !disposedMats.has(obj.material)) {
              disposedMats.add(obj.material);
              obj.material.dispose();
            }
          }
        });
        materials.dispose();
        renderer.dispose();
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
        controllerRef.current = null;
        ceilingGroupRef.current = null;
      };
    }, [isHostMode, remotePlayersRef]);

    return <div ref={containerRef} className="world-canvas-container" />;
  },
);
