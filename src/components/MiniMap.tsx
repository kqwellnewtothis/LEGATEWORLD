import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import type { RemotePlayerState } from '../lib/useMultiplayer';
import { SOP_STATIONS } from '../state/sopState';
import type { LocalPoseSnapshot, SopStationId } from '../world/types';

interface MiniMapProps {
  localPoseRef: MutableRefObject<LocalPoseSnapshot>;
  remotePlayersRef: MutableRefObject<Map<string, RemotePlayerState>>;
  targetStation: SopStationId | null;
  embedded?: boolean;
}

const WORLD_MIN_X = -26.2;
const WORLD_MAX_X = 12.6;
const WORLD_MIN_Z = -16.4;
const WORLD_MAX_Z = 10.2;
const CSS_W = 184;
const CSS_H = 124;

function mapX(wx: number): number {
  return ((wx - WORLD_MIN_X) / (WORLD_MAX_X - WORLD_MIN_X)) * CSS_W;
}

function mapY(wz: number): number {
  return ((wz - WORLD_MIN_Z) / (WORLD_MAX_Z - WORLD_MIN_Z)) * CSS_H;
}

function drawRect(
  ctx: CanvasRenderingContext2D,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  fill: string,
  stroke?: string,
) {
  const x = mapX(minX);
  const y = mapY(minZ);
  const w = mapX(maxX) - x;
  const h = mapY(maxZ) - y;
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  }
}

export function MiniMap({
  localPoseRef,
  remotePlayersRef,
  targetStation,
  embedded = false,
}: MiniMapProps) {
  const [expanded, setExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 720 : true,
  );
  const isExpanded = embedded || expanded;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isExpanded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(CSS_W * dpr);
    canvas.height = Math.round(CSS_H * dpr);

    let rafId = 0;
    let lastDraw = 0;
    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (document.hidden || now - lastDraw < 80) return;
      lastDraw = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, CSS_W, CSS_H);

      // Soft blueprint backdrop
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(0, 0, CSS_W, CSS_H);

      // Skybridges
      drawRect(ctx, -6.5, -1.64, -4.2, -2.2, '#64748B');
      drawRect(ctx, -9.5, -6.5, -5.0, -1.5, '#64748B');
      drawRect(ctx, -9.0, -7.0, -1.5, 2.0, '#64748B');
      drawRect(ctx, -11.5, -9.5, -4.2, -2.2, '#64748B');
      drawRect(ctx, -9.5, -7.5, -8.5, -5.0, '#64748B');
      drawRect(ctx, -19.0, -17.0, -5.5, -3.5, '#64748B');

      // 4 Exterior Islands
      drawRect(ctx, -12.5, -4.5, 2.0, 9.0, 'rgba(46, 125, 50, 0.85)', '#86EFAC'); // Giant
      drawRect(ctx, -17.0, -11.5, -6.0, -1.0, 'rgba(251, 140, 0, 0.78)', '#FED7AA'); // Sales
      drawRect(ctx, -14.0, -7.0, -14.5, -8.5, 'rgba(217, 119, 6, 0.8)', '#FDE68A'); // Warehouse
      drawRect(ctx, -25.0, -19.0, -7.5, -2.0, 'rgba(37, 211, 102, 0.72)', '#BBF7D0'); // Jobsite

      // #09-32 Main Office footprint + interior rooms
      drawRect(ctx, 0, 11.5, -15.0, 0.0, 'rgba(226, 232, 240, 0.92)', '#94A3B8');
      drawRect(ctx, 6.32, 11.5, -3.85, 0.0, 'rgba(14, 138, 114, 0.35)', '#475569'); // Accounts & HR
      drawRect(ctx, 7.92, 11.5, -7.55, -3.85, 'rgba(230, 126, 34, 0.28)', '#475569'); // Lady Boss
      drawRect(ctx, 7.37, 11.5, -10.75, -7.55, 'rgba(139, 90, 50, 0.28)', '#475569'); // Boss
      drawRect(ctx, 3.7, 11.5, -15.0, -10.75, 'rgba(251, 140, 0, 0.32)', '#475569'); // Operations mezz
      drawRect(ctx, 0, 3.7, -15.0, -10.5, 'rgba(148, 163, 184, 0.5)', '#475569'); // Pantry & Toilet
      // Protruding grass wall accent
      drawRect(ctx, 0, 0.75, -7.2, 0.0, '#2E7D32');

      // Micro labels
      ctx.font = '700 7px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText('GIANT', mapX(-8.5), mapY(4.2));
      ctx.fillText('SALES', mapX(-14.25), mapY(-3.2));
      ctx.fillText('WHSE', mapX(-10.5), mapY(-11.2));
      ctx.fillText('HDB', mapX(-22.0), mapY(-4.4));
      ctx.fillStyle = '#0F172A';
      ctx.fillText('#09-32', mapX(3.5), mapY(-6.2));

      // Pulsing active target SOP station dot
      if (targetStation) {
        const meta = SOP_STATIONS[targetStation];
        const tx = mapX(meta.pos[0]);
        const ty = mapY(meta.pos[2]);
        const pulse = (now * 0.0022) % 1;
        ctx.strokeStyle = meta.color;
        ctx.globalAlpha = 1 - pulse;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(tx, ty, 3 + pulse * 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = meta.color;
        ctx.beginPath();
        ctx.arc(tx, ty, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Online colleagues' dots
      for (const remote of remotePlayersRef.current.values()) {
        const rx = mapX(remote.x);
        const ry = mapY(remote.z);
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(rx, ry, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Local player orange dot + directional heading cone
      const pose = localPoseRef.current;
      const px = mapX(pose.x);
      const py = mapY(pose.z);
      const fx = Math.sin(pose.rotY);
      const fz = Math.cos(pose.rotY);
      const dirAngle = Math.atan2(fz, fx);

      ctx.fillStyle = 'rgba(255, 94, 0, 0.35)';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, 10, dirAngle - 0.55, dirAngle + 0.55);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FF5E00';
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isExpanded, localPoseRef, remotePlayersRef, targetStation]);

  if (embedded) {
    return (
      <div id="minimap-embedded" className="minimap-embedded" aria-label="Mini-map">
        <canvas
          ref={canvasRef}
          className="minimap-canvas minimap-canvas-embedded"
          style={{ width: CSS_W, height: CSS_H }}
        />
      </div>
    );
  }

  return (
    <div id="minimap-widget" className="minimap-widget" aria-label="Mini-map">
      <button
        id="btn-minimap-toggle"
        type="button"
        className="minimap-toggle"
        aria-expanded={isExpanded}
        onClick={() => setExpanded((v) => !v)}
      >
        <span>🗺️ Map</span>
        <span aria-hidden="true">{isExpanded ? '▾' : '▸'}</span>
      </button>
      {isExpanded && (
        <div className="minimap-body">
          <canvas
            ref={canvasRef}
            className="minimap-canvas"
            style={{ width: CSS_W, height: CSS_H }}
          />
        </div>
      )}
    </div>
  );
}
