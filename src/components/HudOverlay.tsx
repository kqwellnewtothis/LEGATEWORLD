import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { AvatarConfig, CameraMode, ZoneDef, ZoneId } from '../world/types';
import {
  getZoneById,
  QUICK_JUMP_EXTERIOR_IDS,
  QUICK_JUMP_INTERIOR_IDS,
} from '../world/zones';
import { OUTFIT_OPTIONS } from './AvatarModal';

interface HudOverlayProps {
  currentZone: ZoneDef | null;
  cameraMode: CameraMode;
  isPanned: boolean;
  isHostMode: boolean;
  avatarConfig: AvatarConfig;
  onSetCameraMode: (mode: CameraMode) => void;
  onRecenter: () => void;
  onJumpToZone: (zoneId: ZoneId) => void;
  onOpenCustomize: () => void;
  onVirtualMove: (right: number, forward: number) => void;
}

const CAMERA_MODES: Array<{ id: CameraMode; label: string; elementId: string }> = [
  { id: 'isometric', label: 'Isometric', elementId: 'btn-mode-isometric' },
  { id: 'first_person', label: '1st Person', elementId: 'btn-mode-first-person' },
  { id: 'overview', label: 'Overview', elementId: 'btn-mode-overview' },
];

export function HudOverlay({
  currentZone,
  cameraMode,
  isPanned,
  isHostMode,
  avatarConfig,
  onSetCameraMode,
  onRecenter,
  onJumpToZone,
  onOpenCustomize,
  onVirtualMove,
}: HudOverlayProps) {
  const [zonesOpen, setZonesOpen] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyOriginRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);

  const isOverview = cameraMode === 'overview';
  const isFirstPerson = cameraMode === 'first_person';
  const outfitSwatch =
    OUTFIT_OPTIONS.find((o) => o.id === avatarConfig.outfit)?.swatch ?? '#FF5E00';

  const handleSelectZone = (id: ZoneId) => {
    onJumpToZone(id);
    setZonesOpen(false);
  };

  const MAX_JOY_RADIUS = 32;

  const updateJoystick = (clientX: number, clientY: number) => {
    const origin = joyOriginRef.current;
    if (!origin) return;
    let dx = clientX - origin.x;
    let dy = clientY - origin.y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_JOY_RADIUS) {
      dx = (dx / dist) * MAX_JOY_RADIUS;
      dy = (dy / dist) * MAX_JOY_RADIUS;
    }
    setKnobOffset({ x: dx, y: dy });
    onVirtualMove(dx / MAX_JOY_RADIUS, -dy / MAX_JOY_RADIUS);
  };

  const onJoyDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyOriginRef.current = {
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.5,
      pointerId: e.pointerId,
    };
    updateJoystick(e.clientX, e.clientY);
  };

  const onJoyMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (joyOriginRef.current?.pointerId !== e.pointerId) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const onJoyUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (joyOriginRef.current?.pointerId !== e.pointerId) return;
    e.stopPropagation();
    joyOriginRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onVirtualMove(0, 0);
  };

  return (
    <div className="hud-root" aria-live="polite">
      {/* Top Bar */}
      <header className="hud-topbar">
        <div id="zone-badge" className="zone-badge">
          <span
            className="zone-accent-bar"
            style={{ backgroundColor: currentZone?.badgeColor ?? '#FF5E00' }}
          />
          <div className="zone-badge-text">
            <div className="zone-badge-meta">
              <span className="zone-origin">LEGATE #09-32</span>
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

      {/* Virtual Joystick for 1st Person Mode */}
      {isFirstPerson && (
        <div
          id="fp-joystick"
          className="fp-joystick"
          role="application"
          aria-label="Movement joystick"
          onPointerDown={onJoyDown}
          onPointerMove={onJoyMove}
          onPointerUp={onJoyUp}
          onPointerCancel={onJoyUp}
        >
          <span className="joy-arrow joy-up" aria-hidden="true">▲</span>
          <span className="joy-arrow joy-down" aria-hidden="true">▼</span>
          <span className="joy-arrow joy-left" aria-hidden="true">◄</span>
          <span className="joy-arrow joy-right" aria-hidden="true">►</span>
          <div
            className="fp-joystick-knob"
            style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
          />
        </div>
      )}

      {/* Bottom Controls Hint */}
      {!hintDismissed && (
        <div id="controls-hint" className="controls-hint">
          {isFirstPerson ? (
            <span>
              <strong>Drag</strong> anywhere to look around &nbsp;•&nbsp;{' '}
              <strong>WASD / Arrows</strong> or <strong>Joystick</strong> to walk
            </span>
          ) : (
            <span>
              <strong>Tap / Click</strong> floor to walk &nbsp;•&nbsp;{' '}
              <strong>WASD / Arrows</strong> &nbsp;•&nbsp; <strong>Drag</strong> to pan &nbsp;•&nbsp;{' '}
              <strong>Scroll / Pinch</strong> to zoom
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
    </div>
  );
}
