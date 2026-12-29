import type { RealtimeChannel } from '@supabase/supabase-js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from './supabase';
import { PLAYER_SPAWN } from '../world/zones';
import type { AvatarConfig, EmoteSymbol, HostPhase } from '../world/types';

export interface FinisherEntry {
  id: string;
  username: string;
  durationSec: number;
  completedAtMs: number;
}

export interface RemotePlayerState {
  id: string;
  config: AvatarConfig;
  x: number;
  y: number;
  z: number;
  rotY: number;
  step: number;
  completed: boolean;
  isHost: boolean;
}

interface PresencePayload {
  id: string;
  username: string;
  gender: AvatarConfig['gender'];
  outfit: AvatarConfig['outfit'];
  step: number;
  completed: boolean;
  isHost?: boolean;
  completionSeconds?: number | null;
  completedAtMs?: number | null;
}

interface UseMultiplayerParams {
  avatarConfig: AvatarConfig;
  sopStep: number;
  sopCompleted: boolean;
  relayDurationSec: number | null;
  completedAtMs: number | null;
  isHostMode: boolean;
  isHostUnlocked: boolean;
  onRemoteEmote: (playerId: string, emoji: EmoteSymbol) => void;
  onRemoteFinisher: (username: string, durationSec: number) => void;
}

export interface MultiplayerState {
  localId: string;
  isMultiplayerLive: boolean;
  isConnected: boolean;
  onlineCount: number;
  completedCount: number;
  stepCounts: number[]; // length 7: indices 0..6
  finishers: FinisherEntry[];
  localFinisherRank: number | null;
  hostPhase: HostPhase;
  presenceVersion: number;
  remotePlayersRef: React.MutableRefObject<Map<string, RemotePlayerState>>;
  sendPosition: (x: number, y: number, z: number, rotY: number) => void;
  sendEmote: (emoji: EmoteSymbol) => void;
  broadcastPhase: (phase: HostPhase) => void;
  broadcastFinish: (username: string, durationSec: number) => void;
}

const VALID_PHASES: HostPhase[] = ['FREE_ROAM', 'LOBBY_ONLY', 'ACT1_GIANT', 'ACT2_FULL_SOP'];
const VALID_EMOTES: EmoteSymbol[] = ['👍', '😂', '🔥', '🎉'];
const VALID_OUTFITS: AvatarConfig['outfit'][] = [
  'neon_orange',
  'legate_red',
  'white_polo',
  'black_tee',
];

