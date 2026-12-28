import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { ApiError, clearAnswers, request, setSessionHooks } from '@/api/client';

/** Signed-in state. Everything but the unlock fields survives restarts in SecureStore. */
export type Session = {
  accessToken: string | null;
  refreshToken: string | null;
  /** Signed-in email, shown on the profile picker and PIN reset. */
  email: string | null;
  /** Active profile, sent as X-Profile-Id. */
  profileId: string | null;
  /** The active profile has no account yet: setup step 3 ("Add your first account") is still to do. */
  needsAccount: boolean;
  /** The active profile has its PIN lock enabled. */
  profileLocked: boolean;
  /** From verify-pin, sent as X-Profile-Unlock. Memory only: a locked profile asks for its PIN on every app start. */
  unlockToken: string | null;
  /** True until the PIN is entered, or after the API answers 423. */
  locked: boolean;
  /** The API rejected the refresh token (session revoked or expired): show "Sign in again". Memory only. */
  ended: boolean;
  /** Just signed in: a single profile opens without the picker. Memory only. */
  fresh: boolean;
};

export type SessionStatus = 'signedOut' | 'setup' | 'locked' | 'ready';

export type Tokens = { accessToken: string; refreshToken: string };

const KEY = 'cashbook_session';
const EMPTY: Session = {
  accessToken: null,
  refreshToken: null,
  email: null,
  profileId: null,
  needsAccount: false,
  profileLocked: false,
  unlockToken: null,
  locked: false,
  ended: false,
  fresh: false,
};

export function statusOf(s: Session): SessionStatus {
  if (!s.refreshToken) return 'signedOut';
  if (!s.profileId) return 'setup';
  if (s.locked) return 'locked';
  return s.needsAccount ? 'setup' : 'ready';
}

function load(): Session {
  try {
    const saved = JSON.parse(SecureStore.getItem(KEY) ?? 'null');
    if (saved?.refreshToken)
      return { ...EMPTY, ...saved, unlockToken: null, locked: !!saved.profileLocked };
  } catch {
    // Unreadable store (e.g. keystore reset after a restore): start signed out.
  }
  return EMPTY;
}

let state: Session = load();
const listeners = new Set<() => void>();

export function getSession(): Session {
  return state;
}

function setSession(patch: Partial<Session>) {
  state = { ...state, ...patch };
  const { accessToken, refreshToken, email, profileId, needsAccount, profileLocked } = state;
  try {
    if (refreshToken)
      SecureStore.setItem(
        KEY,
        JSON.stringify({
          accessToken,
          refreshToken,
          email,
          profileId,
          needsAccount,
          profileLocked,
        }),
      );
    else {
      SecureStore.deleteItemAsync(KEY);
      // Signed out: the answers saved for offline reading leave with the session.
      clearAnswers();
    }
  } catch {
    // Keep working in memory; the user signs in again next launch.
  }
  for (const l of listeners) l();
}

/** After login, register, Google or email verification. */
export function signIn(tokens: Tokens, email: string) {
  setSession({ ...EMPTY, ...tokens, email, fresh: true });
}

/** After creating or picking a profile. A PIN-protected one starts locked, unless already unlocked. */
export function selectProfile(
  profileId: string,
  lockEnabled: boolean,
  needsAccount = false,
  unlockToken: string | null = null,
) {
  setSession({
    profileId,
    profileLocked: lockEnabled,
    needsAccount,
    unlockToken,
    locked: lockEnabled && !unlockToken,
  });
}

/** Back to the profile picker ("Switch profile", "Choose another profile"). */
export function clearProfile() {
  setSession({
    profileId: null,
    profileLocked: false,
    needsAccount: false,
    unlockToken: null,
    locked: false,
    fresh: false,
  });
}

/** Setup finished: the profile has its first account. */
export function setNeedsAccount(needsAccount: boolean) {
  setSession({ needsAccount });
}

/** The "Sign in again" screen was shown. */
export function acknowledgeEnded() {
  if (state.ended) setSession({ ended: false });
}

/** After POST /profiles/:id/verify-pin succeeds. */
export function unlock(unlockToken: string, needsAccount = state.needsAccount) {
  setSession({ unlockToken, locked: false, needsAccount });
}

/** Forget the session locally; `remote` also revokes the refresh token on the API (best effort). */
export async function signOut(remote = true) {
  if (remote && state.refreshToken) {
    await request('/auth/logout', { method: 'POST' }).catch(() => undefined);
  }
  setSession(EMPTY);
}

let refreshing: Promise<boolean> | null = null;

async function refreshTokens(): Promise<boolean> {
  const refreshToken = state.refreshToken;
  if (!refreshToken) return false;
  try {
    const { data } = await request<Tokens>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
      auth: false,
    });
    setSession({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return true;
  } catch (e) {
    // Rejected refresh token = the session is over. A network failure keeps it for a later retry.
    if (e instanceof ApiError && e.status !== 0) setSession({ ...EMPTY, ended: true });
    return false;
  }
}

setSessionHooks({
  credentials: () => state,
  // Several calls failing with 401 at once share one refresh.
  refresh: () => {
    if (!refreshing)
      refreshing = refreshTokens().finally(() => {
        refreshing = null;
      });
    return refreshing;
  },
  onLocked: () => {
    if (state.profileId) setSession({ unlockToken: null, locked: true });
  },
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Current session and its routing status; re-renders on every change. */
export function useSession() {
  const session = useSyncExternalStore(subscribe, getSession);
  return { session, status: statusOf(session) };
}
