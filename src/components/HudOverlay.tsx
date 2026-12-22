import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  getStationActionLabel,
  isZoneIdLockedByPhase,
  type SopProgressState,
} from '../state/sopState';
import type {
  AvatarConfig,
  CameraMode,
  EmoteSymbol,
  HostPhase,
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

interface HudOverlayProps {
  currentZone: ZoneDef | null;
  cameraMode: CameraMode;
  isPanned: boolean;
  isHostMode: boolean;
  avatarConfig: AvatarConfig;
  sopProgress: SopProgressState;
  hostPhase: HostPhase;
  nearbyStation: SopStationId | null;
  onlineCount: number;
  isMultiplayerLive: boolean;
  toastMessage: string | null;
  onSetCameraMode: (mode: CameraMode) => void;
  onRecenter: () => void;
  onJumpToZone: (zoneId: ZoneId) => void;
  onOpenCustomize: () => void;
  onVirtualMove: (right: number, forward: number) => void;
  onInteractStation: (stationId: SopStationId) => void;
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
  hostPhase,
  nearbyStation,
  onlineCount,
  isMultiplayerLive,
  toastMessage,
  onSetCameraMode,
  onRecenter,
  onJumpToZone,
  onOpenCustomize,
  onVirtualMove,
  onInteractStation,
  onOpenReceipt,
  onResetSop,
  onSendEmote,
}: HudOverlayProps) {
  const [zonesOpen, setZonesOpen] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [dpadDirs, setDpadDirs] = useState<DpadDirs>(IDLE_DPAD);
  const dpadPointerIdRef = useRef<number | null>(null);

  const isOverview = cameraMode === 'overview';
  const isFirstPerson = cameraMode === 'first_person';
  const outfitSwatch =
    OUTFIT_OPTIONS.find((o) => o.id === avatarConfig.outfit)?.swatch ?? '#FF5E00';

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
  };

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

    let up = ny < -0.33;
    let down = ny > 0.33;
    let left = nx < -0.33;
    let right = nx > 0.33;

    // Narrow ring inside center cell: pick dominant cardinal axis so thumb slides smoothly
    if (!up && !down && !left && !right) {
      if (Math.abs(nx) >= Math.abs(ny)) {
        right = nx > 0;
        left = nx < 0;
      } else {
        down = ny > 0;
        up = ny < 0;
      }
    }

    setDpadDirs({ up, down, left, right, center: false });
    const rawR = (right ? 1 : 0) - (left ? 1 : 0);
    const rawF = (up ? 1 : 0) - (down ? 1 : 0);
    const len = Math.hypot(rawR, rawF);
    if (len > 0) {
      onVirtualMove(rawR / len, rawF / len);
    } else {
      onVirtualMove(0, 0);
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
        </div>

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
      </header>

      {/* Quick-Jump Zones Drawer */}
      {zonesOpen && (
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

      {/* Bottom Area: Floating Interact CTA, Hint & Emote Reaction Bar */}
      <div className="hud-bottom-dock">
        {nearbyStation && (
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
        )}

        <div className="hud-bottom-row">
          <div className="hud-bottom-spacer" />

          {!hintDismissed && (
            <div id="controls-hint" className="controls-hint">
              {isFirstPerson ? (
                <span>
                  <strong>Drag</strong> to look &nbsp;•&nbsp;{' '}
                  <strong>WASD / D-Pad</strong> to walk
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
