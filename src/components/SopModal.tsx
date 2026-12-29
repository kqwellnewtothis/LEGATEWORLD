import { useEffect, useState } from 'react';
import { playBeep, playBlocked, playTap, playWhatsApp } from '../lib/sfx';
import type { SopProgressState } from '../state/sopState';
import type { DocKey, SopStationId } from '../world/types';

interface SopModalProps {
  stationId: SopStationId;
  progress: SopProgressState;
  onCompleteGiant: () => void;
  onCompleteStep1: () => void;
  onCompleteStep2: () => void;
  onCompleteStep3: () => void;
  onCompleteStep4: () => void;
  onCompleteStep5: () => void;
  onCompleteStep6: () => void;
  onClose: () => void;
}

const GIANT_CARDS = [
  {
    num: 1,
    emoji: '🍜',
    title: 'Pick Instant Noodles',
    subtitle: 'Grab a pack off the shelf',
    detail: 'Just like Sales creating the SO + Drawings.',
    accent: '#FB8C00',
  },
  {
    num: 2,
    emoji: '🛒',
    title: 'Queue at Checkout',
    subtitle: 'Line it up on the belt',
    detail: 'Just like Ops printing SOs 2–3 days out.',
    accent: '#F59E0B',
  },
  {
    num: 3,
    emoji: '💳',
    title: 'Cashier Scans & Pays (BEEP! PAID)',
    subtitle: "Can't walk out without paying",
    detail: 'Just like Accounts verifying Deposit & submitting to Synergix.',
    accent: '#0E8A72',
  },
  {
    num: 4,
    emoji: '🧾',
    title: 'Bagged + Official Giant Receipt',
    subtitle: 'Handover confirmed & receipt printed',
    detail: 'Just like WhatsApp e-DO + Final Accounts Invoice!',
    accent: '#2E7D32',
  },
];

const PACKET_DOCS: Array<{ key: DocKey; label: string; hint: string }> = [
  { key: 'SO', label: 'Sales Order (SO)', hint: 'Signed customer order from Step 1' },
  { key: 'SIGNED_EDO', label: 'Signed e-DO', hint: 'WhatsApp acknowledgement from Step 5' },
  { key: 'DRAWINGS', label: 'Drawings', hint: 'Approved site measurements from Step 1' },
];

