import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

/**
 * True when both Supabase keys are present in .env.local.
 * Without keys, the app runs in local preview mode.
 */
export const supabaseConfigured = Boolean(url && anonKey && url.startsWith('https://'));

/**
 * Supabase uses PKCE (a SHA-256 challenge) when Web Crypto is available.
 * React Native's JS engine usually lacks crypto.subtle, so we fall back to
 * the OAuth implicit flow there. Both flows are handled by lib/auth.ts.
 */
function canUsePKCE(): boolean {
  const webCrypto = globalThis.crypto as Crypto | undefined;
  return typeof webCrypto?.subtle?.digest === 'function';
}

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        // We handle the OAuth redirect URL ourselves in lib/auth.ts.
        detectSessionInUrl: false,
        flowType: canUsePKCE() ? 'pkce' : 'implicit',
      },
    })
  : null;
