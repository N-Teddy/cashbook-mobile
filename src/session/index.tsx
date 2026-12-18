import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';

/** What the signed-in user has unlocked so far. Point 10 persists this in SecureStore. */
export type SessionState = {
  /** Refresh token present = signed in. */
  signedIn: boolean;
  /** Active profile (sent as X-Profile-Id); null until the user creates or picks one. */
  profileId: string | null;
  /** True while the active profile's PIN has not been entered (API answers 423). */
  locked: boolean;
};

export type SessionStatus = 'signedOut' | 'needsProfile' | 'locked' | 'ready';

const SIGNED_OUT: SessionState = { signedIn: false, profileId: null, locked: false };

export function statusOf(s: SessionState): SessionStatus {
  if (!s.signedIn) return 'signedOut';
  if (!s.profileId) return 'needsProfile';
  return s.locked ? 'locked' : 'ready';
}

type SessionValue = {
  state: SessionState;
  status: SessionStatus;
  update: (patch: Partial<SessionState>) => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(SIGNED_OUT);
  const value = useMemo<SessionValue>(
    () => ({
      state,
      status: statusOf(state),
      update: (patch) => setState((s) => ({ ...s, ...patch })),
      signOut: () => setState(SIGNED_OUT),
    }),
    [state],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const v = useContext(SessionContext);
  if (!v) throw new Error('useSession must be used inside SessionProvider');
  return v;
}