export function SopModal({
  stationId,
  progress,
  onCompleteGiant,
  onCompleteStep1,
  onCompleteStep2,
  onCompleteStep3,
  onCompleteStep4,
  onCompleteStep5,
  onCompleteStep6,
  onClose,
}: SopModalProps) {
  // Act 1 Giant card stepper & interactive barcode scanner
  const [giantCardIdx, setGiantCardIdx] = useState(0);
  const [scanCount, setScanCount] = useState(0);

  // Step 4 Fabrication progress bar (2 seconds)
  const [fabState, setFabState] = useState<'idle' | 'running' | 'done'>(
    progress.step >= 4 ? 'done' : 'idle',
  );
  const [fabPct, setFabPct] = useState(progress.step >= 4 ? 100 : 0);

  // Step 5 WhatsApp 3-Attempt e-DO chase
  const [chaseAttempts, setChaseAttempts] = useState(progress.step >= 5 ? 3 : 0);
  const [showEscalation, setShowEscalation] = useState(false);

  // Step 6 Incomplete Packet bundler
  const [selectedDocs, setSelectedDocs] = useState<Record<string, boolean>>({});
  const [packetError, setPacketError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Play blocked warning SFX if player opens Warehouse before Synergix OK
  useEffect(() => {
    if (stationId === 'warehouse' && !progress.docs.SYNERGIX_OK) {
      playBlocked();
    }
  }, [progress.docs.SYNERGIX_OK, stationId]);

  useEffect(() => {
    if (fabState !== 'running') return;
    const start = performance.now();
    const duration = 2000;
    let raf = 0;
    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setFabPct(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setFabState('done');
        onCompleteStep4();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fabState, onCompleteStep4]);

  const renderBackdrop = (content: React.ReactNode, extraClass = '') => (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="sop-modal"
        className={`sop-modal ${extraClass}`}
        role="dialog"
        aria-modal="true"
      >
        <button
          type="button"
          className="hint-dismiss sop-close-btn"
          aria-label="Close station dialog"
          onClick={onClose}
        >
          ×
        </button>
        {content}
      </div>
    </div>
  );

  // ------------------------------------------------------------------
  // ACT 1 — GIANT HYPERMARKET WARM-UP (INSTANT NOODLES)
  // ------------------------------------------------------------------
  if (stationId === 'giant') {
    const card = GIANT_CARDS[giantCardIdx];
    const isLast = giantCardIdx === GIANT_CARDS.length - 1;
    const isPayCard = giantCardIdx === 2;
    return renderBackdrop(
      <div className="sop-stack">
        <div className="sop-eyebrow-row">
          <span className="sop-pill" style={{ backgroundColor: '#2E7D32' }}>
            ACT 1 • WARM-UP
          </span>
          <span className="sop-step-counter">
            Card {giantCardIdx + 1} of {GIANT_CARDS.length}
          </span>
        </div>
        <h2 className="sop-title">Buying Instant Noodles at Giant</h2>
        <p className="sop-lead">
          Same everyday mental model as Legate&apos;s Order-to-Cash relay race.
        </p>

        <div className="giant-card" style={{ borderColor: card.accent }}>
          <div className="giant-card-badge" style={{ backgroundColor: card.accent }}>
            {card.emoji}
          </div>
          <div className="giant-card-step">Step {card.num}</div>
          <h3 className="giant-card-title">{card.title}</h3>
          <p className="giant-card-sub">{card.subtitle}</p>
          <p className="giant-card-detail">{card.detail}</p>
        </div>

        {/* Interactive Supermarket Barcode Scanner */}
        <div className="scanner-box">
          <button
            id="btn-scan-noodles"
            type="button"
            className={`scanner-btn ${isPayCard ? 'scanner-btn-highlight' : ''}`}
            onClick={() => {
              playBeep();
              setScanCount((c) => c + 1);
            }}
          >
            <span>📡 Scan Instant Noodles (BEEP!)</span>
            {scanCount > 0 && <span className="scanner-count">×{scanCount}</span>}
          </button>
          {scanCount > 0 && (
            <div id="scanner-readout" className="scanner-readout" role="status">
              BEEP! INSTANT NOODLES (5-PACK) — $2.95 • PAID ✓
            </div>
          )}
        </div>

        <div className="giant-dots" aria-hidden="true">
          {GIANT_CARDS.map((c, idx) => (
            <span
              key={c.num}
              className={`giant-dot ${idx === giantCardIdx ? 'giant-dot-active' : ''}`}
              style={idx === giantCardIdx ? { backgroundColor: card.accent } : undefined}
            />
          ))}
        </div>

        <div className="sop-btn-row">
          {giantCardIdx > 0 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setGiantCardIdx((i) => i - 1)}
            >
              Back
            </button>
          )}
          <button
            id="btn-giant-next"
            type="button"
            className="btn-primary-save sop-flex-btn"
            style={{ backgroundColor: isLast ? '#2E7D32' : '#FF5E00' }}
            onClick={() => {
              if (!isLast) {
                playTap();
                setGiantCardIdx((i) => i + 1);
              } else {
                onCompleteGiant();
                onClose();
              }
            }}
          >
            {isLast ? 'Got It! Head to Step 1: Sales Counter →' : 'Next Card →'}
          </button>
        </div>
      </div>,
    );
  }

  // ------------------------------------------------------------------
  // STEP 1 — SALES COUNTER
  // ------------------------------------------------------------------
  if (stationId === 'sales_counter') {
    const alreadyDone = progress.step >= 1;
    return renderBackdrop(
      <div className="sop-stack">
        <span className="sop-pill" style={{ backgroundColor: '#FB8C00' }}>
          SOP STEP 1 OF 6
        </span>
        <h2 className="sop-title">Sales / Field Counter</h2>
        <p className="sop-analogy">
          <strong>Giant Analogy:</strong> Picking your instant noodles off the Giant shelf.
        </p>
        <div className="sop-info-card">
          <div className="sop-doc-row">
            <span className="sop-doc-icon">📄</span>
            <div>
              <strong>Sales Order (SO)</strong>
              <p>Confirmed scope, pricing, and requested install date.</p>
            </div>
          </div>
          <div className="sop-doc-row">
            <span className="sop-doc-icon">📐</span>
            <div>
              <strong>Drawings</strong>
              <p>Exact measurements for invisible grille / Ultrazip blind.</p>
            </div>
          </div>
        </div>
        <button
          id="btn-step1-collect"
          type="button"
          className="btn-primary-save"
          onClick={() => {
            if (!alreadyDone) onCompleteStep1();
            onClose();
          }}
        >
          {alreadyDone ? 'SO & Drawings Collected ✓ — Close' : 'Generate & Collect SO + Drawings'}
        </button>
      </div>,
    );
  }

  // ------------------------------------------------------------------
  // STEP 2 — OPERATIONS TEAM (MEZZANINE)
  // ------------------------------------------------------------------
  if (stationId === 'operations') {
    if (progress.step < 1) {
      return renderBackdrop(
        <div className="sop-stack">
          <span className="sop-pill" style={{ backgroundColor: '#D97706' }}>
            HOLD ON
          </span>
          <h2 className="sop-title">No Sales Order Yet!</h2>
          <p className="sop-lead">
            Operations needs the <strong>SO + Drawings</strong> from the{' '}
            <strong>Sales Counter (Step 1)</strong> before printing installation packets.
          </p>
          <button type="button" className="btn-primary-save" onClick={onClose}>
            Go to Sales Counter First
          </button>
        </div>,
      );
    }

    const alreadyDone = progress.step >= 2;
    return renderBackdrop(
      <div className="sop-stack">
        <span className="sop-pill" style={{ backgroundColor: '#FB8C00' }}>
          SOP STEP 2 OF 6 • MEZZANINE
        </span>
        <h2 className="sop-title">Operations SO Printer</h2>
        <p className="sop-analogy">
          <strong>Giant Analogy:</strong> Queuing at checkout and lining your noodle packs up on the belt.
        </p>
        <div className="sop-info-card">
          <p className="sop-card-text">
            Print Sales Orders with installation dates <strong>2–3 days away</strong> and prepare
            the handoff folder for <strong>Accounts &amp; HR</strong> downstairs.
          </p>
          <div className="printer-badge">🖨️ Upcoming Install Batch: T+2 to T+3 Days</div>
        </div>
        <button
          id="btn-step2-print"
          type="button"
          className="btn-primary-save"
          onClick={() => {
            if (!alreadyDone) onCompleteStep2();
            onClose();
          }}
        >
          {alreadyDone ? 'SO Packet Printed ✓ — Close' : 'Print SO Packet & Handoff to Accounts'}
        </button>
      </div>,
    );
  }

  // ------------------------------------------------------------------
  // WAREHOUSE / PRODUCTION — BLOCKER 1 (SYNERGIX GATE) OR STEP 4
  // ------------------------------------------------------------------
  if (stationId === 'warehouse') {
    // BLOCKER 1: Trying to fabricate before Deposit / Synergix OK
    if (!progress.docs.SYNERGIX_OK) {
      return renderBackdrop(
        <div className="sop-stack">
          <div className="blocker-banner">
            <span className="blocker-icon" aria-hidden="true">⛔</span>
            <span>BLOCKER 1 — SYNERGIX GATE</span>
          </div>
          <h2 className="sop-title blocker-title">
            BLOCKED: No Deposit / Not in Synergix — Production Can&apos;t Start!
          </h2>
          <p className="sop-lead">
            <strong>Giant Analogy:</strong>{' '}
            <em>&ldquo;No cashier BEEP! PAID scan = Can&apos;t bag the noodles and walk out of Giant.&rdquo;</em>
          </p>
          <div className="sop-info-card blocker-info">
            <p className="sop-card-text">
              Before Production can fabricate finished goods, <strong>Accounts &amp; HR (Step 3)</strong>{' '}
              must verify the customer&apos;s deposit payment and submit the SO into{' '}
              <strong>Synergix</strong>.
            </p>
          </div>
          <button
            id="btn-blocker1-close"
            type="button"
            className="btn-danger"
            onClick={onClose}
          >
            Understood — Head to Accounts &amp; HR
          </button>
        </div>,
        'sop-modal-blocker',
      );
    }

    const alreadyDone = progress.step >= 4;
    return renderBackdrop(
      <div className="sop-stack">
        <span className="sop-pill" style={{ backgroundColor: '#D97706' }}>
          SOP STEP 4 OF 6
        </span>
        <h2 className="sop-title">Warehouse / Production</h2>
        <p className="sop-analogy">
          <strong>Giant Analogy:</strong> Payment cleared! Bagging and packing your paid instant noodles for handover.
        </p>

        <div className="sop-info-card">
          {fabState === 'idle' && (
            <p className="sop-card-text">
              Synergix verified ✓! Submit the <strong>Work Order (WO)</strong> to begin fabricating
              the grilles &amp; blinds and generate the <strong>e-DO</strong>.
            </p>
          )}
          {fabState === 'running' && (
            <div className="fab-box">
              <div className="fab-label">⚙️ Fabricating Finished Goods... {Math.round(fabPct)}%</div>
              <div className="fab-track">
                <div className="fab-fill" style={{ width: `${fabPct}%` }} />
              </div>
            </div>
          )}
          {(fabState === 'done' || alreadyDone) && (
            <div className="fab-done-box">
              <strong>✓ Fabrication Complete!</strong>
              <p>Collected: <strong>WO</strong> + <strong>Finished Goods</strong> + <strong>e-DO</strong>.</p>
            </div>
          )}
        </div>

        {fabState === 'idle' && (
          <button
            id="btn-step4-fabricate"
            type="button"
            className="btn-primary-save"
            style={{ backgroundColor: '#D97706' }}
            onClick={() => setFabState('running')}
          >
            Submit Work Order (WO) &amp; Fabricate
          </button>
        )}
        {(fabState === 'done' || alreadyDone) && (
          <button
            id="btn-step4-continue"
            type="button"
            className="btn-primary-save"
            style={{ backgroundColor: '#25D366' }}
            onClick={onClose}
          >
            Head to Reno Jobsite (Step 5: e-DO) →
          </button>
        )}
      </div>,
    );
  }

  // ------------------------------------------------------------------
  // STEP 5 — RENO JOBSITE (BLOCKER 2: WHATSAPP 3-ATTEMPT e-DO CHASE)
  // ------------------------------------------------------------------
  if (stationId === 'reno_jobsite') {
    if (progress.step < 4) {
      return renderBackdrop(
        <div className="sop-stack">
          <span className="sop-pill" style={{ backgroundColor: '#25D366' }}>
            NOT READY YET
          </span>
          <h2 className="sop-title">Nothing to Install Yet!</h2>
          <p className="sop-lead">
            Complete <strong>Step 4: Warehouse / Production</strong> first so you have the{' '}
            <strong>Finished Goods &amp; e-DO</strong> ready for installation.
          </p>
          <button type="button" className="btn-primary-save" onClick={onClose}>
            Back to Map
          </button>
        </div>,
      );
    }

    const alreadyDone = progress.step >= 5;
    return renderBackdrop(
      <div className="wa-shell">
        <div className="wa-header">
          <div className="wa-avatar" aria-hidden="true">🏠</div>
          <div className="wa-header-info">
            <div className="wa-name">HDB Owner • #LG-2026-0932</div>
            <div className="wa-status">WhatsApp e-DO Acknowledgement (3-Attempt Rule)</div>
          </div>
          <button
            type="button"
            className="wa-close"
            aria-label="Close WhatsApp dialog"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="wa-chat-bg">
          <div className="wa-system-note">
            Owners are rarely on-site during renovations, so Ops sends the <strong>e-DO</strong> via
            WhatsApp for signature &amp; acknowledgement.
          </div>

          {chaseAttempts >= 1 && (
            <div className="wa-bubble-out">
              <strong>Attempt 1 (Ops):</strong> Hi! Installation completed today. Attached is your{' '}
              <strong>e-DO</strong> — kindly sign &amp; reply to acknowledge.
              <div className="wa-meta">
                <span>11:20 AM</span> <span className="wa-tick-grey">✓ No reply</span>
              </div>
            </div>
          )}
          {chaseAttempts >= 2 && (
            <div className="wa-bubble-out">
              <strong>Attempt 2 (Ops Follow-Up):</strong> Gentle reminder on the e-DO signature for
              warranty &amp; invoice closure.
              <div className="wa-meta">
                <span>Day 2 • 2:15 PM</span> <span className="wa-tick-blue">✓✓ Seen</span>
              </div>
            </div>
          )}
          {chaseAttempts >= 3 && (
            <div className="wa-bubble-out">
              <strong>Attempt 3 (Ops + Salesperson):</strong> Looping in your Salesperson to follow
              up on the signed e-DO acknowledgement.
              <div className="wa-meta">
                <span>Day 3 • 4:05 PM</span> <span className="wa-tick-blue">✓✓ Final chase</span>
              </div>
            </div>
          )}

          {showEscalation && (
            <div className="escalation-banner">
              <strong>⚠️ ESCALATION TRIGGERED (No Reply After 3 Attempts)</strong>
              <p>
                Official SOP Consequence: <strong>Void Warranty &amp; LOD (Letter of Demand)</strong>.
                Clean documentation protects Legate when payment is delayed!
              </p>
            </div>
          )}

          {alreadyDone && !showEscalation && (
            <div className="wa-bubble-in">
              <strong>Owner:</strong> Sorry for the delay — signed e-DO attached! Thank you!
              <div className="wa-meta">
                <span>Signed ✓</span>
              </div>
            </div>
          )}
        </div>

        <div className="wa-footer">
          {chaseAttempts < 3 && (
            <button
              id="btn-wa-chase"
              type="button"
              className="wa-action-btn"
              onClick={() => {
                playWhatsApp();
                setChaseAttempts((c) => c + 1);
              }}
            >
              {chaseAttempts === 0
                ? 'Send Attempt 1: Ops sends e-DO'
                : chaseAttempts === 1
                  ? 'Send Attempt 2: Ops follows up'
                  : 'Send Attempt 3: Liaise with Salesperson'}
            </button>
          )}

          {chaseAttempts >= 3 && !showEscalation && !alreadyDone && (
            <div className="wa-branch-row">
              <button
                id="btn-wa-sign"
                type="button"
                className="wa-action-btn"
                onClick={() => {
                  onCompleteStep5();
                  onClose();
                }}
              >
                Owner Finally Signs e-DO
              </button>
              <button
                id="btn-wa-escalate"
                type="button"
                className="btn-escalation-outline"
                onClick={() => {
                  playBlocked();
                  setShowEscalation(true);
                }}
              >
                Still No Reply (Simulate Escalation)
              </button>
            </div>
          )}

          {showEscalation && (
            <button
              id="btn-wa-continue"
              type="button"
              className="wa-action-btn"
              onClick={() => {
                onCompleteStep5();
                onClose();
              }}
            >
              Mark as Signed to Continue →
            </button>
          )}

          {alreadyDone && !showEscalation && (
            <button type="button" className="wa-action-btn" onClick={onClose}>
              Done — Head to Accounts (Step 6) →
            </button>
          )}
        </div>
      </div>,
      'sop-modal-wa',
    );
  }

  // ------------------------------------------------------------------
  // ACCOUNTS & HR — STEP 3 (DEPOSIT & SYNERGIX) OR STEP 6 (BLOCKER 3)
  // ------------------------------------------------------------------
  if (progress.step < 2) {
    return renderBackdrop(
      <div className="sop-stack">
        <span className="sop-pill" style={{ backgroundColor: '#0E8A72' }}>
          WAITING FOR OPS
        </span>
        <h2 className="sop-title">SO Not Printed Yet!</h2>
        <p className="sop-lead">
          Head to <strong>Sales Counter (Step 1)</strong> and{' '}
          <strong>Operations Mezzanine (Step 2)</strong> first so Accounts receives the printed SO
          packet.
        </p>
        <button type="button" className="btn-primary-save" onClick={onClose}>
          Got It
        </button>
      </div>,
    );
  }

  if (progress.step < 5) {
    const alreadyDone = progress.step >= 3;
    return renderBackdrop(
      <div className="sop-stack">
        <span className="sop-pill" style={{ backgroundColor: '#0E8A72' }}>
          SOP STEP 3 OF 6 • SYNERGIX
        </span>
        <h2 className="sop-title">Verify Deposit &amp; Submit Synergix</h2>
        <p className="sop-analogy">
          <strong>Giant Analogy:</strong> Cashier scans the instant noodles (BEEP!) and marks them{' '}
          <strong>PAID</strong>.
        </p>
        <div className="sop-info-card">
          <div className="sop-doc-row">
            <span className="sop-doc-icon">💳</span>
            <div>
              <strong>Deposit Verified</strong>
              <p>Customer deposit payment received and matched to SO.</p>
            </div>
          </div>
          <div className="sop-doc-row">
            <span className="sop-doc-icon">💻</span>
            <div>
              <strong>Submit into Synergix</strong>
              <p>Unlocks the Warehouse Synergix Gate so Production can start!</p>
            </div>
          </div>
        </div>
        <button
          id="btn-step3-synergix"
          type="button"
          className="btn-primary-save"
          style={{ backgroundColor: '#0E8A72' }}
          onClick={() => {
            if (!alreadyDone) onCompleteStep3();
            onClose();
          }}
        >
          {alreadyDone
            ? 'Synergix OK ✓ — Proceed to Warehouse'
            : 'Verify Deposit & Submit to Synergix'}
        </button>
      </div>,
    );
  }

  // Step 6 — BLOCKER 3: Incomplete Packet Checklist
  const alreadyInvoiced = progress.step >= 6;
  const toggleDoc = (key: DocKey) => {
    playTap();
    setPacketError(null);
    setSelectedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleBundleSubmit = () => {
    const missing = PACKET_DOCS.filter((d) => !selectedDocs[d.key]);
    if (missing.length > 0) {
      playBlocked();
      setPacketError(
        `Incomplete Document Set! Missing: ${missing.map((m) => m.label).join(', ')}`,
      );
      setShakeCount((n) => n + 1);
      return;
    }
    onCompleteStep6();
  };

  return renderBackdrop(
    <div key={`pkt-${shakeCount}`} className={`sop-stack ${packetError ? 'packet-shake' : ''}`}>
      <span className="sop-pill" style={{ backgroundColor: '#0E8A72' }}>
        SOP STEP 6 OF 6 • BLOCKER 3
      </span>
      <h2 className="sop-title">Full Doc Set &amp; Final Invoice</h2>
      <p className="sop-analogy">
        <strong>Giant Analogy:</strong> Bagged noodles + confirmed handover prints the official
        Giant Receipt.
      </p>

      {alreadyInvoiced ? (
        <div className="fab-done-box">
          <strong>✓ Invoice Issued!</strong>
          <p>Sales can request the e-copy from Accounts anytime for the customer.</p>
        </div>
      ) : (
        <>
          <p className="sop-card-text">
            Tap all <strong>3 required documents</strong> to bundle them into the Accounts tray:
          </p>
          <div className="packet-checklist">
            {PACKET_DOCS.map((doc) => {
              const checked = Boolean(selectedDocs[doc.key]);
              return (
                <button
                  key={doc.key}
                  id={`pkt-${doc.key}`}
                  type="button"
                  aria-pressed={checked}
                  className={`packet-item ${checked ? 'packet-item-checked' : ''}`}
                  onClick={() => toggleDoc(doc.key)}
                >
                  <span className="packet-check" aria-hidden="true">
                    {checked ? '✓' : ''}
                  </span>
                  <div className="packet-item-text">
                    <strong>{doc.label}</strong>
                    <span>{doc.hint}</span>
                  </div>
                </button>
              );
            })}
          </div>
          {packetError && (
            <div id="packet-error" className="packet-error" role="alert">
              ⚠️ {packetError}
            </div>
          )}
          <button
            id="btn-step6-invoice"
            type="button"
            className="btn-primary-save"
            style={{ backgroundColor: '#0E8A72' }}
            onClick={handleBundleSubmit}
          >
            Bundle Full Set &amp; Issue Invoice
          </button>
          <p className="sop-footnote">
            Note: Sales can request the Invoice e-copy from Accounts for customers.
          </p>
        </>
      )}

      {alreadyInvoiced && (
        <button type="button" className="btn-primary-save" onClick={onCompleteStep6}>
          Open Legate Digital Receipt 🧾
        </button>
      )}
    </div>,
  );
}
