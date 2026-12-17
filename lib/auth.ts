import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import type { Session } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { supabase } from './supabase';
import type { User } from '../types/database';

/** Deep link path that Google returns to. Must also be allowed in Supabase Auth > URL Configuration. */
export const AUTH_CALLBACK_PATH = 'auth-callback';

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * In Expo Go this is exp://<host>:<port>/--/auth-callback.
 * In a standalone build this is nook://auth-callback.
 *
 * Supabase rejects redirect links whose host is a non-loopback IP address
 * (such as exp://192.168.x.x) and silently uses its Site URL instead, which
 * usually points to localhost and fails on the phone. On iOS, Expo Go only
 * needs the "exp" scheme to return from the auth sheet, so we use loopback.
 */
export function getAuthRedirectUrl(): string {
  const url = Linking.createURL(AUTH_CALLBACK_PATH);
  if (Platform.OS === 'ios' && /^exp:\/\/\d{1,3}(\.\d{1,3}){3}(:\d+)?\//.test(url)) {
    return url.replace(/^exp:\/\/[^/:]+/, 'exp://127.0.0.1');
  }
  return url;
}

function parseParams(input: string): Record<string, string> {
  const out: Record<string, string> = {};
  input.split('&').forEach((pair) => {
    if (!pair) return;
    const index = pair.indexOf('=');
    const key = index === -1 ? pair : pair.slice(0, index);
    const value = index === -1 ? '' : pair.slice(index + 1);
    try {
      out[decodeURIComponent(key)] = decodeURIComponent(value.replace(/\+/g, ' '));
    } catch {
      out[key] = value;
    }
  });
  return out;
}

/** Reads query and hash parameters from the OAuth redirect URL. */
export function readAuthParams(url: string): Record<string, string> {
  const [beforeHash, hash = ''] = url.split('#');
  const queryIndex = beforeHash.indexOf('?');
  const query = queryIndex === -1 ? '' : beforeHash.slice(queryIndex + 1);
  return { ...parseParams(query), ...parseParams(hash) };
}

/**
 * Turns a redirect URL into a Supabase session.
 * Handles PKCE (?code=...) and implicit flow (#access_token=...).
 */
export async function createSessionFromUrl(url: string): Promise<Session | null> {
  if (!supabase) throw new AuthError('Supabase is not connected.');
  const params = readAuthParams(url);

  const errorText = params.error_description ?? params.error;
  if (errorText) throw new AuthError(errorText);

  if (params.code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(params.code);
    if (error) throw new AuthError(error.message);
    return data.session;
  }

  if (params.access_token && params.refresh_token) {
    const { data, error } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    if (error) throw new AuthError(error.message);
    return data.session;
  }

  return null;
}

/**
 * Opens Google in the system browser and returns a Supabase session.
 * Throws AuthError with a short, readable message on failure.
 */
export async function signInWithGoogle(): Promise<Session> {
  if (!supabase) {
    throw new AuthError('Google sign-in is not set up yet. Add your Supabase keys to .env.local, then restart the app.');
  }

  const redirectTo = getAuthRedirectUrl();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });
  if (error) throw new AuthError(error.message);
  if (!data.url) throw new AuthError('Could not start Google sign-in. Try again.');

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type === 'cancel' || result.type === 'dismiss') {
    throw new AuthError('Google sign-in was closed before it finished.');
  }
  if (result.type !== 'success') {
    throw new AuthError('Google sign-in did not finish. Try again.');
  }

  const session = await createSessionFromUrl(result.url);
  if (!session) throw new AuthError('Google did not return a session. Try again.');
  return session;
}

export async function signOutOfSupabase(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

/** Maps a Supabase session to Nook's user shape. Google sign-in never counts as UT verification. */
export function sessionToAppUser(session: Session): User {
  const authUser = session.user;
  const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
  const metaName =
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    '';
  const email = authUser.email ?? '';
  const name = metaName || email.split('@')[0] || 'Student';

  return {
    id: authUser.id,
    name,
    email,
    provider: 'google',
    verifiedStudent: false,
  };
}
