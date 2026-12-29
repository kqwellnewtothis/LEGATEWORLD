import {
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { RemotePlayerState } from '../lib/useMultiplayer';
import {
  getStationActionLabel,
  isZoneIdLockedByPhase,
  OFFICE_EASTER_EGGS,
  SOP_STATIONS,
  type SopProgressState,
} from '../state/sopState';
import type {
  AvatarConfig,
  CameraMode,
  ChairDef,
  EasterEggId,
  EmoteSymbol,
  HostPhase,
  LocalPoseSnapshot,
  SopStationId,
  ZoneDef,
  ZoneId,
} from '../world/types';
import {
  getZoneById,
  QUICK_JUMP_EXTERIOR_IDS,
  QUICK_JUMP_INTERIOR_IDS,
} from '../world/zones';
import { OUTFIT_OPTIONS } from './AvatarModal';
import { JobFolderHud } from './JobFolderHud';
import { MiniMap } from './MiniMap';

interface HudOverlayProps {
  currentZone: ZoneDef | null;
  cameraMode: CameraMode;
  isPanned: boolean;
  isHostMode: boolean;
  avatarConfig: AvatarConfig;
  sopProgress: SopProgressState;
  targetStation: SopStationId | null;
  hostPhase: HostPhase;
  nearbyStation: SopStationId | null;
  nearbyEasterEgg: EasterEggId | null;
  nearbyChair: ChairDef | null;
  isSeated: boolean;
  hasMoved: boolean;
  onlineCount: number;
  isMultiplayerLive: boolean;
  sfxMuted: boolean;
  toastMessage: string | null;
  localPoseRef: MutableRefObject<LocalPoseSnapshot>;
  remotePlayersRef: MutableRefObject<Map<string, RemotePlayerState>>;
  onSetCameraMode: (mode: CameraMode) => void;
  onRecenter: () => void;
  onJumpToZone: (zoneId: ZoneId) => void;
  onOpenCustomize: () => void;
  onVirtualMove: (right: number, forward: number) => void;
  onInteractStation: (stationId: SopStationId) => void;
  onInteractEasterEgg: (eggId: EasterEggId) => void;
  onSitChair: () => void;
  onStandUp: () => void;
  onWalkToTarget: () => void;
  onToggleMute: () => void;
  onOpenReceipt: () => void;
  onResetSop: () => void;
  onSendEmote: (emoji: EmoteSymbol) => void;
}

interface DpadDirs {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  center: boolean;
}

const IDLE_DPAD: DpadDirs = { up: false, down: false, left: false, right: false, center: false };

const CAMERA_MODES: Array<{ id: CameraMode; label: string; elementId: string }> = [
  { id: 'isometric', label: 'Isometric', elementId: 'btn-mode-isometric' },
  { id: 'first_person', label: '1st Person', elementId: 'btn-mode-first-person' },
  { id: 'overview', label: 'Overview', elementId: 'btn-mode-overview' },
];

const EMOTES: EmoteSymbol[] = ['👍', '😂', '🔥', '🎉'];

export function HudOverlay({
  currentZone,
  cameraMode,
  isPanned,
  isHostMode,
  avatarConfig,
  sopProgress,
  targetStation,
  hostPhase,
  nearbyStation,
  nearbyEasterEgg,
  nearbyChair,
  isSeated,
  hasMoved,
  onlineCount,
  isMultiplayerLive,
  sfxMuted,
  toastMessage,
  localPoseRef,
  remotePlayersRef,
  onSetCameraMode,
  onRecenter,
  onJumpToZone,
  onOpenCustomize,
  onVirtualMove,
  onInteractStation,
  onInteractEasterEgg,
  onSitChair,
  onStandUp,
  onWalkToTarget,
  onToggleMute,
  onOpenReceipt,
  onResetSop,
  onSendEmote,
}: HudOverlayProps) {
  const [zonesOpen, setZonesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 720 : false,
  );
  const [hintDismissed, setHintDismissed] = useState(false);
  const [dpadDirs, setDpadDirs] = useState<DpadDirs>(IDLE_DPAD);
  const dpadPointerIdRef = useRef<number | null>(null);
  const compassArrowRef = useRef<HTMLSpanElement | null>(null);
  const compassDistRef = useRef<HTMLSpanElement | null>(null);

  const isOverview = cameraMode === 'overview';
  const isFirstPerson = cameraMode === 'first_person';
  const outfitSwatch =
    OUTFIT_OPTIONS.find((o) => o.id === avatarConfig.outfit)?.swatch ?? '#FF5E00';
  const targetMeta = targetStation ? SOP_STATIONS[targetStation] : null;
  const eggMeta = nearbyEasterEgg
    ? OFFICE_EASTER_EGGS.find((e) => e.id === nearbyEasterEgg) ?? null
    : null;
  const showTakeMeThere = !isFirstPerson;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 719px)');
    const sync = () => {
      setIsMobileViewport(mq.matches);
      if (!mq.matches) setMobileMenuOpen(false);
    };
    sync();
    if (mq.addEventListener) {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  // Lightweight DOM-only rAF updater for Objective Compass arrow & distance (0 React re-renders)
  useEffect(() => {
    if (!targetMeta || isHostMode) return;
    let rafId = 0;
    let lastUpdate = 0;
    let lastDistText = '';
    let lastDegText = '';
    const updateCompass = (now: number) => {
      rafId = requestAnimationFrame(updateCompass);
      if (document.hidden || now - lastUpdate < 65) return;
      lastUpdate = now;
      const pose = localPoseRef.current;
      const dx = targetMeta.pos[0] - pose.x;
      const dz = targetMeta.pos[2] - pose.z;
      const dist = Math.hypot(dx, dz);

      const nextDist = dist < 1.8 ? 'Here' : `${Math.round(dist)}m`;
      if (compassDistRef.current && nextDist !== lastDistText) {
        lastDistText = nextDist;
        compassDistRef.current.textContent = nextDist;
      }
      if (compassArrowRef.current) {
        let angleRad = 0;
        if (cameraMode === 'first_person') {
          const fx = -Math.sin(pose.camYaw);
          const fz = -Math.cos(pose.camYaw);
          const rx = Math.cos(pose.camYaw);
          const rz = -Math.sin(pose.camYaw);
          const fwdDot = dx * fx + dz * fz;
          const rightDot = dx * rx + dz * rz;
          angleRad = Math.atan2(rightDot, fwdDot);
        } else {
          // Isometric / Overview SE screen-aligned basis vectors
          const rightDot = (dx - dz) * 0.7071;
          const upDot = (-dx - dz) * 0.7071;
          angleRad = Math.atan2(rightDot, upDot);
        }
        const degStr = `${((angleRad * 180) / Math.PI).toFixed(1)}deg`;
        if (degStr !== lastDegText) {
          lastDegText = degStr;
          compassArrowRef.current.style.transform = `rotate(${degStr})`;
        }
      }
    };
    rafId = requestAnimationFrame(updateCompass);
    return () => cancelAnimationFrame(rafId);
  }, [cameraMode, isHostMode, localPoseRef, targetMeta]);

  useEffect(() => {
    if (!isFirstPerson) {
      dpadPointerIdRef.current = null;
      setDpadDirs(IDLE_DPAD);
      onVirtualMove(0, 0);
    }
  }, [isFirstPerson, onVirtualMove]);

  const handleSelectZone = (id: ZoneId) => {
    onJumpToZone(id);
    setZonesOpen(false);
    setMobileMenuOpen(false);
  };

  const cycleCameraMode = () => {
    const order: CameraMode[] = ['isometric', 'first_person', 'overview'];
    const nextIdx = (order.indexOf(cameraMode) + 1) % order.length;
    onSetCameraMode(order[nextIdx]);
  };

  const mobileCameraLabel =
    cameraMode === 'isometric' ? 'Iso' : cameraMode === 'first_person' ? '1P' : 'Map';

  const applyDpadFromPoint = (el: HTMLDivElement, clientX: number, clientY: number) => {
    const rect = el.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    const mag = Math.hypot(nx, ny);

    if (mag < 0.22) {
      setDpadDirs({ up: false, down: false, left: false, right: false, center: true });
      onVirtualMove(0, 0);
      return;
    }

    // Strict cardinal 4-way output so pressing Left/Right turns cleanly in place without spiraling
    let up = false;
    let down = false;
    let left = false;
    let right = false;
    if (Math.abs(nx) >= Math.abs(ny)) {
      right = nx > 0;
      left = nx < 0;
      setDpadDirs({ up, down, left, right, center: false });
      onVirtualMove(right ? 1 : -1, 0);
    } else {
      down = ny > 0;
      up = ny < 0;
      setDpadDirs({ up, down, left, right, center: false });
      onVirtualMove(0, up ? 1 : -1);
    }
  };

  const onDpadDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (dpadPointerIdRef.current !== null) return;
    dpadPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer events
    }
    applyDpadFromPoint(e.currentTarget, e.clientX, e.clientY);
  };

  const onDpadMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dpadPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    applyDpadFromPoint(e.currentTarget, e.clientX, e.clientY);
  };

  const onDpadRelease = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dpadPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    dpadPointerIdRef.current = null;
    setDpadDirs(IDLE_DPAD);
    onVirtualMove(0, 0);
  };

  return (
    <div className={`hud-root ${isFirstPerson ? 'hud-root-fp' : ''}`} aria-live="polite">
      {/* Top Bar */}
      {isMobileViewport ? (
        <header className="mobile-topbar">
          <div className="mobile-slim-bar">
            <div id="zone-badge" className="mobile-zone-chip">
              <span
                className="mobile-zone-dot"
                style={{ backgroundColor: currentZone?.badgeColor ?? '#FF5E00' }}
              />
              <span className="mobile-zone-text">
                {isOverview
                  ? 'Diorama Overview'
                  : currentZone?.label ?? 'T-Space #09-32'}
              </span>
              {isMultiplayerLive ? (
                <span id="online-status-badge" className="mobile-online-chip">
                  <span className="online-dot" aria-hidden="true" />
                  {onlineCount}
                </span>
              ) : (
                <span
                  id="online-status-badge"
                  className="mobile-online-chip mobile-online-chip-solo"
                >
                  Solo
                </span>
              )}
            </div>

            <div className="mobile-slim-actions">
              {isPanned && !isFirstPerson && (
                <button
                  id="btn-recenter"
                  type="button"
                  className="mobile-cam-btn"
                  aria-label="Recenter camera"
                  onClick={onRecenter}
                >
                  ◎
                </button>
              )}
              <button
                id="btn-mobile-camera"
                type="button"
                className="mobile-cam-btn"
                aria-label={`Switch camera mode (currently ${mobileCameraLabel})`}
                onClick={cycleCameraMode}
              >
                📷 {mobileCameraLabel}
              </button>
              <button
                id="btn-mobile-menu"
                type="button"
                className={`mobile-menu-btn ${mobileMenuOpen ? 'mobile-menu-btn-active' : ''}`}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu-drawer"
                onClick={() => setMobileMenuOpen((v) => !v)}
              >
                {mobileMenuOpen ? '×' : '☰'}
              </button>
            </div>
          </div>

          {!isHostMode && targetMeta && (
            <button
              id="objective-compass"
              type="button"
              className="objective-compass"
              onClick={onWalkToTarget}
              title={`Guide to ${targetMeta.label}`}
            >
              <span
                ref={compassArrowRef}
                className="compass-arrow"
                style={{ backgroundColor: targetMeta.color }}
                aria-hidden="true"
              >
                ▲
              </span>
              <span className="compass-text">
                <strong>{targetMeta.shortTag}</strong> {targetMeta.label}
              </span>
              <span ref={compassDistRef} className="compass-dist">
                --m
              </span>
              {showTakeMeThere && (
                <span className="compass-cta-chip">Take Me There →</span>
              )}
            </button>
          )}
        </header>
      ) : (
        <header className="hud-topbar">
          <div className="hud-left-stack">
            <div id="zone-badge" className="zone-badge">
              <span
                className="zone-accent-bar"
                style={{ backgroundColor: currentZone?.badgeColor ?? '#FF5E00' }}
              />
              <div className="zone-badge-text">
                <div className="zone-badge-meta">
                  <span className="zone-origin">LEGATE #09-32</span>
                  {isMultiplayerLive ? (
                    <span id="online-status-badge" className="online-pill online-pill-live">
                      <span className="online-dot" aria-hidden="true" />
                      {onlineCount} Online
                    </span>
                  ) : (
                    <span id="online-status-badge" className="online-pill online-pill-solo">
                      Solo Preview
                    </span>
                  )}
                  {!isOverview && currentZone?.sopTag && (
                    <span
                      className="zone-sop-tag"
                      style={{ backgroundColor: currentZone.badgeColor }}
                    >
                      {currentZone.sopTag}
                    </span>
                  )}
                  {isHostMode && <span className="host-badge">HOST</span>}
                </div>
                <h1 className="zone-title">
                  {isOverview
                    ? 'Full Diorama Overview'
                    : currentZone?.label ?? 'T-Space @ Tampines'}
                </h1>
                <p className="zone-subtitle">
                  {isOverview
                    ? '#09-32 Office + 4 Exterior SOP Islands'
                    : isFirstPerson
                      ? `1st Person • ${currentZone?.subtitle ?? 'Explore #09-32'}`
                      : currentZone?.subtitle ?? 'Walk around the diorama'}
                </p>
              </div>
            </div>

            {!isHostMode && (
              <JobFolderHud
                progress={sopProgress}
                hostPhase={hostPhase}
                onOpenReceipt={onOpenReceipt}
                onResetSop={onResetSop}
              />
            )}

            {!isHostMode && targetMeta && (
              <button
                id="objective-compass"
                type="button"
                className="objective-compass"
                onClick={onWalkToTarget}
                title={`Guide to ${targetMeta.label}`}
              >
                <span
                  ref={compassArrowRef}
                  className="compass-arrow"
                  style={{ backgroundColor: targetMeta.color }}
                  aria-hidden="true"
                >
                  ▲
                </span>
                <span className="compass-text">
                  <strong>{targetMeta.shortTag}</strong> {targetMeta.label}
                </span>
                <span ref={compassDistRef} className="compass-dist">
                  --m
                </span>
                {showTakeMeThere && (
                  <span className="compass-cta-chip">Take Me There →</span>
                )}
              </button>
            )}
          </div>

          <div className="hud-right-stack">
            <nav className="hud-actions" aria-label="View controls">
              {isPanned && !isFirstPerson && (
                <button
                  id="btn-recenter"
                  type="button"
                  className="hud-btn"
                  onClick={onRecenter}
                >
                  Recenter
                </button>
              )}

              {/* 3-Way Camera Mode Segmented Control */}
              <div className="camera-segmented" role="group" aria-label="Camera mode">
                {CAMERA_MODES.map((m) => (
                  <button
                    key={m.id}
                    id={m.elementId}
                    type="button"
                    aria-pressed={cameraMode === m.id}
                    className={`seg-btn ${cameraMode === m.id ? 'seg-btn-active' : ''}`}
                    onClick={() => onSetCameraMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <button
                id="btn-mute"
                type="button"
                className="hud-btn hud-btn-icon"
                aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
                aria-pressed={sfxMuted}
                onClick={onToggleMute}
              >
                {sfxMuted ? '🔇' : '🔊'}
              </button>

              <button
                id="btn-customize"
                type="button"
                className="hud-btn hud-btn-customize"
                onClick={onOpenCustomize}
              >
                <span
                  className="btn-outfit-dot"
                  style={{ backgroundColor: outfitSwatch }}
                  aria-hidden="true"
                />
                Customize
              </button>

              <button
                id="btn-zones"
                type="button"
                className={`hud-btn ${zonesOpen ? 'hud-btn-active' : ''}`}
                aria-expanded={zonesOpen}
                aria-controls="zones-panel"
                onClick={() => setZonesOpen((v) => !v)}
              >
                Zones
              </button>
            </nav>

            {!zonesOpen && (
              <MiniMap
                localPoseRef={localPoseRef}
                remotePlayersRef={remotePlayersRef}
                targetStation={targetStation}
              />
            )}
          </div>
        </header>
      )}

      {/* Mobile Collapsible Menu Drawer */}
      {isMobileViewport && mobileMenuOpen && (
        <>
          <div
            className="mobile-drawer-backdrop"
            role="presentation"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside id="mobile-menu-drawer" className="mobile-menu-drawer" aria-label="Menu">
            {!isHostMode && (
              <JobFolderHud
                embedded
                progress={sopProgress}
                hostPhase={hostPhase}
                onOpenReceipt={() => {
                  setMobileMenuOpen(false);
                  onOpenReceipt();
                }}
                onResetSop={() => {
                  setMobileMenuOpen(false);
                  onResetSop();
                }}
              />
            )}

            <div className="mobile-drawer-row">
              <button
                id="btn-customize"
                type="button"
                className="hud-btn hud-btn-customize"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCustomize();
                }}
              >
                <span
                  className="btn-outfit-dot"
                  style={{ backgroundColor: outfitSwatch }}
                  aria-hidden="true"
                />
                Customize
              </button>

              <button
                id="btn-mute"
                type="button"
                className="hud-btn hud-btn-icon"
                aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
                aria-pressed={sfxMuted}
                onClick={onToggleMute}
              >
                {sfxMuted ? '🔇' : '🔊'}
              </button>
            </div>

            <div className="camera-segmented mobile-drawer-cam" role="group" aria-label="Camera mode">
              {CAMERA_MODES.map((m) => (
                <button
                  key={m.id}
                  id={m.elementId}
                  type="button"
                  aria-pressed={cameraMode === m.id}
                  className={`seg-btn ${cameraMode === m.id ? 'seg-btn-active' : ''}`}
                  onClick={() => {
                    onSetCameraMode(m.id);
                    setMobileMenuOpen(false);
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mobile-drawer-section">
              <div className="zones-section-label">Mini-Map</div>
              <MiniMap
                embedded
                localPoseRef={localPoseRef}
                remotePlayersRef={remotePlayersRef}
                targetStation={targetStation}
              />
            </div>

            <div className="zones-section">
              <div className="zones-section-label">Exterior Islands (SOP Path)</div>
              <div className="zones-list">
                {QUICK_JUMP_EXTERIOR_IDS.map((id) => {
                  const z = getZoneById(id);
                  if (!z) return null;
                  const locked = !isHostMode && isZoneIdLockedByPhase(hostPhase, id);
                  return (
                    <button
                      key={id}
                      id={`jump-${id}`}
                      type="button"
                      className={`zone-item ${currentZone?.id === id ? 'zone-item-active' : ''} ${
                        locked ? 'zone-item-locked' : ''
                      }`}
                      onClick={() => handleSelectZone(id)}
                    >
                      <span
                        className="zone-item-swatch"
                        style={{ backgroundColor: z.badgeColor }}
                      />
                      <span className="zone-item-name">
                        {locked ? `🔒 ${z.label}` : z.label}
                      </span>
                      {z.sopTag && <span className="zone-item-tag">{z.sopTag}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="zones-section">
              <div className="zones-section-label">Interior — T-Space #09-32</div>
              <div className="zones-list">
                {QUICK_JUMP_INTERIOR_IDS.map((id) => {
                  const z = getZoneById(id);
                  if (!z) return null;
                  return (
                    <button
                      key={id}
                      id={`jump-${id}`}
                      type="button"
                      className={`zone-item ${currentZone?.id === id ? 'zone-item-active' : ''}`}
                      onClick={() => handleSelectZone(id)}
                    >
                      <span
                        className="zone-item-swatch"
                        style={{ backgroundColor: z.badgeColor }}
                      />
                      <span className="zone-item-name">{z.label}</span>
                      {z.sopTag && <span className="zone-item-tag">{z.sopTag}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </>
      )}

      {/* Desktop Quick-Jump Zones Drawer */}
      {!isMobileViewport && zonesOpen && (
        <aside id="zones-panel" className="zones-panel" aria-label="Jump to zone">
          <div className="zones-section">
            <div className="zones-section-label">Exterior Islands (SOP Path)</div>
            <div className="zones-list">
              {QUICK_JUMP_EXTERIOR_IDS.map((id) => {
                const z = getZoneById(id);
                if (!z) return null;
                const locked = !isHostMode && isZoneIdLockedByPhase(hostPhase, id);
                return (
                  <button
                    key={id}
                    id={`jump-${id}`}
                    type="button"
                    className={`zone-item ${currentZone?.id === id ? 'zone-item-active' : ''} ${
                      locked ? 'zone-item-locked' : ''
                    }`}
                    onClick={() => handleSelectZone(id)}
                  >
                    <span
                      className="zone-item-swatch"
                      style={{ backgroundColor: z.badgeColor }}
                    />
                    <span className="zone-item-name">
                      {locked ? `🔒 ${z.label}` : z.label}
                    </span>
                    {z.sopTag && <span className="zone-item-tag">{z.sopTag}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="zones-section">
            <div className="zones-section-label">Interior — T-Space #09-32</div>
            <div className="zones-list">
              {QUICK_JUMP_INTERIOR_IDS.map((id) => {
                const z = getZoneById(id);
                if (!z) return null;
                return (
                  <button
                    key={id}
                    id={`jump-${id}`}
                    type="button"
                    className={`zone-item ${currentZone?.id === id ? 'zone-item-active' : ''}`}
                    onClick={() => handleSelectZone(id)}
                  >
                    <span
                      className="zone-item-swatch"
                      style={{ backgroundColor: z.badgeColor }}
                    />
                    <span className="zone-item-name">{z.label}</span>
                    {z.sopTag && <span className="zone-item-tag">{z.sopTag}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      )}

      {/* Status / Phase Locked Toast */}
      {toastMessage && (
        <div id="phase-toast" className="phase-toast" role="alert">
          {toastMessage}
        </div>
      )}

      {/* Minecraft PE-Style Translucent D-Pad for 1st Person Mode */}
      {isFirstPerson && (
        <div
          id="fp-dpad"
          className="fp-dpad"
          role="application"
          aria-label="Movement D-pad"
          onPointerDown={onDpadDown}
          onPointerMove={onDpadMove}
          onPointerUp={onDpadRelease}
          onPointerCancel={onDpadRelease}
          onLostPointerCapture={onDpadRelease}
        >
          <span className="dpad-spacer" aria-hidden="true" />
          <span
            data-dir="up"
            className={`dpad-key ${dpadDirs.up ? 'dpad-key-active' : ''}`}
            aria-hidden="true"
          >
            ▲
          </span>
          <span className="dpad-spacer" aria-hidden="true" />
          <span
            data-dir="left"
            className={`dpad-key ${dpadDirs.left ? 'dpad-key-active' : ''}`}
            aria-hidden="true"
          >
            ◄
          </span>
          <span
            className={`dpad-key dpad-center ${dpadDirs.center ? 'dpad-key-active' : ''}`}
            aria-hidden="true"
          >
            ◆
          </span>
          <span
            data-dir="right"
            className={`dpad-key ${dpadDirs.right ? 'dpad-key-active' : ''}`}
            aria-hidden="true"
          >
            ►
          </span>
          <span className="dpad-spacer" aria-hidden="true" />
          <span
            data-dir="down"
            className={`dpad-key ${dpadDirs.down ? 'dpad-key-active' : ''}`}
            aria-hidden="true"
          >
            ▼
          </span>
          <span className="dpad-spacer" aria-hidden="true" />
        </div>
      )}

      {/* Bottom Area: Floating Interact CTA, Easter Egg CTA, Chair Sit/Stand CTA, Hint & Emote Bar */}
      <div className="hud-bottom-dock">
        {isSeated ? (
          <button
            id="btn-stand-up"
            type="button"
            className="interact-cta stand-cta"
            onClick={onStandUp}
          >
            <span>Stand Up</span>
            <kbd className="interact-key">E</kbd>
          </button>
        ) : nearbyStation ? (
          <button
            id="btn-interact-station"
            type="button"
            className="interact-cta"
            onClick={() => onInteractStation(nearbyStation)}
          >
            <span className="interact-pulse" aria-hidden="true" />
            <span>{getStationActionLabel(nearbyStation, sopProgress)}</span>
            <kbd className="interact-key">E</kbd>
          </button>
        ) : eggMeta ? (
          <button
            id="btn-interact-easter-egg"
            type="button"
            className="interact-cta easter-cta"
            onClick={() => onInteractEasterEgg(eggMeta.id)}
          >
            <span>{eggMeta.actionLabel}</span>
            <kbd className="interact-key">E</kbd>
          </button>
        ) : (
          nearbyChair && (
            <button
              id="btn-sit-chair"
              type="button"
              className="interact-cta sit-cta"
              onClick={onSitChair}
            >
              <span>🪑 Sit</span>
              <kbd className="interact-key">E</kbd>
            </button>
          )
        )}

        <div className="hud-bottom-row">
          <div className="hud-bottom-spacer" />

          {!hintDismissed && !hasMoved && (
            <div id="controls-hint" className="controls-hint">
              {isFirstPerson ? (
                <span>
                  <strong>Swipe (still)</strong> to look &nbsp;•&nbsp;{' '}
                  <strong>▲▼</strong> walk &nbsp;•&nbsp; <strong>◄►</strong> turn
                </span>
              ) : (
                <span>
                  <strong>Tap / Click</strong> floor or beacon &nbsp;•&nbsp;{' '}
                  <strong>WASD</strong> &nbsp;•&nbsp; <strong>Drag</strong> to pan
                </span>
              )}
              <button
                type="button"
                className="hint-dismiss"
                aria-label="Dismiss controls hint"
                onClick={() => setHintDismissed(true)}
              >
                ×
              </button>
            </div>
          )}

          {/* Compact 4-Button Emote Reaction Bar */}
          <div className="emote-bar" role="group" aria-label="Reactions">
            {EMOTES.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="emote-btn"
                aria-label={`React ${emoji}`}
                onClick={() => onSendEmote(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
