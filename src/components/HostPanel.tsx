import { useState, type FormEvent } from 'react';
import type { FinisherEntry } from '../lib/useMultiplayer';
import { formatRelayTime } from '../state/sopState';
import type { HostCameraPreset, HostPhase } from '../world/types';

interface HostPanelProps {
  isUnlocked: boolean;
  onUnlock: () => void;
  hostPhase: HostPhase;
  onChangePhase: (phase: HostPhase) => void;
  onlineCount: number;
  completedCount: number;
  stepCounts: number[];
  finishers: FinisherEntry[];
  isMultiplayerLive: boolean;
  onSelectPreset: (preset: HostCameraPreset) => void;
}

const RANK_MEDALS = ['🥇', '🥈', '🥉', '4', '5'];

const PHASES: Array<{ id: HostPhase; label: string; desc: string }> = [
  { id: 'FREE_ROAM', label: 'FREE ROAM', desc: 'All zones unlocked' },
  { id: 'LOBBY_ONLY', label: 'LOBBY ONLY', desc: 'Locks exterior bridges' },
  { id: 'ACT1_GIANT', label: 'ACT 1: GIANT', desc: 'Giant unlocked only' },
  { id: 'ACT2_FULL_SOP', label: 'ACT 2: FULL SOP', desc: 'All 6 stations live' },
];

const CAMERA_PRESETS: Array<{ id: HostCameraPreset; label: string }> = [
  { id: 'overview', label: 'Full Overview' },
  { id: 'office', label: 'Focus #09-32' },
  { id: 'giant', label: 'Focus Giant' },
  { id: 'operations', label: 'Focus Ops Mezzanine' },
];

const EXPECTED_PIN = (import.meta.env.VITE_HOST_PIN as string | undefined)?.trim() || '1234';

export function HostPanel({
  isUnlocked,
  onUnlock,
  hostPhase,
  onChangePhase,
  onlineCount,
  completedCount,
  stepCounts,
  finishers,
  isMultiplayerLive,
  onSelectPreset,
}: HostPanelProps) {
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  if (!isUnlocked) {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      if (pin.trim() === EXPECTED_PIN) {
        setPinError(false);
        onUnlock();
      } else {
        setPinError(true);
      }
    };

    return (
      <aside id="host-pin-panel" className="host-panel host-pin-card" aria-label="Presenter unlock">
        <div className="host-panel-head">
          <span className="host-badge">PRESENTER MODE</span>
          <span className="host-sub-status">
            {isMultiplayerLive ? 'Realtime Live' : 'Solo Preview'}
          </span>
        </div>
        <form onSubmit={handleSubmit} className="host-pin-form">
          <input
            id="input-host-pin"
            type="password"
            inputMode="numeric"
            className="form-input host-pin-input"
            placeholder="Enter Presenter PIN"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setPinError(false);
            }}
            maxLength={12}
          />
          <button id="btn-host-unlock" type="submit" className="btn-host-unlock">
            Unlock
          </button>
        </form>
        {pinError && (
          <div className="host-pin-error" role="alert">
            Incorrect PIN.
          </div>
        )}
      </aside>
    );
  }

  const topFive = finishers.slice(0, 5);

  return (
    <aside id="host-control-bar" className="host-panel host-bar" aria-label="Presenter controls">
      <div className="host-bar-header">
        <div className="host-panel-head">
          <span className="host-badge">HOST CONTROLS</span>
          <span className="host-live-stat">
            <strong>{onlineCount}</strong> Online • <strong>{completedCount}</strong> Receipts
          </span>
          {!isMultiplayerLive && <span className="solo-chip-inline">Solo Preview</span>}
        </div>
        <button
          type="button"
          className="host-collapse-btn"
          onClick={() => setCollapsed((v) => !v)}
        >
          {collapsed ? 'Expand ▴' : 'Hide ▾'}
        </button>
      </div>

      {!collapsed && (
        <div className="host-bar-body">
          <div className="host-group">
            <span className="host-group-label">Phase Gate Broadcast</span>
            <div className="host-btn-row">
              {PHASES.map((p) => (
                <button
                  key={p.id}
                  id={`host-phase-${p.id}`}
                  type="button"
                  title={p.desc}
                  className={`host-ctrl-btn ${hostPhase === p.id ? 'host-ctrl-btn-active' : ''}`}
                  onClick={() => onChangePhase(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="host-group">
            <span className="host-group-label">Quick Camera Presets</span>
            <div className="host-btn-row">
              {CAMERA_PRESETS.map((c) => (
                <button
                  key={c.id}
                  id={`host-cam-${c.id}`}
                  type="button"
                  className="host-ctrl-btn"
                  onClick={() => onSelectPreset(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="host-group">
            <span className="host-group-label">Step Distribution</span>
            <div className="host-step-pills">
              {stepCounts.map((count, stepIdx) => (
                <span key={stepIdx} className="host-step-pill">
                  S{stepIdx}: <strong>{count}</strong>
                </span>
              ))}
            </div>
          </div>

          <div id="host-leaderboard" className="host-group">
            <span className="host-group-label">🏆 Top 5 Fastest Finishers</span>
            {topFive.length === 0 ? (
              <div className="host-lb-empty">Waiting for first finisher...</div>
            ) : (
              <ol className="host-lb-list">
                {topFive.map((f, idx) => (
                  <li key={f.id} className="host-lb-row">
                    <span className="host-lb-rank">#{idx + 1} {idx < 3 ? RANK_MEDALS[idx] : ''}</span>
                    <span className="host-lb-name">{f.username}</span>
                    <strong className="host-lb-time">{formatRelayTime(f.durationSec)}</strong>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
