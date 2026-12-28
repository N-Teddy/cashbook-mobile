import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/i18n', () => ({ currentLang: () => 'fr' }));

const {
  ApiError,
  buildUrl,
  clearAnswers,
  groupFields,
  isLoading,
  isReachable,
  isStale,
  peek,
  request,
  setAnswerCache,
  setSessionHooks,
} = await import('@/api/client');

const withCredentials = (c: Record<string, string>) =>
  setSessionHooks({
    credentials: () => c,
    refresh: async () => false,
    onLocked: () => {},
    unlockAgain: async () => false,
  });

function reply(status: number, json: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(json), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  withCredentials({});
});

describe('api client', () => {
  it('shows built-in categories and tags in the app language, and leaves the user’s own alone', async () => {
    reply(200, {
      success: true,
      data: [
        { slug: 'food', name: 'Food & Dining', profileId: null },
        { id: 't1', category: { slug: 'salary', name: 'Salary', profileId: null } },
        { slug: 'food', name: 'Food & Dining', profileId: 'p1' },
        { slug: 'food', name: 'Repas', profileId: null },
      ],
    });
    const { data } = await request<unknown>('/categories', { auth: false });
    expect(data).toEqual([
      { slug: 'food', name: 'Alimentation', profileId: null },
      { id: 't1', category: { slug: 'salary', name: 'Salaire', profileId: null } },
      { slug: 'food', name: 'Food & Dining', profileId: 'p1' },
      { slug: 'food', name: 'Repas', profileId: null },
    ]);
  });

  it('remembers whether the last request got an answer', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network request failed')));
    await expect(request('/accounts')).rejects.toMatchObject({ code: 'ERR_NETWORK' });
    expect(isReachable()).toBe(false);
    // Any answer counts, a refusal included.
    reply(401, { success: false, errorCode: 'ERR_NOPE', message: 'Non' });
    await expect(request('/accounts', { auth: false })).rejects.toMatchObject({ status: 401 });
    expect(isReachable()).toBe(true);
  });

  it('answers a GET from the saved copy while the API is out of reach, per profile', async () => {
    const saved = new Map<string, string>();
    setAnswerCache({
      get: (k) => saved.get(k) ?? null,
      set: (k, v) => saved.set(k, v),
      clear: () => saved.clear(),
    });
    withCredentials({ accessToken: 'A', profileId: 'P1' });
    reply(200, { success: true, data: [{ id: 'a1' }] });
    await request('/accounts');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network request failed')));
    await expect(request('/accounts')).resolves.toMatchObject({ data: [{ id: 'a1' }] });
    expect([isReachable(), isStale()]).toEqual([false, true]);
    // Writes are never answered from the device, and another profile has no copy of its own.
    await expect(request('/accounts', { method: 'POST', body: {} })).rejects.toMatchObject({
      code: 'ERR_NETWORK',
    });
    withCredentials({ accessToken: 'A', profileId: 'P2' });
    await expect(request('/accounts')).rejects.toMatchObject({ code: 'ERR_NETWORK' });

    clearAnswers();
    expect(saved.size).toBe(0);
    setAnswerCache(null);
  });

  it('hands a screen the saved copy at once, and says while a GET is on its way', async () => {
    const saved = new Map<string, string>();
    setAnswerCache({
      get: (k) => saved.get(k) ?? null,
      set: (k, v) => saved.set(k, v),
      clear: () => saved.clear(),
    });
    withCredentials({ accessToken: 'A', profileId: 'P1' });
    reply(200, { success: true, data: [{ id: 'a1' }] });
    expect(peek('/accounts')).toBeUndefined();
    const pending = request('/accounts');
    expect(isLoading()).toBe(true);
    await pending;
    expect(isLoading()).toBe(false);
    expect(peek('/accounts')).toEqual([{ id: 'a1' }]);
    // Another profile's copy is never handed over.
    withCredentials({ accessToken: 'A', profileId: 'P2' });
    expect(peek('/accounts')).toBeUndefined();
    setAnswerCache(null);
  });

  it('unwraps the success envelope and sends language and credentials', async () => {
    withCredentials({ accessToken: 'A', profileId: 'P', unlockToken: 'U' });
    const f = reply(200, {
      success: true,
      statusCode: 200,
      message: 'Créé',
      silent: false,
      data: { id: 1 },
      meta: { total: 3 },
    });
    const r = await request<{ id: number }>('/accounts', { method: 'POST', body: { name: 'x' } });
    expect(r).toEqual({
      data: { id: 1 },
      message: 'Créé',
      silent: false,
      successCode: undefined,
      meta: { total: 3 },
    });
    const [, init] = f.mock.calls[0];
    expect(init.headers).toMatchObject({
      'Accept-Language': 'fr',
      Authorization: 'Bearer A',
      'X-Profile-Id': 'P',
      'X-Profile-Unlock': 'U',
      'Content-Type': 'application/json',
    });
    expect(init.body).toBe('{"name":"x"}');
  });

  it('skips credentials when auth is false', async () => {
    withCredentials({ accessToken: 'A' });
    const f = reply(200, { success: true, statusCode: 200, silent: true, data: null });
    await request('/auth/login', { method: 'POST', body: {}, auth: false });
    expect(f.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it('normalises API errors with field details', async () => {
    reply(400, {
      success: false,
      statusCode: 400,
      errorCode: 'ERR_VALIDATION_FAILED',
      message: 'Champs invalides',
      details: {
        fields: [
          'email must be an email',
          'password should not be empty',
          'password must be a string',
        ],
      },
    });
    const e = await request('/auth/login').catch((x) => x);
    expect(e).toBeInstanceOf(ApiError);
    expect(e).toMatchObject({
      status: 400,
      code: 'ERR_VALIDATION_FAILED',
      message: 'Champs invalides',
    });
    expect(Object.keys(e.fields)).toEqual(['email', 'password']);
  });

  it('turns a failed fetch into a translated network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network request failed')));
    const e = await request('/health').catch((x) => x);
    expect(e).toMatchObject({ status: 0, code: 'ERR_NETWORK', read: true });
    expect(e.message).toMatch(/connexion/i);
    // A save that got no answer is not a read: its toast is the only place the user learns of it.
    const saved = await request('/accounts', { method: 'POST', body: {} }).catch((x) => x);
    expect(saved).toMatchObject({ code: 'ERR_NETWORK', read: false });
  });

  it('builds query strings and skips empty values', () => {
    expect(buildUrl('/transactions', { page: 2, type: undefined, tags: ['a', 'b'] })).toMatch(
      /\/transactions\?page=2&tags=a&tags=b$/,
    );
    expect(groupFields(undefined)).toEqual({});
  });
});
