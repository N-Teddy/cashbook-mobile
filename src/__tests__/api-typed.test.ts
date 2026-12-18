import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/i18n', () => ({ currentLang: () => 'en' }));

const { api, fillPath } = await import('@/api');

afterEach(() => vi.unstubAllGlobals());

// Compile-time checks: `pnpm typecheck` fails if any @ts-expect-error line stops being an error.
async function typeChecks() {
  const r = await api.post('/auth/refresh', { body: { refreshToken: 'x' } });
  const token: string = r.data.accessToken;
  // @ts-expect-error unknown path
  await api.get('/nope');
  // @ts-expect-error path params are required for /accounts/{id}
  await api.get('/accounts/{id}');
  // @ts-expect-error wrong body field
  await api.post('/auth/login', { body: { mail: 'a' } });
  return token;
}

describe('typed api', () => {
  it('fills path params and encodes them', () => {
    expect(fillPath('/accounts/{id}/archive', { id: 'a b' })).toBe('/accounts/a%20b/archive');
    expect(() => fillPath('/accounts/{id}', {})).toThrow(/id/);
    expect(typeChecks).toBeTypeOf('function');
  });

  it('sends the method, filled path and body', async () => {
    const f = vi.fn(
      async (_u: string, _i: RequestInit) =>
        new Response(JSON.stringify({ success: true, silent: true, data: 1 })),
    );
    vi.stubGlobal('fetch', f);
    await api.patch('/accounts/{id}', { params: { id: '42' }, body: { name: 'Cash' } });
    expect(f.mock.calls[0][0]).toMatch(/\/accounts\/42$/);
    expect(f.mock.calls[0][1]).toMatchObject({ method: 'PATCH', body: '{"name":"Cash"}' });
  });
});
