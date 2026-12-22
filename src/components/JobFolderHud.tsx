import { useState } from 'react';
import {
  DOC_META,
  getNextObjectiveText,
  type SopProgressState,
} from '../state/sopState';
import type { HostPhase } from '../world/types';

interface JobFolderHudProps {
  progress: SopProgressState;
  hostPhase: HostPhase;
  onOpenReceipt: () => void;
  onResetSop: () => void;
}

export function JobFolderHud({
  progress,
  hostPhase,
  onOpenReceipt,
  onResetSop,
}: JobFolderHudProps) {
  const [expanded, setExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 720 : true,
  );
  const isComplete = progress.step >= 6;
  const pct = Math.round((progress.step / 6) * 100);
  const stageBadge = isComplete
    ? 'SOP Complete ✓'
    : !progress.giantCompleted && progress.step === 0
      ? 'Act 1'
      : `Step ${progress.step} / 6`;

  return (
    <section id="job-folder-hud" className="job-folder" aria-label="SOP Job Folder">
      <button
        type="button"
        className="job-folder-header"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        <span className="job-folder-title">
          <span className="folder-icon" aria-hidden="true">📁</span>
          <span>Job Folder</span>
          <span className={`job-stage-chip ${isComplete ? 'job-stage-complete' : ''}`}>
            {stageBadge}
          </span>
        </span>
        <span className="folder-chevron" aria-hidden="true">
          {expanded ? '▾' : '▸'}
        </span>
      </button>

      {expanded && (
        <div className="job-folder-body">
          <div className="job-progress-track" aria-hidden="true">
            <div
              className={`job-progress-fill ${isComplete ? 'job-progress-fill-done' : ''}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <p className="job-objective">{getNextObjectiveText(progress, hostPhase)}</p>

          <div className="doc-chips-grid">
            {DOC_META.map((doc) => {
              const collected = progress.docs[doc.key];
              return (
                <span
                  key={doc.key}
                  className={`doc-chip ${collected ? 'doc-chip-owned' : ''}`}
                >
                  <span className="doc-chip-mark" aria-hidden="true">
                    {collected ? '✓' : '○'}
                  </span>
                  {doc.label}
                </span>
              );
            })}
          </div>

          <div className="job-folder-actions">
            {isComplete && (
              <button
                id="btn-open-receipt"
                type="button"
                className="btn-receipt-mini"
                onClick={onOpenReceipt}
              >
                🧾 View Receipt
              </button>
            )}
            <button
              id="btn-reset-sop"
              type="button"
              className="btn-reset-link"
              onClick={onResetSop}
            >
              Reset SOP
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
