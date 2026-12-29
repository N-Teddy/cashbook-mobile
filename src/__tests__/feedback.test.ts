import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0 }) }));
vi.mock('react-native-reanimated', () => ({ useReducedMotion: () => false }));
vi.mock('@/lib/haptics', () => ({ feel: () => {} }));
vi.mock('@/components/ui', () => ({ AppText: () => null }));
vi.mock('@/components/icon', () => ({ Icon: () => null }));
vi.mock('@/theme', () => ({ useTheme: () => ({}) }));
vi.mock('@/i18n', () => ({ currentLang: () => 'fr', useI18n: () => ({ t: (k: string) => k }) }));

const { currentToast, notify, report } = await import('@/feedback');
const { ApiError } = await import('@/api/client');

describe('feedback', () => {
  it('shows the API message unless the result is silent', () => {
    notify({ data: 1, silent: true, message: 'quiet' });
    expect(currentToast()).toBeNull();
    notify({ data: 1, silent: false, message: 'Compte créé' });
    expect(currentToast()).toMatchObject({ text: 'Compte créé', kind: 'info' });
  });

  it('reports API errors as error toasts and hands back field errors', () => {
    const fields = report(
      new ApiError(400, 'ERR_VALIDATION_FAILED', 'Champs invalides', { name: ['name is empty'] }),
    );
    expect(fields).toEqual({ name: ['name is empty'] });
    expect(currentToast()).toMatchObject({ text: 'Champs invalides', kind: 'error' });
  });

  it('stays quiet for a locked profile and translates unexpected errors', () => {
    const before = currentToast();
    report(new ApiError(423, 'ERR_PROFILE_LOCKED', 'Verrouillé'));
    expect(currentToast()).toBe(before);
    // A screen that could not load offline: the pill and the screen already say it. A failed save still does.
    report(new ApiError(0, 'ERR_NETWORK', 'Pas de connexion', {}, true));
    expect(currentToast()).toBe(before);
    report(new ApiError(0, 'ERR_NETWORK', 'Pas de connexion'));
    expect(currentToast()).toMatchObject({ text: 'Pas de connexion', kind: 'error' });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    report(new Error('boom'));
    expect(currentToast()).toMatchObject({ kind: 'error', text: expect.stringMatching(/erreur/) });
  });
});
