import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isConfigured =
  Boolean(rawUrl) &&
  Boolean(rawKey) &&
  !rawUrl!.includes('your-project-id') &&
  !rawKey!.includes('your-public-anon-key');

/**
 * Optional Supabase client for Realtime Broadcast & Presence.
 * Remains null during local preview when .env credentials are not configured.
 */
export const supabase: SupabaseClient | null = isConfigured
  ? createClient(rawUrl!, rawKey!, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

export const isSupabaseConfigured = isConfigured;
