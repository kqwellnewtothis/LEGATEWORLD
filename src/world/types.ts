export type ZoneId =
  | 'entrance'
  | 'product_it'
  | 'central_marketing'
  | 'operations'
  | 'accounts_hr'
  | 'lady_boss'
  | 'boss'
  | 'tea_room'
  | 'pantry_toilet'
  | 'walkway'
  | 'giant'
  | 'sales_counter'
  | 'warehouse'
  | 'reno_jobsite';

export interface BoxBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ZoneDef {
  id: ZoneId;
  label: string;
  subtitle: string;
  badgeColor: string;
  focusPos: [number, number];
  bounds: BoxBounds;
  isExterior?: boolean;
  sopTag?: string;
}

export type WalkRect = BoxBounds;
export type ObstacleBox = BoxBounds;

export type AnimatedHook = (elapsed: number, dt: number) => void;

export interface FloatingLabelDef {
  text: string;
  subtext?: string;
  color: string;
  position: [number, number, number];
  scale?: number;
}

export type CameraMode = 'isometric' | 'first_person' | 'overview';
export type AvatarGender = 'male' | 'female';
export type AvatarOutfit = 'neon_orange' | 'legate_red' | 'white_polo' | 'black_tee';

export interface AvatarConfig {
  username: string;
  gender: AvatarGender;
  outfit: AvatarOutfit;
}

export type SopStationId =
  | 'giant'
  | 'sales_counter'
  | 'operations'
  | 'accounts_hr'
  | 'warehouse'
  | 'reno_jobsite';

export type DocKey =
  | 'SO'
  | 'DRAWINGS'
  | 'SYNERGIX_OK'
  | 'WO'
  | 'SIGNED_EDO'
  | 'INVOICE';

export type HostPhase = 'FREE_ROAM' | 'LOBBY_ONLY' | 'ACT1_GIANT' | 'ACT2_FULL_SOP';

export type HostCameraPreset = 'overview' | 'office' | 'giant' | 'operations';

export type EmoteSymbol = '👍' | '😂' | '🔥' | '🎉';

export type EasterEggId = 'gong' | 'fridge' | 'toilet';

export interface LocalPoseSnapshot {
  x: number;
  y: number;
  z: number;
  rotY: number;
  camYaw: number;
}

export interface ChairDef {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  label: string;
}
