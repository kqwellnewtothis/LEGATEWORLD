import { useCallback, useMemo, useRef, useState } from 'react';
import { AvatarModal } from './components/AvatarModal';
import { HudOverlay } from './components/HudOverlay';
import { WorldCanvas, type WorldCanvasHandle } from './components/WorldCanvas';
import { DEFAULT_AVATAR_CONFIG } from './world/buildAvatar';
import type { AvatarConfig, CameraMode, ZoneDef, ZoneId } from './world/types';

const STORAGE_KEY = 'legate_sop_avatar_v1';

function loadSavedAvatar(): { config: AvatarConfig; hasSaved: boolean } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { config: DEFAULT_AVATAR_CONFIG, hasSaved: false };
    const parsed = JSON.parse(raw) as Partial<AvatarConfig>;
    const validOutfits = ['neon_orange', 'legate_red', 'white_polo', 'black_tee'];
    const outfit =
      parsed.outfit && validOutfits.includes(parsed.outfit)
        ? parsed.outfit
        : 'neon_orange';
    const gender = parsed.gender === 'female' ? 'female' : 'male';
    const username =
      typeof parsed.username === 'string' && parsed.username.trim()
        ? parsed.username.trim().slice(0, 18)
        : 'Guest';
    return {
      config: { username, gender, outfit },
      hasSaved: true,
    };
  } catch {
    return { config: DEFAULT_AVATAR_CONFIG, hasSaved: false };
  }
}

export function App() {
  const canvasRef = useRef<WorldCanvasHandle | null>(null);
  const initialAvatarState = useMemo(() => loadSavedAvatar(), []);

  const isHostMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('host') === 'true';
  }, []);

  const [currentZone, setCurrentZone] = useState<ZoneDef | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>(
    isHostMode ? 'overview' : 'isometric',
  );
  const [isPanned, setIsPanned] = useState(false);
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(
    initialAvatarState.config,
  );
  const [isFirstVisit, setIsFirstVisit] = useState(!initialAvatarState.hasSaved);
  const [customizeOpen, setCustomizeOpen] = useState(
    !initialAvatarState.hasSaved && !isHostMode,
  );

  const handleSetCameraMode = useCallback((mode: CameraMode) => {
    canvasRef.current?.setCameraMode(mode);
  }, []);

  const handleRecenter = useCallback(() => {
    canvasRef.current?.recenter();
  }, []);

  const handleJumpToZone = useCallback((zoneId: ZoneId) => {
    canvasRef.current?.jumpToZone(zoneId);
  }, []);

  const handleSaveAvatar = useCallback((nextConfig: AvatarConfig) => {
    setAvatarConfig(nextConfig);
    setIsFirstVisit(false);
    setCustomizeOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextConfig));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
    canvasRef.current?.updateAvatarConfig(nextConfig);
  }, []);

  const handleVirtualMove = useCallback((right: number, forward: number) => {
    canvasRef.current?.setVirtualMove(right, forward);
  }, []);

  return (
    <main className="app-shell">
      <WorldCanvas
        ref={canvasRef}
        isHostMode={isHostMode}
        initialAvatarConfig={avatarConfig}
        onZoneChange={setCurrentZone}
        onCameraModeChange={setCameraMode}
        onPannedChange={setIsPanned}
      />
      <HudOverlay
        currentZone={currentZone}
        cameraMode={cameraMode}
        isPanned={isPanned}
        isHostMode={isHostMode}
        avatarConfig={avatarConfig}
        onSetCameraMode={handleSetCameraMode}
        onRecenter={handleRecenter}
        onJumpToZone={handleJumpToZone}
        onOpenCustomize={() => setCustomizeOpen(true)}
        onVirtualMove={handleVirtualMove}
      />
      {customizeOpen && (
        <AvatarModal
          initialConfig={avatarConfig}
          isFirstVisit={isFirstVisit}
          onSave={handleSaveAvatar}
          onClose={() => setCustomizeOpen(false)}
        />
      )}
    </main>
  );
}

export default App;
