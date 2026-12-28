import { expect, it, vi } from 'vitest';

const store = new Map<string, string>();
vi.mock('expo-sqlite/kv-store', () => ({
  default: {
    getItemSync: (k: string) => store.get(k) ?? null,
    setItemSync: (k: string, v: string) => store.set(k, v),
    removeItemSync: (k: string) => store.delete(k),
  },
}));
vi.mock('expo-constants', () => ({ default: { expoConfig: { version: '1.2.3' } } }));
vi.mock('@/i18n', () => ({ currentLang: () => 'en' }));
vi.stubGlobal('ErrorUtils', { getGlobalHandler: () => () => {}, setGlobalHandler: () => {} });

const { sendCrash } = await import('@/lib/crash');

it('sends the kept failure once the API answers, and keeps it while it cannot be reached', async () => {
  const kept = JSON.stringify({ message: 'boom', where: 'global', app: '1.2.3', fatal: true });
  store.set('crash', kept);

  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
  await sendCrash();
  expect(store.get('crash')).toBe(kept);

  const fetchMock = vi.fn().mockResolvedValue(new Response('{}'));
  vi.stubGlobal('fetch', fetchMock);
  await sendCrash();
  expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/feedback\/crash$/);
  expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'POST', body: kept });
  expect(store.has('crash')).toBe(false);
});