function createClientId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback below
  }
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function useMultiplayer({
  avatarConfig,
  sopStep,
  sopCompleted,
  relayDurationSec,
  completedAtMs,
  isHostMode,
  isHostUnlocked,
  onRemoteEmote,
  onRemoteFinisher,
}: UseMultiplayerParams): MultiplayerState {
  const localId = useMemo(() => createClientId(), []);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const remotePlayersRef = useRef<Map<string, RemotePlayerState>>(new Map());
  const announcedFinishersRef = useRef<Set<string>>(new Set());
  const lastSendTimeRef = useRef<number>(0);
  const lastSentPoseRef = useRef<{ x: number; y: number; z: number; rotY: number } | null>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [hostPhase, setHostPhase] = useState<HostPhase>('FREE_ROAM');
  const [onlineCount, setOnlineCount] = useState(1);
  const [completedCount, setCompletedCount] = useState(sopCompleted ? 1 : 0);
  const [finishers, setFinishers] = useState<FinisherEntry[]>([]);
  const [localFinisherRank, setLocalFinisherRank] = useState<number | null>(
    sopCompleted ? 1 : null,
  );
  const [stepCounts, setStepCounts] = useState<number[]>(() => {
    const arr = new Array<number>(7).fill(0);
    arr[Math.max(0, Math.min(6, sopStep))] = 1;
    return arr;
  });
  const [presenceVersion, setPresenceVersion] = useState(0);

  const latestRef = useRef({
    avatarConfig,
    sopStep,
    sopCompleted,
    relayDurationSec,
    completedAtMs,
    isHostMode,
    isHostUnlocked,
    hostPhase,
    onRemoteEmote,
    onRemoteFinisher,
  });
  latestRef.current = {
    avatarConfig,
    sopStep,
    sopCompleted,
    relayDurationSec,
    completedAtMs,
    isHostMode,
    isHostUnlocked,
    hostPhase,
    onRemoteEmote,
    onRemoteFinisher,
  };

  // Keep solo stats synced accurately when offline or disconnected
  useEffect(() => {
    if (isSupabaseConfigured && isConnected) return;
    setOnlineCount(1);
    setCompletedCount(sopCompleted ? 1 : 0);
    const arr = new Array<number>(7).fill(0);
    arr[Math.max(0, Math.min(6, sopStep))] = 1;
    setStepCounts(arr);
    if (sopCompleted && typeof relayDurationSec === 'number' && relayDurationSec > 0) {
      setFinishers([
        {
          id: localId,
          username: avatarConfig.username || 'Guest',
          durationSec: relayDurationSec,
          completedAtMs: completedAtMs ?? Date.now(),
        },
      ]);
      setLocalFinisherRank(1);
    } else {
      setFinishers([]);
      setLocalFinisherRank(sopCompleted ? 1 : null);
    }
  }, [avatarConfig.username, completedAtMs, isConnected, localId, relayDurationSec, sopCompleted, sopStep]);

  const recomputePresenceStats = useCallback((channel: RealtimeChannel) => {
    const state = channel.presenceState<PresencePayload>();
    const map = remotePlayersRef.current;
    const seenRemoteIds = new Set<string>();

    let totalOnline = 0;
    let totalCompleted = 0;
    const counts = new Array<number>(7).fill(0);
    const finisherList: FinisherEntry[] = [];

    for (const metas of Object.values(state)) {
      if (!metas || metas.length === 0) continue;
      const meta = metas[metas.length - 1];
      if (!meta?.id) continue;

      const stepClamped = Math.max(0, Math.min(6, Math.floor(Number(meta.step) || 0)));
      const completed = Boolean(meta.completed);

      totalOnline += 1;
      if (completed) {
        totalCompleted += 1;
        const dur =
          typeof meta.completionSeconds === 'number' &&
          Number.isFinite(meta.completionSeconds) &&
          meta.completionSeconds > 0
            ? Math.round(meta.completionSeconds)
            : null;
        if (dur !== null) {
          finisherList.push({
            id: meta.id,
            username: (meta.username || 'Guest').slice(0, 18),
            durationSec: dur,
            completedAtMs:
              typeof meta.completedAtMs === 'number' && Number.isFinite(meta.completedAtMs)
                ? meta.completedAtMs
                : Number.MAX_SAFE_INTEGER,
          });
        }
      }
      counts[stepClamped] += 1;

      if (meta.id === localId) continue;
      seenRemoteIds.add(meta.id);

      const outfit: AvatarConfig['outfit'] = VALID_OUTFITS.includes(meta.outfit)
        ? meta.outfit
        : 'neon_orange';
      const config: AvatarConfig = {
        username: (meta.username || 'Guest').slice(0, 18),
        gender: meta.gender === 'female' ? 'female' : 'male',
        outfit,
      };

      const existing = map.get(meta.id);
      if (existing) {
        existing.config = config;
        existing.step = stepClamped;
        existing.completed = completed;
        existing.isHost = Boolean(meta.isHost);
      } else {
        map.set(meta.id, {
          id: meta.id,
          config,
          x: PLAYER_SPAWN[0] + (Math.random() - 0.5) * 0.8,
          y: 0,
          z: PLAYER_SPAWN[1] + (Math.random() - 0.5) * 0.8,
          rotY: Math.PI * 0.5,
          step: stepClamped,
          completed,
          isHost: Boolean(meta.isHost),
        });
      }
    }

    for (const id of Array.from(map.keys())) {
      if (!seenRemoteIds.has(id)) {
        map.delete(id);
      }
    }

    // Rank finishers by completion timestamp ascending (FINISHER #1, #2, #3...)
    const byCompletionOrder = [...finisherList].sort((a, b) => a.completedAtMs - b.completedAtMs);
    const localOrderIdx = byCompletionOrder.findIndex((f) => f.id === localId);
    setLocalFinisherRank(
      localOrderIdx >= 0 ? localOrderIdx + 1 : latestRef.current.sopCompleted ? Math.max(1, totalCompleted) : null,
    );

    // Sort leaderboard fastest-first by durationSec (tie-break by earlier completedAtMs)
    const byFastest = [...finisherList].sort(
      (a, b) => a.durationSec - b.durationSec || a.completedAtMs - b.completedAtMs,
    );

    setOnlineCount(Math.max(1, totalOnline));
    setCompletedCount(totalCompleted);
    setFinishers(byFastest);
    setStepCounts(counts);
    setPresenceVersion((v) => v + 1);
  }, [localId]);

  // Subscribe once when Supabase is configured; zero network calls otherwise
  useEffect(() => {
    if (!supabase) return;
    const client = supabase;

    const channel = client.channel('legate-sop-room-1', {
      config: {
        presence: { key: localId },
        broadcast: { self: false },
      },
    });
    channelRef.current = channel;

    channel.on('presence', { event: 'sync' }, () => {
      recomputePresenceStats(channel);
    });

    channel.on('presence', { event: 'join' }, ({ key }) => {
      const cur = latestRef.current;
      if (
        key !== localId &&
        cur.isHostMode &&
        cur.isHostUnlocked &&
        cur.hostPhase !== 'FREE_ROAM'
      ) {
        void channel.send({
          type: 'broadcast',
          event: 'phase',
          payload: { phase: cur.hostPhase },
        });
      }
    });

    channel.on('broadcast', { event: 'pos' }, ({ payload }) => {
      const p = payload as {
        id?: string;
        x?: number;
        y?: number;
        z?: number;
        rotY?: number;
      };
      if (!p?.id || p.id === localId) return;
      if (
        typeof p.x !== 'number' ||
        typeof p.y !== 'number' ||
        typeof p.z !== 'number' ||
        typeof p.rotY !== 'number'
      ) {
        return;
      }
      const existing = remotePlayersRef.current.get(p.id);
      if (existing) {
        existing.x = p.x;
        existing.y = p.y;
        existing.z = p.z;
        existing.rotY = p.rotY;
      }
    });

    channel.on('broadcast', { event: 'emote' }, ({ payload }) => {
      const p = payload as { id?: string; emoji?: string };
      if (!p?.id || p.id === localId) return;
      if (p.emoji && VALID_EMOTES.includes(p.emoji as EmoteSymbol)) {
        latestRef.current.onRemoteEmote(p.id, p.emoji as EmoteSymbol);
      }
    });

    channel.on('broadcast', { event: 'phase' }, ({ payload }) => {
      const p = payload as { phase?: string };
      if (p?.phase && VALID_PHASES.includes(p.phase as HostPhase)) {
        setHostPhase(p.phase as HostPhase);
      }
    });

    channel.on('broadcast', { event: 'finish' }, ({ payload }) => {
      const p = payload as { id?: string; username?: string; durationSec?: number };
      if (!p?.id || p.id === localId) return;
      if (announcedFinishersRef.current.has(p.id)) return;
      const dur =
        typeof p.durationSec === 'number' && Number.isFinite(p.durationSec) && p.durationSec > 0
          ? Math.round(p.durationSec)
          : null;
      if (dur === null) return;
      announcedFinishersRef.current.add(p.id);
      latestRef.current.onRemoteFinisher((p.username || 'Guest').slice(0, 18), dur);
    });

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        setIsConnected(true);
        const cur = latestRef.current;
        void channel.track({
          id: localId,
          username: cur.avatarConfig.username || 'Guest',
          gender: cur.avatarConfig.gender,
          outfit: cur.avatarConfig.outfit,
          step: cur.sopStep,
          completed: cur.sopCompleted,
          isHost: cur.isHostMode,
          completionSeconds: cur.relayDurationSec,
          completedAtMs: cur.completedAtMs,
        } satisfies PresencePayload);
      } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setIsConnected(false);
      }
    });

    return () => {
      channelRef.current = null;
      remotePlayersRef.current.clear();
      announcedFinishersRef.current.clear();
      setIsConnected(false);
      void client.removeChannel(channel);
    };
  }, [localId, recomputePresenceStats]);

  // Re-track Presence whenever profile, SOP progress, or relay timer changes
  useEffect(() => {
    const channel = channelRef.current;
    if (!channel || !isConnected) return;
    void channel.track({
      id: localId,
      username: avatarConfig.username || 'Guest',
      gender: avatarConfig.gender,
      outfit: avatarConfig.outfit,
      step: sopStep,
      completed: sopCompleted,
      isHost: isHostMode,
      completionSeconds: relayDurationSec,
      completedAtMs,
    } satisfies PresencePayload);
  }, [avatarConfig, completedAtMs, isConnected, isHostMode, localId, relayDurationSec, sopCompleted, sopStep]);

  // Throttled broadcast at max 8 Hz (125 ms) ONLY when moving/rotating
  const sendPosition = useCallback(
    (x: number, y: number, z: number, rotY: number) => {
      const channel = channelRef.current;
      if (!channel || !isConnected) return;

      const now = performance.now();
      if (now - lastSendTimeRef.current < 125) return;

      const prev = lastSentPoseRef.current;
      if (prev) {
        const dist = Math.hypot(x - prev.x, z - prev.z) + Math.abs(y - prev.y);
        const ang = Math.abs(rotY - prev.rotY);
        if (dist < 0.02 && ang < 0.04) return;
      }

      lastSendTimeRef.current = now;
      lastSentPoseRef.current = { x, y, z, rotY };

      void channel.send({
        type: 'broadcast',
        event: 'pos',
        payload: {
          id: localId,
          x: Math.round(x * 100) / 100,
          y: Math.round(y * 100) / 100,
          z: Math.round(z * 100) / 100,
          rotY: Math.round(rotY * 100) / 100,
        },
      });
    },
    [isConnected, localId],
  );

  const sendEmote = useCallback(
    (emoji: EmoteSymbol) => {
      const channel = channelRef.current;
      if (!channel || !isConnected) return;
      void channel.send({
        type: 'broadcast',
        event: 'emote',
        payload: { id: localId, emoji },
      });
    },
    [isConnected, localId],
  );

  const broadcastPhase = useCallback(
    (phase: HostPhase) => {
      setHostPhase(phase);
      const channel = channelRef.current;
      if (!channel || !isConnected) return;
      void channel.send({
        type: 'broadcast',
        event: 'phase',
        payload: { phase },
      });
    },
    [isConnected],
  );

  const broadcastFinish = useCallback(
    (username: string, durationSec: number) => {
      const channel = channelRef.current;
      if (!channel || !isConnected) return;
      void channel.send({
        type: 'broadcast',
        event: 'finish',
        payload: {
          id: localId,
          username: (username || 'Guest').slice(0, 18),
          durationSec: Math.max(1, Math.round(durationSec)),
        },
      });
    },
    [isConnected, localId],
  );

  return {
    localId,
    isMultiplayerLive: isSupabaseConfigured && isConnected,
    isConnected,
    onlineCount,
    completedCount,
    stepCounts,
    finishers,
    localFinisherRank,
    hostPhase,
    presenceVersion,
    remotePlayersRef,
    sendPosition,
    sendEmote,
    broadcastPhase,
    broadcastFinish,
  };
}
