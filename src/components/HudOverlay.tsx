import { useState } from 'react';
import type { ZoneDef, ZoneId } from '../world/types';
import {
  getZoneById,
  QUICK_JUMP_EXTERIOR_IDS,
  QUICK_JUMP_INTERIOR_IDS,
} from '../world/zones';

interface HudOverlayProps {
  currentZone: ZoneDef | null;
  isOverview: boolean;
  isPanned: boolean;
  isHostMode: boolean;
  onToggleOverview: () => void;
  onRecenter: () => void;
  onJumpToZone: (zoneId: ZoneId) => void;
}

export function HudOverlay({
  currentZone,
  isOverview,
  isPanned,
  isHostMode,
  onToggleOverview,
  onRecenter,
  onJumpToZone,
}: HudOverlayProps) {
  const [zonesOpen, setZonesOpen] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);

  const handleSelectZone = (id: ZoneId) => {
    onJumpToZone(id);
    setZonesOpen(false);
  };

  return (
    <div className="hud-root" aria-live="polite">
      {/* Top Bar */}
      <header className="hud-topbar">
        <div id="zone-badge" className="zone-badge">
          <span
            className="zone-accent-bar"
            style={{ backgroundColor: currentZone?.badgeColor ?? '#FB8C00' }}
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
                : currentZone?.subtitle ?? 'Walk around the diorama'}
            </p>
          </div>
        </div>

        <nav className="hud-actions" aria-label="View controls">
          {isPanned && (
            <button
              id="btn-recenter"
              type="button"
              className="hud-btn"
              onClick={onRecenter}
            >
              Recenter
            </button>
          )}
          <button
            id="btn-overview"
            type="button"
            className={`hud-btn ${isOverview ? 'hud-btn-active' : ''}`}
            onClick={onToggleOverview}
          >
            {isOverview ? 'Follow Player' : 'Overview'}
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

      {/* Bottom Controls Hint */}
      {!hintDismissed && (
        <div id="controls-hint" className="controls-hint">
          <span>
            <strong>Tap / Click</strong> floor to walk &nbsp;•&nbsp; <strong>WASD / Arrows</strong> &nbsp;•&nbsp;{' '}
            <strong>Drag</strong> to pan &nbsp;•&nbsp; <strong>Scroll / Pinch</strong> to zoom
          </span>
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
