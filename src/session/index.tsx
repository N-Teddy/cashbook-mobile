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

/* ---------- The PIN this phone last saw, per profile ---------- */

/**
 * Kept in the system keystore (SecureStore). It tells the unlock screen the PIN's length (the API
 * does not say) and opens a locked profile's saved copy while the API cannot be reached.
 * shortcut: the PIN itself, not a hash: four to six digits are found at once from any hash, so the
 * keystore is the protection either way; hash it if PINs ever get longer.
 */
const PINS_KEY = 'cashbook_pins';
/** Wrong tries allowed without a connection; past that only the API can unlock. */
const OFFLINE_TRIES = 5;
type SeenPin = { pin: string; fails: number };

function readPins(): Record<string, SeenPin | null> {
  try {
    return JSON.parse(SecureStore.getItem(PINS_KEY) ?? '{}');
  } catch {
    return {};
  }
}
function writePin(profileId: string, seen: SeenPin | null) {
  try {
    SecureStore.setItem(PINS_KEY, JSON.stringify({ ...readPins(), [profileId]: seen }));
  } catch {
    // A convenience: without it the unlock screen asks for the length and needs a connection.
  }
}

export const knownPinLength = (profileId: string): number | undefined =>
  readPins()[profileId]?.pin.length;

/** After the API accepted a PIN (unlock, new PIN). null: the profile has no PIN any more. */
export function learnPin(profileId: string, pin: string | null) {
  writePin(profileId, pin ? { pin, fails: 0 } : null);
}

/** PIN that opened the profile without a connection, traded for an unlock token at the API's first 423. Memory only. */
let offlinePin: string | null = null;

export function getSession(): Session {
  return state;
}

function setSession(patch: Partial<Session>) {
  // Another profile, or none: the PIN typed for the last one is no longer of use.
  if ('profileId' in patch) offlinePin = null;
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
      SecureStore.deleteItemAsync(PINS_KEY);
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

/**
 * The API cannot be reached: check the PIN against the one this phone saw last and open the saved copy.
 * 'unknown': this phone never unlocked the profile. 'blocked': too many wrong tries, only the API unlocks now.
 */
export function unlockOffline(pin: string): 'open' | 'wrong' | 'blocked' | 'unknown' {
  const id = state.profileId ?? '';
  const seen = readPins()[id];
  if (!seen) return 'unknown';
  if (seen.fails >= OFFLINE_TRIES) return 'blocked';
  if (seen.pin !== pin) {
    writePin(id, { ...seen, fails: seen.fails + 1 });
    return 'wrong';
  }
  writePin(id, { pin, fails: 0 });
  setSession({ unlockToken: null, locked: false });
  offlinePin = pin;
  return 'open';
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

let reunlocking: Promise<boolean> | null = null;

async function tradePin(): Promise<boolean> {
  const pin = offlinePin;
  const id = state.profileId;
  if (!pin || !id) return false;
  try {
    const { data } = await request<{ unlockToken?: string | null }>(`/profiles/${id}/verify-pin`, {
      method: 'POST',
      body: { pin },
      reunlocked: true,
    });
    offlinePin = null;
    if (!data.unlockToken) return false;
    learnPin(id, pin);
    setSession({ unlockToken: data.unlockToken });
    return true;
  } catch (e) {
    // Refused (the PIN changed elsewhere): ask for it. No answer: keep it for the next try.
    if (e instanceof ApiError && e.status !== 0) offlinePin = null;
    return false;
  }
}

setSessionHooks({
  credentials: () => state,
  // Several calls answered 423 at once share one exchange.
  unlockAgain: () => {
    if (!reunlocking)
      reunlocking = tradePin().finally(() => {
        reunlocking = null;
      });
    return reunlocking;
  },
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
