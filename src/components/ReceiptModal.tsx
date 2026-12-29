import { useEffect, useMemo, useRef } from 'react';
import { formatRelayTime, RECEIPT_CHECKPOINTS } from '../state/sopState';

interface ReceiptModalProps {
  username: string;
  completedAt: string | null;
  relayDurationSec: number | null;
  finisherRank: number | null;
  completedCount: number;
  onlineCount: number;
  onClose: () => void;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  color: string;
}

function formatReceiptDate(iso: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleString('en-SG', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatTimeLine(relayDurationSec: number | null, finisherRank: number | null): string {
  const timeStr = formatRelayTime(relayDurationSec);
  return finisherRank ? `${timeStr} • FINISHER #${finisherRank}` : timeStr;
}

function downloadReceiptPng(
  username: string,
  timestamp: string,
  timeLine: string,
  completedCount: number,
  onlineCount: number,
): void {
  const w = 640;
  const h = 1014;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FAF9F5';
  ctx.fillRect(0, 0, w, h);

  // Serrated edge accent lines
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(36, 178);
  ctx.lineTo(w - 36, 178);
  ctx.moveTo(36, 326);
  ctx.lineTo(w - 36, 326);
  ctx.moveTo(36, 770);
  ctx.lineTo(w - 36, 770);
  ctx.stroke();
  ctx.setLineDash([]);

  // Header
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px "Courier New", Courier, monospace';
  ctx.fillText('LEGATE ENTERPRISE PTE LTD', w / 2, 72);
  ctx.font = '18px "Courier New", Courier, monospace';
  ctx.fillStyle = '#334155';
  ctx.fillText('1 Tampines North Dr 1, #09-32 T-Space', w / 2, 108);
  ctx.fillStyle = '#FF5E00';
  ctx.font = 'bold 20px "Courier New", Courier, monospace';
  ctx.fillText('*** GIANT SOP EDITION ***', w / 2, 146);

  // Meta
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '18px "Courier New", Courier, monospace';
  ctx.fillText(`PLAYER : ${username}`, 44, 214);
  ctx.fillText(`DATE   : ${timestamp}`, 44, 244);
  ctx.fillText('JOB REF: #LG-2026-0932', 44, 274);
  ctx.fillStyle = '#0E8A72';
  ctx.font = 'bold 18px "Courier New", Courier, monospace';
  ctx.fillText(`TIME   : ${timeLine}`, 44, 304);

  // Checkpoints
  let y = 372;
  for (const cp of RECEIPT_CHECKPOINTS) {
    ctx.fillStyle = '#0E8A72';
    ctx.font = 'bold 20px "Courier New", Courier, monospace';
    ctx.fillText(`[✓] ${cp.step}. ${cp.label}`, 44, y);
    ctx.fillStyle = '#475569';
    ctx.font = '15px "Courier New", Courier, monospace';
    ctx.fillText(`    ↳ ${cp.analogy}`, 44, y + 24);
    y += 64;
  }

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px "Courier New", Courier, monospace';
  ctx.fillText('CASH FLOW IS A RELAY RACE.', w / 2, 818);
  ctx.fillText('Clean handoffs = Cash in the bank.', w / 2, 848);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 17px "Courier New", Courier, monospace';
  ctx.fillText(`Colleagues Completed: ${completedCount} / ${onlineCount} Online`, w / 2, 894);

  // Faux barcode
  let bx = 170;
  ctx.fillStyle = '#0F172A';
  const pattern = [4, 2, 6, 3, 2, 5, 4, 2, 3, 6, 2, 4, 5, 2, 3, 4, 6, 2, 3, 2, 5, 3, 4, 2, 6];
  for (let i = 0; i < pattern.length; i++) {
    const bw = pattern[i] * 1.4;
    if (i % 2 === 0) ctx.fillRect(bx, 920, bw, 46);
    bx += bw + 4;
  }
  ctx.font = '13px "Courier New", Courier, monospace';
  ctx.fillText('LG-2026-0932-SOP-OK', w / 2, 988);

  const link = document.createElement('a');
  const safeName = username.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18) || 'guest';
  link.download = `legate-sop-receipt-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function ReceiptModal({
  username,
  completedAt,
  relayDurationSec,
  finisherRank,
  completedCount,
  onlineCount,
  onClose,
}: ReceiptModalProps) {
  const timestamp = useMemo(() => formatReceiptDate(completedAt), [completedAt]);
  const timeLine = useMemo(
    () => formatTimeLine(relayDurationSec, finisherRank),
    [finisherRank, relayDurationSec],
  );
  const confettiRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#FF5E00', '#FDD835', '#0E8A72', '#25D366', '#38BDF8', '#E53935'];
    const pieces: ConfettiPiece[] = Array.from({ length: 75 }, (_, i) => {
      const fromLeft = i % 2 === 0;
      return {
        x: fromLeft ? w * 0.18 + Math.random() * 80 : w * 0.82 - Math.random() * 80,
        y: h * 0.25 + (Math.random() - 0.5) * 90,
        vx: (fromLeft ? 1 : -1) * (120 + Math.random() * 240) + (Math.random() - 0.5) * 80,
        vy: -260 - Math.random() * 280,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        color: colors[i % colors.length],
      };
    });

    const start = performance.now();
    let last = start;
    let rafId = 0;
    const durationMs = 3400;

    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= durationMs) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      const alpha = elapsed > durationMs - 800 ? Math.max(0, (durationMs - elapsed) / 800) : 1;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = alpha;
      for (const p of pieces) {
        p.vy += 520 * dt;
        p.vx *= 1 - 0.6 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className="modal-backdrop receipt-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <canvas ref={confettiRef} className="confetti-canvas" aria-hidden="true" />
      <div className="receipt-wrapper" role="dialog" aria-modal="true" aria-label="Legate Digital Receipt">
        <div id="receipt-card" className="receipt-paper">
          <div className="receipt-serrated receipt-serrated-top" aria-hidden="true" />

          <div className="receipt-content">
            <header className="receipt-header">
              <div className="receipt-brand">LEGATE ENTERPRISE PTE LTD</div>
              <div className="receipt-addr">1 Tampines North Dr 1, #09-32 T-Space</div>
              <div className="receipt-edition">*** GIANT SOP EDITION ***</div>
            </header>

            <div className="receipt-rule" />

            <div className="receipt-meta">
              <div><span>PLAYER :</span> <strong>{username || 'Guest'}</strong></div>
              <div><span>DATE   :</span> <span>{timestamp}</span></div>
              <div><span>JOB REF:</span> <strong>#LG-2026-0932</strong></div>
              <div className="receipt-time-row"><span>TIME   :</span> <strong>{timeLine}</strong></div>
            </div>

            <div className="receipt-rule" />

            <ul className="receipt-items">
              {RECEIPT_CHECKPOINTS.map((cp) => (
                <li key={cp.step} className="receipt-item">
                  <div className="receipt-item-top">
                    <span className="receipt-check">[✓]</span>
                    <strong>{cp.step}. {cp.label}</strong>
                  </div>
                  <div className="receipt-analogy">↳ {cp.analogy}</div>
                </li>
              ))}
            </ul>

            <div className="receipt-rule" />

            <footer className="receipt-footer">
              <p className="receipt-takeaway">
                <strong>CASH FLOW IS A RELAY RACE.</strong>
                <br />
                Clean handoffs = Cash in the bank.
              </p>
              <div className="receipt-live-counter">
                Colleagues Completed: <strong>{completedCount} / {onlineCount} Online</strong>
              </div>
              <div className="receipt-barcode" aria-hidden="true" />
              <div className="receipt-code">LG-2026-0932-SOP-OK</div>
            </footer>
          </div>

          <div className="receipt-serrated receipt-serrated-bottom" aria-hidden="true" />
        </div>

        <div className="receipt-actions">
          <button
            id="btn-download-receipt"
            type="button"
            className="btn-primary-save"
            onClick={() =>
              downloadReceiptPng(
                username || 'Guest',
                timestamp,
                timeLine,
                completedCount,
                onlineCount,
              )
            }
          >
            Download / Save Receipt Image
          </button>
          <button
            id="btn-receipt-close"
            type="button"
            className="btn-secondary receipt-back-btn"
            onClick={onClose}
          >
            Back to Office
          </button>
        </div>
      </div>
    </div>
  );
}
