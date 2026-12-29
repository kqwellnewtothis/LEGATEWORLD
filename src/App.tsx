import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AvatarModal } from './components/AvatarModal';
import { HostPanel } from './components/HostPanel';
import { HudOverlay } from './components/HudOverlay';
import { ReceiptModal } from './components/ReceiptModal';
import { SopModal } from './components/SopModal';
import { WorldCanvas, type WorldCanvasHandle } from './components/WorldCanvas';
import {
  isSfxMuted,
  playBlocked,
  playGong,
  playReceipt,
  playSuccess,
  playTap,
  toggleSfxMuted,
} from './lib/sfx';
import { useMultiplayer } from './lib/useMultiplayer';
import {
  formatRelayTime,
  getNextTargetStation,
  isStationLockedByPhase,
  loadSopProgress,
  resetSopProgress,
  saveSopProgress,
  SOP_STATIONS,
  type SopProgressState,
} from './state/sopState';
import { DEFAULT_AVATAR_CONFIG } from './world/buildAvatar';
import type {
  AvatarConfig,
  CameraMode,
  ChairDef,
  EasterEggId,
  EmoteSymbol,
  HostCameraPreset,
  HostPhase,
  LocalPoseSnapshot,
  SopStationId,
  ZoneDef,
  ZoneId,
} from './world/types';
import { PLAYER_SPAWN } from './world/zones';

const STORAGE_KEY = 'legate_sop_avatar_v1';
const HOST_SESSION_KEY = 'legate_host_unlocked';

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

function loadHostUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(HOST_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function App() {
  const canvasRef = useRef<WorldCanvasHandle | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const localPoseRef = useRef<LocalPoseSnapshot>({
    x: PLAYER_SPAWN[0],
    y: 0,
    z: PLAYER_SPAWN[1],
    rotY: Math.PI * 0.5,
    camYaw: Math.PI * 1.5,
  });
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
  const [sopProgress, setSopProgress] = useState<SopProgressState>(() => loadSopProgress());
  const [nearbyStation, setNearbyStation] = useState<SopStationId | null>(null);
  const [nearbyEasterEgg, setNearbyEasterEgg] = useState<EasterEggId | null>(null);
  const [nearbyChair, setNearbyChair] = useState<ChairDef | null>(null);
  const [isSeated, setIsSeated] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [activeStationModal, setActiveStationModal] = useState<SopStationId | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => isSfxMuted());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isHostUnlocked, setIsHostUnlocked] = useState<boolean>(() =>
    isHostMode ? loadHostUnlocked() : false,
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const handleZoneLockedToast = useCallback(() => {
    playBlocked();
    showToast('🔒 Wait for the presenter to unlock this zone!');
  }, [showToast]);

  const handleRemoteEmote = useCallback((playerId: string, emoji: EmoteSymbol) => {
    canvasRef.current?.triggerRemoteEmote(playerId, emoji);
  }, []);

  const handleRemoteFinisher = useCallback(
    (username: string, durationSec: number) => {
      playSuccess();
      showToast(`🎉 ${username} finished the Relay in ${formatRelayTime(durationSec)}!`);
    },
    [showToast],
  );

  const completedAtMs = useMemo(() => {
    if (!sopProgress.completedAt) return null;
    const ms = Date.parse(sopProgress.completedAt);
    return Number.isFinite(ms) ? ms : null;
  }, [sopProgress.completedAt]);

  const mp = useMultiplayer({
    avatarConfig,
    sopStep: sopProgress.step,
    sopCompleted: sopProgress.step >= 6,
    relayDurationSec: sopProgress.relayDurationSec,
    completedAtMs,
    isHostMode,
    isHostUnlocked,
    onRemoteEmote: handleRemoteEmote,
    onRemoteFinisher: handleRemoteFinisher,
  });

  const targetStation = useMemo(
    () => getNextTargetStation(sopProgress, mp.hostPhase),
    [mp.hostPhase, sopProgress],
  );

  const commitProgress = useCallback(
    (updater: (prev: SopProgressState) => SopProgressState) => {
      setSopProgress((prev) => {
        const next = updater(prev);
        saveSopProgress(next);
        return next;
      });
    },
    [],
  );

  const ensureRelayStarted = useCallback(() => {
    commitProgress((prev) => {
      if (prev.relayStartAt !== null || prev.step >= 6) return prev;
      return { ...prev, relayStartAt: Date.now() };
    });
  }, [commitProgress]);

  // Start Relay timer automatically if returning visitor enters without welcome modal
  useEffect(() => {
    if (!isHostMode && !customizeOpen && sopProgress.relayStartAt === null && sopProgress.step < 6) {
      ensureRelayStarted();
    }
  }, [customizeOpen, ensureRelayStarted, isHostMode, sopProgress.relayStartAt, sopProgress.step]);

  const handleCompleteGiant = useCallback(() => {
    commitProgress((prev) => ({
      ...prev,
      giantCompleted: true,
      relayStartAt: prev.relayStartAt ?? Date.now(),
    }));
    playSuccess();
    canvasRef.current?.triggerLocalPopup('✓ Act 1 Done!', '#2E7D32');
    showToast('Act 1 done! Head to Step 1: Sales Counter.');
  }, [commitProgress, showToast]);

  const handleCompleteStep1 = useCallback(() => {
    commitProgress((prev) => ({
      ...prev,
      step: Math.max(prev.step, 1),
      docs: { ...prev.docs, SO: true, DRAWINGS: true },
      relayStartAt: prev.relayStartAt ?? Date.now(),
    }));
    playSuccess();
    canvasRef.current?.triggerLocalPopup('+ SO + Drawings', '#FB8C00');
    showToast('Collected SO + Drawings! Head upstairs to Operations.');
  }, [commitProgress, showToast]);

  const handleCompleteStep2 = useCallback(() => {
    commitProgress((prev) => ({
      ...prev,
      step: Math.max(prev.step, 2),
      relayStartAt: prev.relayStartAt ?? Date.now(),
    }));
    playSuccess();
    canvasRef.current?.triggerLocalPopup('+ SO Printed', '#FB8C00');
    showToast('SO Packet printed! Head to Accounts & HR.');
  }, [commitProgress, showToast]);

  const handleCompleteStep3 = useCallback(() => {
    commitProgress((prev) => ({
      ...prev,
      step: Math.max(prev.step, 3),
      docs: { ...prev.docs, SYNERGIX_OK: true },
      relayStartAt: prev.relayStartAt ?? Date.now(),
    }));
    playSuccess();
    canvasRef.current?.triggerLocalPopup('+ Synergix OK', '#0E8A72');
    showToast('Synergix OK! Warehouse gate unlocked.');
  }, [commitProgress, showToast]);

  const handleCompleteStep4 = useCallback(() => {
    commitProgress((prev) => ({
      ...prev,
      step: Math.max(prev.step, 4),
      docs: { ...prev.docs, WO: true },
      relayStartAt: prev.relayStartAt ?? Date.now(),
    }));
    playSuccess();
    canvasRef.current?.triggerLocalPopup('+ WO + e-DO', '#D97706');
    showToast('Finished Goods & e-DO ready! Head to Reno Jobsite.');
  }, [commitProgress, showToast]);

  const handleCompleteStep5 = useCallback(() => {
    commitProgress((prev) => ({
      ...prev,
      step: Math.max(prev.step, 5),
      docs: { ...prev.docs, SIGNED_EDO: true },
      relayStartAt: prev.relayStartAt ?? Date.now(),
    }));
    playSuccess();
    canvasRef.current?.triggerLocalPopup('+ Signed e-DO', '#25D366');
    showToast('Signed e-DO collected! Return to Accounts & HR.');
  }, [commitProgress, showToast]);

  const handleCompleteStep6 = useCallback(() => {
    const nowMs = Date.now();
    const isFreshFinish = sopProgress.step < 6;
    const computedDuration =
      sopProgress.relayDurationSec ??
      Math.max(1, Math.round((nowMs - (sopProgress.relayStartAt ?? nowMs)) / 1000));

    commitProgress((prev) => ({
      ...prev,
      step: 6,
      docs: { ...prev.docs, INVOICE: true },
      completedAt: prev.completedAt ?? new Date(nowMs).toISOString(),
      relayStartAt: prev.relayStartAt ?? nowMs,
      relayDurationSec: prev.relayDurationSec ?? computedDuration,
    }));

    if (isFreshFinish) {
      mp.broadcastFinish(avatarConfig.username || 'Guest', computedDuration);
    }

    playReceipt();
    canvasRef.current?.triggerLocalPopup('+ Invoice! 🧾', '#0E8A72');
    setActiveStationModal(null);
    setReceiptOpen(true);
  }, [avatarConfig.username, commitProgress, mp, sopProgress.relayDurationSec, sopProgress.relayStartAt, sopProgress.step]);

  const handleResetSop = useCallback(() => {
    playTap();
    setSopProgress(resetSopProgress());
    setActiveStationModal(null);
    setReceiptOpen(false);
    showToast('SOP progress & Relay timer reset.');
  }, [showToast]);

  const handleInteractStation = useCallback(
    (stationId: SopStationId) => {
      if (!isHostMode && isStationLockedByPhase(mp.hostPhase, stationId)) {
        handleZoneLockedToast();
        return;
      }
      playTap();
      setActiveStationModal(stationId);
    },
    [handleZoneLockedToast, isHostMode, mp.hostPhase],
  );

  const handleInteractEasterEgg = useCallback(
    (eggId: EasterEggId) => {
      if (eggId === 'gong') {
        playGong();
        canvasRef.current?.triggerEasterEggVisual('gong');
        canvasRef.current?.triggerLocalPopup('🔔 DEAL CLOSED!', '#FF5E00');
        showToast('🔔 Deal Closed! Ring the Sales Gong!');
      } else if (eggId === 'fridge') {
        playTap();
        showToast('🧊 Gentle Reminder: Label your food — max 1 week in fridge!');
      } else if (eggId === 'toilet') {
        playTap();
        const isVacant = canvasRef.current?.triggerEasterEggVisual('toilet');
        if (isVacant === false) {
          showToast('🚪 Toilet is OCCUPIED — knock first lah!');
        } else {
          showToast('🚪 Toilet is VACANT — all clear!');
        }
      }
    },
    [showToast],
  );

  const handleWalkToTarget = useCallback(() => {
    if (!targetStation) return;
    playTap();
    if (cameraMode === 'first_person') {
      const meta = SOP_STATIONS[targetStation];
      showToast(`Follow the compass arrow toward ${meta.label}!`);
      return;
    }
    canvasRef.current?.walkToStationAndInteract(targetStation);
  }, [cameraMode, showToast, targetStation]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = toggleSfxMuted();
    setSfxMuted(nextMuted);
    showToast(nextMuted ? '🔇 Sound effects muted' : '🔊 Sound effects on');
  }, [showToast]);

  const handleSetCameraMode = useCallback((mode: CameraMode) => {
    playTap();
    canvasRef.current?.setCameraMode(mode);
  }, []);

  const handleRecenter = useCallback(() => {
    playTap();
    canvasRef.current?.recenter();
  }, []);

  const handleJumpToZone = useCallback((zoneId: ZoneId) => {
    playTap();
    canvasRef.current?.jumpToZone(zoneId);
  }, []);

  const handleSaveAvatar = useCallback(
    (nextConfig: AvatarConfig) => {
      playSuccess();
      setAvatarConfig(nextConfig);
      setIsFirstVisit(false);
      setCustomizeOpen(false);
      ensureRelayStarted();
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextConfig));
      } catch {
        // Ignore storage quota errors in restricted browsing modes
      }
      canvasRef.current?.updateAvatarConfig(nextConfig);
    },
    [ensureRelayStarted],
  );

  const handleCloseAvatarModal = useCallback(() => {
    setCustomizeOpen(false);
    ensureRelayStarted();
  }, [ensureRelayStarted]);

  const handleVirtualMove = useCallback((right: number, forward: number) => {
    canvasRef.current?.setVirtualMove(right, forward);
  }, []);

  const handleSendEmote = useCallback(
    (emoji: EmoteSymbol) => {
      playTap();
      canvasRef.current?.triggerLocalEmote(emoji);
      mp.sendEmote(emoji);
    },
    [mp],
  );

  const handleHostUnlock = useCallback(() => {
    setIsHostUnlocked(true);
    try {
      window.sessionStorage.setItem(HOST_SESSION_KEY, 'true');
    } catch {
      // Ignore sessionStorage restrictions
    }
  }, []);

  const handleChangePhase = useCallback(
    (phase: HostPhase) => {
      mp.broadcastPhase(phase);
      showToast(`Phase set to ${phase.replace(/_/g, ' ')}`);
    },
    [mp, showToast],
  );

  const handleSelectCameraPreset = useCallback((preset: HostCameraPreset) => {
    canvasRef.current?.focusCameraPreset(preset);
  }, []);

  return (
    <main className="app-shell">
      <WorldCanvas
        ref={canvasRef}
        isHostMode={isHostMode}
        initialAvatarConfig={avatarConfig}
        targetStation={targetStation}
        hostPhase={mp.hostPhase}
        remotePlayersRef={mp.remotePlayersRef}
        localPoseRef={localPoseRef}
        presenceVersion={mp.presenceVersion}
        onZoneChange={setCurrentZone}
        onCameraModeChange={setCameraMode}
        onPannedChange={setIsPanned}
        onNearbyStationChange={setNearbyStation}
        onNearbyEasterEggChange={setNearbyEasterEgg}
        onNearbyChairChange={setNearbyChair}
        onSeatedChange={setIsSeated}
        onPlayerStartedMoving={() => setHasMoved(true)}
        onInteractStation={handleInteractStation}
        onInteractEasterEgg={handleInteractEasterEgg}
        onZoneLockedToast={handleZoneLockedToast}
        onLocalPositionChange={mp.sendPosition}
      />

      <HudOverlay
        currentZone={currentZone}
        cameraMode={cameraMode}
        isPanned={isPanned}
        isHostMode={isHostMode}
        avatarConfig={avatarConfig}
        sopProgress={sopProgress}
        targetStation={targetStation}
        hostPhase={mp.hostPhase}
        nearbyStation={nearbyStation}
        nearbyEasterEgg={nearbyEasterEgg}
        nearbyChair={nearbyChair}
        isSeated={isSeated}
        hasMoved={hasMoved}
        onlineCount={mp.onlineCount}
        isMultiplayerLive={mp.isMultiplayerLive}
        sfxMuted={sfxMuted}
        toastMessage={toastMessage}
        localPoseRef={localPoseRef}
        remotePlayersRef={mp.remotePlayersRef}
        onSetCameraMode={handleSetCameraMode}
        onRecenter={handleRecenter}
        onJumpToZone={handleJumpToZone}
        onOpenCustomize={() => setCustomizeOpen(true)}
        onVirtualMove={handleVirtualMove}
        onInteractStation={handleInteractStation}
        onInteractEasterEgg={handleInteractEasterEgg}
        onSitChair={() => canvasRef.current?.sitOnNearbyChair()}
        onStandUp={() => canvasRef.current?.standUpFromChair()}
        onWalkToTarget={handleWalkToTarget}
        onToggleMute={handleToggleMute}
        onOpenReceipt={() => setReceiptOpen(true)}
        onResetSop={handleResetSop}
        onSendEmote={handleSendEmote}
      />

      {isHostMode && (
        <HostPanel
          isUnlocked={isHostUnlocked}
          onUnlock={handleHostUnlock}
          hostPhase={mp.hostPhase}
          onChangePhase={handleChangePhase}
          onlineCount={mp.onlineCount}
          completedCount={mp.completedCount}
          stepCounts={mp.stepCounts}
          finishers={mp.finishers}
          isMultiplayerLive={mp.isMultiplayerLive}
          onSelectPreset={handleSelectCameraPreset}
        />
      )}

      {customizeOpen && (
        <AvatarModal
          initialConfig={avatarConfig}
          isFirstVisit={isFirstVisit}
          onSave={handleSaveAvatar}
          onClose={handleCloseAvatarModal}
        />
      )}

      {activeStationModal && (
        <SopModal
          stationId={activeStationModal}
          progress={sopProgress}
          onCompleteGiant={handleCompleteGiant}
          onCompleteStep1={handleCompleteStep1}
          onCompleteStep2={handleCompleteStep2}
          onCompleteStep3={handleCompleteStep3}
          onCompleteStep4={handleCompleteStep4}
          onCompleteStep5={handleCompleteStep5}
          onCompleteStep6={handleCompleteStep6}
          onClose={() => setActiveStationModal(null)}
        />
      )}

      {receiptOpen && (
        <ReceiptModal
          username={avatarConfig.username}
          completedAt={sopProgress.completedAt}
          relayDurationSec={sopProgress.relayDurationSec}
          finisherRank={mp.localFinisherRank}
          completedCount={mp.completedCount}
          onlineCount={mp.onlineCount}
          onClose={() => setReceiptOpen(false)}
        />
      )}
    </main>
  );
}

export default App;
