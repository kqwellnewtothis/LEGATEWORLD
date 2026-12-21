import type { RealtimeChannel } from '@supabase/supabase-js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from './supabase';
import { PLAYER_SPAWN } from '../world/zones';
import type { AvatarConfig, EmoteSymbol, HostPhase } from '../world/types';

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
}

interface UseMultiplayerParams {
  avatarConfig: AvatarConfig;
  sopStep: number;
  sopCompleted: boolean;
  isHostMode: boolean;
  isHostUnlocked: boolean;
  onRemoteEmote: (playerId: string, emoji: EmoteSymbol) => void;
}

export interface MultiplayerState {
  localId: string;
  isMultiplayerLive: boolean;
  isConnected: boolean;
  onlineCount: number;
  completedCount: number;
  stepCounts: number[]; // length 7: indices 0..6
  hostPhase: HostPhase;
  presenceVersion: number;
  remotePlayersRef: React.MutableRefObject<Map<string, RemotePlayerState>>;
  sendPosition: (x: number, y: number, z: number, rotY: number) => void;
  sendEmote: (emoji: EmoteSymbol) => void;
  broadcastPhase: (phase: HostPhase) => void;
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
  isHostMode,
  isHostUnlocked,
  onRemoteEmote,
}: UseMultiplayerParams): MultiplayerState {
  const localId = useMemo(() => createClientId(), []);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const remotePlayersRef = useRef<Map<string, RemotePlayerState>>(new Map());
  const lastSendTimeRef = useRef<number>(0);
  const lastSentPoseRef = useRef<{ x: number; y: number; z: number; rotY: number } | null>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [hostPhase, setHostPhase] = useState<HostPhase>('FREE_ROAM');
  const [onlineCount, setOnlineCount] = useState(1);
  const [completedCount, setCompletedCount] = useState(sopCompleted ? 1 : 0);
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
    isHostMode,
    isHostUnlocked,
    hostPhase,
    onRemoteEmote,
  });
  latestRef.current = {
    avatarConfig,
    sopStep,
    sopCompleted,
    isHostMode,
    isHostUnlocked,
    hostPhase,
    onRemoteEmote,
  };

  // Keep solo stats synced accurately when offline or disconnected
  useEffect(() => {
    if (isSupabaseConfigured && isConnected) return;
    setOnlineCount(1);
    setCompletedCount(sopCompleted ? 1 : 0);
    const arr = new Array<number>(7).fill(0);
    arr[Math.max(0, Math.min(6, sopStep))] = 1;
    setStepCounts(arr);
  }, [isConnected, sopCompleted, sopStep]);

  const recomputePresenceStats = useCallback((channel: RealtimeChannel) => {
    const state = channel.presenceState<PresencePayload>();
    const map = remotePlayersRef.current;
    const seenRemoteIds = new Set<string>();

    let totalOnline = 0;
    let totalCompleted = 0;
    const counts = new Array<number>(7).fill(0);

    for (const metas of Object.values(state)) {
      if (!metas || metas.length === 0) continue;
      const meta = metas[metas.length - 1];
      if (!meta?.id) continue;

      const stepClamped = Math.max(0, Math.min(6, Math.floor(Number(meta.step) || 0)));
      const completed = Boolean(meta.completed);

      totalOnline += 1;
      if (completed) totalCompleted += 1;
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

    setOnlineCount(Math.max(1, totalOnline));
    setCompletedCount(totalCompleted);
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
        } satisfies PresencePayload);
      } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setIsConnected(false);
      }
    });

    return () => {
      channelRef.current = null;
      remotePlayersRef.current.clear();
      setIsConnected(false);
      void client.removeChannel(channel);
    };
  }, [localId, recomputePresenceStats]);

  // Re-track Presence whenever profile or SOP progress changes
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
    } satisfies PresencePayload);
  }, [avatarConfig, isConnected, isHostMode, localId, sopCompleted, sopStep]);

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

  return {
    localId,
    isMultiplayerLive: isSupabaseConfigured && isConnected,
    isConnected,
    onlineCount,
    completedCount,
    stepCounts,
    hostPhase,
    presenceVersion,
    remotePlayersRef,
    sendPosition,
    sendEmote,
    broadcastPhase,
  };
}
