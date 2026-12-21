import { useEffect, useMemo } from 'react';
import { RECEIPT_CHECKPOINTS } from '../state/sopState';

interface ReceiptModalProps {
  username: string;
  completedAt: string | null;
  completedCount: number;
  onlineCount: number;
  onClose: () => void;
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

function downloadReceiptPng(
  username: string,
  timestamp: string,
  completedCount: number,
  onlineCount: number,
): void {
  const w = 640;
  const h = 980;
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
  ctx.moveTo(36, 294);
  ctx.lineTo(w - 36, 294);
  ctx.moveTo(36, 738);
  ctx.lineTo(w - 36, 738);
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

  // Checkpoints
  let y = 340;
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
  ctx.fillText('CASH FLOW IS A RELAY RACE.', w / 2, 786);
  ctx.fillText('Clean handoffs = Cash in the bank.', w / 2, 816);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 17px "Courier New", Courier, monospace';
  ctx.fillText(`Colleagues Completed: ${completedCount} / ${onlineCount} Online`, w / 2, 862);

  // Faux barcode
  let bx = 170;
  ctx.fillStyle = '#0F172A';
  const pattern = [4, 2, 6, 3, 2, 5, 4, 2, 3, 6, 2, 4, 5, 2, 3, 4, 6, 2, 3, 2, 5, 3, 4, 2, 6];
  for (let i = 0; i < pattern.length; i++) {
    const bw = pattern[i] * 1.4;
    if (i % 2 === 0) ctx.fillRect(bx, 888, bw, 46);
    bx += bw + 4;
  }
  ctx.font = '13px "Courier New", Courier, monospace';
  ctx.fillText('LG-2026-0932-SOP-OK', w / 2, 954);

  const link = document.createElement('a');
  const safeName = username.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18) || 'guest';
  link.download = `legate-sop-receipt-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function ReceiptModal({
  username,
  completedAt,
  completedCount,
  onlineCount,
  onClose,
}: ReceiptModalProps) {
  const timestamp = useMemo(() => formatReceiptDate(completedAt), [completedAt]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop receipt-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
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
            onClick={() => downloadReceiptPng(username || 'Guest', timestamp, completedCount, onlineCount)}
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
