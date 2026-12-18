import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/i18n', () => ({ currentLang: () => 'fr' }));

const { ApiError, buildUrl, groupFields, request, setSessionHooks } = await import('@/api/client');

const withCredentials = (c: Record<string, string>) =>
  setSessionHooks({ credentials: () => c, refresh: async () => false, onLocked: () => {} });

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
    expect(e).toMatchObject({ status: 0, code: 'ERR_NETWORK' });
    expect(e.message).toMatch(/connexion/i);
  });

  it('builds query strings and skips empty values', () => {
    expect(buildUrl('/transactions', { page: 2, type: undefined, tags: ['a', 'b'] })).toMatch(
      /\/transactions\?page=2&tags=a&tags=b$/,
    );
    expect(groupFields(undefined)).toEqual({});
  });
});
