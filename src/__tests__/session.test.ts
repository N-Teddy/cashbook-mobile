import { beforeEach, describe, expect, it, vi } from 'vitest';

// In-memory SecureStore, seeded with a saved session for a PIN-protected profile.
const store = new Map<string, string>([
  [
    'cashbook_session',
    JSON.stringify({ accessToken: 'A1', refreshToken: 'R1', profileId: 'P', profileLocked: true }),
  ],
]);
vi.mock('expo-secure-store', () => ({
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  deleteItemAsync: async (k: string) => store.delete(k),
}));
vi.mock('@/i18n', () => ({ currentLang: () => 'en' }));

const { getSession, learnPin, signIn, selectProfile, signOut, statusOf, unlock, unlockOffline } =
  await import('@/session');
const { request } = await import('@/api/client');

const ok = (data: unknown) =>
  new Response(JSON.stringify({ success: true, statusCode: 200, silent: true, data }));
const fail = (status: number, errorCode: string) =>
  new Response(
    JSON.stringify({ success: false, statusCode: status, errorCode, message: errorCode }),
    { status },
  );

describe('session', () => {
  beforeEach(() => vi.unstubAllGlobals());

  it('restores the saved session locked, without an unlock token', () => {
    expect(getSession()).toMatchObject({
      refreshToken: 'R1',
      profileId: 'P',
      locked: true,
      unlockToken: null,
    });
    expect(statusOf(getSession())).toBe('locked');
    unlock('U1');
    expect(statusOf(getSession())).toBe('ready');
    expect(JSON.parse(store.get('cashbook_session') ?? '{}')).not.toHaveProperty('unlockToken');
  });

  it('maps each state to one route group', () => {
    signIn({ accessToken: 'A', refreshToken: 'R' }, 'a@b.c');
    expect(statusOf(getSession())).toBe('setup');
    selectProfile('P', false, true);
    expect(statusOf(getSession())).toBe('setup');
    selectProfile('P', false);
    expect(statusOf(getSession())).toBe('ready');
    // A new PIN profile arrives already unlocked: setup continues without the PIN screen.
    selectProfile('P', true, true, 'U');
    expect(statusOf(getSession())).toBe('setup');
    selectProfile('P', true);
    expect(statusOf(getSession())).toBe('locked');
  });

  it('refreshes once for concurrent 401s, then replays each call with the new token', async () => {
    signIn({ accessToken: 'old', refreshToken: 'R' }, 'a@b.c');
    selectProfile('P', false);
    const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      const auth = (init.headers as Record<string, string>).Authorization;
      if (url.endsWith('/auth/refresh')) return ok({ accessToken: 'new', refreshToken: 'R2' });
      return auth === 'Bearer new' ? ok('fine') : fail(401, 'ERR_UNAUTHORIZED');
    });
    vi.stubGlobal('fetch', fetchMock);
    const results = await Promise.all([request('/accounts'), request('/funds')]);
    expect(results.map((r) => r.data)).toEqual(['fine', 'fine']);
    expect(fetchMock.mock.calls.filter(([u]) => String(u).endsWith('/auth/refresh'))).toHaveLength(
      1,
    );
    expect(getSession()).toMatchObject({ accessToken: 'new', refreshToken: 'R2' });
  });

  it('locks the profile when the API answers 423', async () => {
    selectProfile('P', true);
    unlock('U');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => fail(423, 'ERR_PROFILE_LOCKED')),
    );
    await expect(request('/accounts')).rejects.toMatchObject({ status: 423 });
    expect(getSession()).toMatchObject({ locked: true, unlockToken: null });
  });

  it('signs out when the refresh token is rejected, but not when offline', async () => {
    signIn({ accessToken: 'A', refreshToken: 'R' }, 'a@b.c');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(request('/accounts')).rejects.toMatchObject({ code: 'ERR_NETWORK' });
    expect(getSession().refreshToken).toBe('R');

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => fail(401, 'ERR_UNAUTHORIZED')),
    );
    await expect(request('/accounts')).rejects.toMatchObject({ status: 401 });
    expect(statusOf(getSession())).toBe('signedOut');
    expect(store.has('cashbook_session')).toBe(false);
  });

  it('opens a locked profile without a connection, then gets its token at the first answer', async () => {
    signIn({ accessToken: 'A', refreshToken: 'R' }, 'a@b.c');
    selectProfile('P', true);
    expect(unlockOffline('2580')).toBe('unknown'); // this phone never saw the PIN
    learnPin('P', '2580');
    expect(unlockOffline('0000')).toBe('wrong');
    expect(statusOf(getSession())).toBe('locked');
    expect(unlockOffline('2580')).toBe('open');
    expect(statusOf(getSession())).toBe('ready');

    // Back online: the first call is answered 423, the PIN is traded for a token, the call replayed.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        if (String(url).endsWith('/verify-pin')) return ok({ unlockToken: 'U9' });
        const sent = (init.headers as Record<string, string>)['X-Profile-Unlock'];
        return sent === 'U9' ? ok([]) : fail(423, 'ERR_PROFILE_LOCKED');
      }),
    );
    await expect(request('/accounts')).resolves.toMatchObject({ data: [] });
    expect(getSession()).toMatchObject({ unlockToken: 'U9', locked: false });

    // Five wrong tries: after that only the API can unlock, even with the right PIN.
    selectProfile('P', true);
    for (let i = 0; i < 5; i++) expect(unlockOffline('0000')).toBe('wrong');
    expect(unlockOffline('2580')).toBe('blocked');
  });

  it('signOut revokes on the API and clears storage', async () => {
    signIn({ accessToken: 'A', refreshToken: 'R' }, 'a@b.c');
    const fetchMock = vi.fn(async (_url: string) => ok(null));
    vi.stubGlobal('fetch', fetchMock);
    await signOut();
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/auth\/logout$/);
    expect(statusOf(getSession())).toBe('signedOut');
  });
});
