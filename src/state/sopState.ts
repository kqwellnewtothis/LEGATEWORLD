import type { DocKey, EasterEggId, HostPhase, SopStationId, ZoneId } from '../world/types';

export interface EasterEggMeta {
  id: EasterEggId;
  pos: [number, number, number];
  radius: number;
  actionLabel: string;
}

export const OFFICE_EASTER_EGGS: EasterEggMeta[] = [
  {
    id: 'gong',
    pos: [0.92, 0, -4.22],
    radius: 1.85,
    actionLabel: '🔔 Ring Brass Sales Gong',
  },
  {
    id: 'fridge',
    pos: [3.32, 0, -12.14],
    radius: 1.85,
    actionLabel: '🧊 Check Toshiba Fridge',
  },
  {
    id: 'toilet',
    pos: [1.3, 0, -12.65],
    radius: 1.85,
    actionLabel: '🚪 Check Toilet Door',
  },
];

export interface SopProgressState {
  giantCompleted: boolean;
  step: number; // 0..6
  docs: Record<DocKey, boolean>;
  completedAt: string | null;
  relayStartAt: number | null;
  relayDurationSec: number | null;
}

export function formatRelayTime(seconds: number | null | undefined): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
    return '--';
  }
  const total = Math.max(1, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export interface SopStationMeta {
  id: SopStationId;
  label: string;
  shortTag: string;
  pos: [number, number, number];
  radius: number;
  color: string;
  zoneId: ZoneId;
}

export const SOP_STORAGE_KEY = 'legate_sop_progress_v1';

export const INITIAL_SOP_PROGRESS: SopProgressState = {
  giantCompleted: false,
  step: 0,
  docs: {
    SO: false,
    DRAWINGS: false,
    SYNERGIX_OK: false,
    WO: false,
    SIGNED_EDO: false,
    INVOICE: false,
  },
  completedAt: null,
  relayStartAt: null,
  relayDurationSec: null,
};

export const SOP_STATIONS: Record<SopStationId, SopStationMeta> = {
  giant: {
    id: 'giant',
    label: 'Giant POS',
    shortTag: 'Act 1',
    pos: [-6.65, 0, 6.1],
    radius: 2.1,
    color: '#2E7D32',
    zoneId: 'giant',
  },
  sales_counter: {
    id: 'sales_counter',
    label: 'Sales Counter',
    shortTag: 'Step 1',
    pos: [-14.25, 0, -2.55],
    radius: 2.0,
    color: '#FB8C00',
    zoneId: 'sales_counter',
  },
  operations: {
    id: 'operations',
    label: 'Operations SO Printer',
    shortTag: 'Step 2',
    pos: [4.55, 1.35, -11.65],
    radius: 2.0,
    color: '#FB8C00',
    zoneId: 'operations',
  },
  accounts_hr: {
    id: 'accounts_hr',
    label: 'Accounts & HR',
    shortTag: 'Steps 3 & 6',
    pos: [7.65, 0, -2.85],
    radius: 2.0,
    color: '#0E8A72',
    zoneId: 'accounts_hr',
  },
  warehouse: {
    id: 'warehouse',
    label: 'Warehouse / Production',
    shortTag: 'Step 4',
    pos: [-10.6, 0, -10.45],
    radius: 2.1,
    color: '#D97706',
    zoneId: 'warehouse',
  },
  reno_jobsite: {
    id: 'reno_jobsite',
    label: 'Reno Jobsite (e-DO)',
    shortTag: 'Step 5',
    pos: [-22.0, 0, -4.45],
    radius: 2.2,
    color: '#25D366',
    zoneId: 'reno_jobsite',
  },
};

export const SOP_STATION_LIST: SopStationMeta[] = [
  SOP_STATIONS.giant,
  SOP_STATIONS.sales_counter,
  SOP_STATIONS.operations,
  SOP_STATIONS.accounts_hr,
  SOP_STATIONS.warehouse,
  SOP_STATIONS.reno_jobsite,
];

export const DOC_META: Array<{ key: DocKey; label: string }> = [
  { key: 'SO', label: 'SO' },
  { key: 'DRAWINGS', label: 'Drawings' },
  { key: 'SYNERGIX_OK', label: 'Synergix OK' },
  { key: 'WO', label: 'WO' },
  { key: 'SIGNED_EDO', label: 'Signed e-DO' },
  { key: 'INVOICE', label: 'Invoice' },
];

export const RECEIPT_CHECKPOINTS: Array<{
  step: number;
  label: string;
  analogy: string;
}> = [
  {
    step: 1,
    label: 'SO Created + Drawings',
    analogy: 'Grabbed instant noodles off the Giant shelf.',
  },
  {
    step: 2,
    label: 'SO Printed (2–3 Days Out)',
    analogy: 'Queued at checkout & lined up on the belt.',
  },
  {
    step: 3,
    label: 'Deposit & Synergix OK',
    analogy: 'Cashier scanned BEEP! PAID at POS.',
  },
  {
    step: 4,
    label: 'WO Fabricated + e-DO',
    analogy: 'Paid packs bagged & prepped for handover.',
  },
  {
    step: 5,
    label: 'e-DO Signed (3-Attempt Rule)',
    analogy: 'Handover confirmed via WhatsApp e-DO.',
  },
  {
    step: 6,
    label: 'Full Doc Set & Invoice',
    analogy: 'Full doc set prints the Official Receipt.',
  },
];

export function loadSopProgress(): SopProgressState {
  try {
    const raw = window.localStorage.getItem(SOP_STORAGE_KEY);
    if (!raw) return { ...INITIAL_SOP_PROGRESS, docs: { ...INITIAL_SOP_PROGRESS.docs } };
    const parsed = JSON.parse(raw) as Partial<SopProgressState>;
    const docs: Record<DocKey, boolean> = {
      SO: Boolean(parsed.docs?.SO),
      DRAWINGS: Boolean(parsed.docs?.DRAWINGS),
      SYNERGIX_OK: Boolean(parsed.docs?.SYNERGIX_OK),
      WO: Boolean(parsed.docs?.WO),
      SIGNED_EDO: Boolean(parsed.docs?.SIGNED_EDO),
      INVOICE: Boolean(parsed.docs?.INVOICE),
    };
    const step =
      typeof parsed.step === 'number' && Number.isFinite(parsed.step)
        ? Math.max(0, Math.min(6, Math.floor(parsed.step)))
        : 0;
    const relayStartAt =
      typeof parsed.relayStartAt === 'number' && Number.isFinite(parsed.relayStartAt)
        ? parsed.relayStartAt
        : null;
    const relayDurationSec =
      typeof parsed.relayDurationSec === 'number' && Number.isFinite(parsed.relayDurationSec)
        ? Math.max(1, Math.round(parsed.relayDurationSec))
        : null;
    return {
      giantCompleted: Boolean(parsed.giantCompleted),
      step,
      docs,
      completedAt: typeof parsed.completedAt === 'string' ? parsed.completedAt : null,
      relayStartAt,
      relayDurationSec,
    };
  } catch {
    return { ...INITIAL_SOP_PROGRESS, docs: { ...INITIAL_SOP_PROGRESS.docs } };
  }
}

export function saveSopProgress(state: SopProgressState): void {
  try {
    window.localStorage.setItem(SOP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function resetSopProgress(): SopProgressState {
  const next: SopProgressState = {
    giantCompleted: false,
    step: 0,
    docs: {
      SO: false,
      DRAWINGS: false,
      SYNERGIX_OK: false,
      WO: false,
      SIGNED_EDO: false,
      INVOICE: false,
    },
    completedAt: null,
    relayStartAt: Date.now(),
    relayDurationSec: null,
  };
  saveSopProgress(next);
  return next;
}

export function isPointLockedByPhase(phase: HostPhase, x: number, z: number): boolean {
  if (phase === 'LOBBY_ONLY') {
    return x < -1.55;
  }
  if (phase === 'ACT1_GIANT') {
    // Keep main skybridge, hub plaza, and Giant island open; lock Sales West & Warehouse North branches
    const lockedSalesAndJobsite = x < -9.55 && z < 1.8;
    const lockedWarehouse = z < -5.05 && x < -1.55;
    return lockedSalesAndJobsite || lockedWarehouse;
  }
  return false;
}

export function isZoneIdLockedByPhase(phase: HostPhase, zoneId: ZoneId): boolean {
  if (phase === 'LOBBY_ONLY') {
    return (
      zoneId === 'giant' ||
      zoneId === 'sales_counter' ||
      zoneId === 'warehouse' ||
      zoneId === 'reno_jobsite' ||
      zoneId === 'walkway'
    );
  }
  if (phase === 'ACT1_GIANT') {
    return zoneId === 'sales_counter' || zoneId === 'warehouse' || zoneId === 'reno_jobsite';
  }
  return false;
}

export function isStationLockedByPhase(phase: HostPhase, stationId: SopStationId): boolean {
  if (phase === 'LOBBY_ONLY') return true;
  if (phase === 'ACT1_GIANT') return stationId !== 'giant';
  return false;
}

export function getNextTargetStation(
  progress: SopProgressState,
  phase: HostPhase,
): SopStationId | null {
  if (phase === 'LOBBY_ONLY') return null;
  if (phase === 'ACT1_GIANT') {
    return progress.giantCompleted ? null : 'giant';
  }
  if (!progress.giantCompleted && progress.step === 0) return 'giant';
  if (progress.step === 0) return 'sales_counter';
  if (progress.step === 1) return 'operations';
  if (progress.step === 2) return 'accounts_hr';
  if (progress.step === 3) return 'warehouse';
  if (progress.step === 4) return 'reno_jobsite';
  if (progress.step === 5) return 'accounts_hr';
  return null;
}

export function getNextObjectiveText(
  progress: SopProgressState,
  phase: HostPhase,
): string {
  if (phase === 'LOBBY_ONLY') return 'Waiting in #09-32 lobby for presenter unlock';
  if (phase === 'ACT1_GIANT') {
    return progress.giantCompleted
      ? 'Act 1 done! Wait for presenter to start Act 2'
      : 'Walk to Giant Hypermarket POS (Act 1 Warm-Up)';
  }
  if (!progress.giantCompleted && progress.step === 0) {
    return 'Warm up at Giant Hypermarket POS (Act 1)';
  }
  switch (progress.step) {
    case 0:
      return 'Step 1: Head to Sales Counter for SO & Drawings';
    case 1:
      return 'Step 2: Go upstairs to Operations SO Printer';
    case 2:
      return 'Step 3: Accounts & HR — Deposit & Synergix';
    case 3:
      return 'Step 4: Warehouse — Submit WO & Fabricate';
    case 4:
      return 'Step 5: Reno Jobsite — Chase WhatsApp e-DO';
    case 5:
      return 'Step 6: Accounts & HR — Bundle Docs & Invoice';
    default:
      return 'All 6 SOP steps complete! Receipt unlocked';
  }
}

export function getStationActionLabel(
  stationId: SopStationId,
  progress: SopProgressState,
): string {
  switch (stationId) {
    case 'giant':
      return progress.giantCompleted
        ? 'Replay: Giant Hypermarket (Act 1)'
        : 'Interact: Giant POS (Act 1 Warm-Up)';
    case 'sales_counter':
      return progress.step >= 1
        ? 'View: Sales Counter (Step 1 ✓)'
        : 'Interact: Sales Counter (Step 1)';
    case 'operations':
      return progress.step >= 2
        ? 'View: Operations SO Printer (Step 2 ✓)'
        : 'Interact: Operations SO Printer (Step 2)';
    case 'accounts_hr':
      if (progress.step >= 6) return 'View: Accounts & HR (Steps 3 & 6 ✓)';
      if (progress.step === 5) return 'Interact: Accounts & HR (Step 6: Invoice)';
      return 'Interact: Accounts & HR (Step 3: Synergix)';
    case 'warehouse':
      if (!progress.docs.SYNERGIX_OK) return 'Interact: Warehouse (Step 4 — Check Gate)';
      return progress.step >= 4
        ? 'View: Warehouse / Production (Step 4 ✓)'
        : 'Interact: Warehouse / Production (Step 4)';
    case 'reno_jobsite':
      return progress.step >= 5
        ? 'View: Reno Jobsite e-DO (Step 5 ✓)'
        : 'Interact: Reno Jobsite (Step 5: e-DO)';
  }
}
