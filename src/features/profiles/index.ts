import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  type AccountType,
  ApiError,
  type ApiResult,
  api,
  type Country,
  type Currency,
  type Profile,
} from '@/api';
import type { AccountArtName } from '@/art';
import { report } from '@/feedback';
import { currentLang, type TKey, useI18n } from '@/i18n';
import { translate } from '@/i18n/translate';
import { type PickedPhoto, photoForm, rememberPin } from '@/lib/device';
import {
  learnPin,
  selectProfile,
  setNeedsAccount,
  unlock,
  unlockOffline,
  useSession,
} from '@/session';

export { knownPinLength, learnPin } from '@/session';

/** Account types in the design's order, with their artwork. */
export const ACCOUNT_KINDS: { type: AccountType; art: AccountArtName }[] = [
  { type: 'cash', art: 'cash' },
  { type: 'momo', art: 'mobile' },
  { type: 'bank', art: 'bank' },
  { type: 'wallet', art: 'wallet' },
  { type: 'savings', art: 'grow' },
  { type: 'credit_card', art: 'card' },
  { type: 'investment', art: 'bag' },
];
export const artFor = (type: AccountType) =>
  ACCOUNT_KINDS.find((k) => k.type === type)?.art ?? 'wallet';

/* ---------- Setup draft: what steps 1–2 collect before the profile is created ---------- */

export type Draft = {
  name: string;
  country: Country | null;
  currency: string;
  photo: PickedPhoto | null;
  /** The confirmed PIN, kept only until fingerprint unlock is decided. */
  pin?: string;
};

let draft: Draft = { name: '', country: null, currency: '', photo: null };
const listeners = new Set<() => void>();

export function updateDraft(patch: Partial<Draft>) {
  draft = { ...draft, ...patch };
  for (const l of listeners) l();
}
export function resetDraft() {
  updateDraft({ name: '', country: null, currency: '', photo: null });
}
export function useDraft(): Draft {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => draft,
  );
}

/* ---------- Opening profiles ---------- */

/** Does the profile have an account yet? Asked before the profile becomes active, so headers are explicit. */
export async function hasAccounts(profileId: string, unlockToken?: string): Promise<boolean> {
  const headers: Record<string, string> = { 'X-Profile-Id': profileId };
  if (unlockToken) headers['X-Profile-Unlock'] = unlockToken;
  const { data } = await api.get('/accounts', { headers });
  return data.length > 0;
}

/** Picker: a locked profile goes to the PIN screen; an open one straight in (or to setup step 3). */
export async function openProfile(profile: Profile) {
  if (profile.isLockEnabled) return selectProfile(profile.id, true);
  selectProfile(profile.id, false, !(await hasAccounts(profile.id)));
}

/** Check the PIN and unlock. Returns the API result so the screen can show errors. */
export async function unlockWithPin(profileId: string, pin: string): Promise<ApiResult<unknown>> {
  try {
    const r = await api.post('/profiles/{id}/verify-pin', {
      params: { id: profileId },
      body: { pin },
    });
    if (r.data.unlockToken) {
      learnPin(profileId, pin);
      unlock(r.data.unlockToken, !(await hasAccounts(profileId, r.data.unlockToken)));
    }
    return r;
  } catch (e) {
    if (!(e instanceof ApiError) || e.code !== 'ERR_NETWORK') throw e;
    // No answer from the API: the PIN this phone saw last opens the profile's saved copy.
    const verdict = unlockOffline(pin);
    if (verdict === 'open') return { data: null, silent: true };
    // This phone never unlocked the profile: only the API can, so the network error stands.
    if (verdict === 'unknown') throw e;
    const lang = currentLang();
    throw verdict === 'wrong'
      ? new ApiError(401, 'ERR_PROFILE_PIN_INCORRECT', translate(lang, 'profiles.incorrectPin'))
      : new ApiError(0, 'ERR_PIN_OFFLINE_BLOCKED', translate(lang, 'profiles.offlineBlocked'));
  }
}

/**
 * End of setup step 2: create the profile from the draft, upload the photo, make it active and unlocked.
 * The session keeps `needsAccount` so the guard stays on the setup screens for step 3.
 */
export async function createProfileFromDraft(pin?: string) {
  const d = draft;
  const r = await api.post('/profiles', {
    body: {
      name: d.name.trim(),
      country: d.country?.code ?? '',
      currency: d.currency,
      isLockEnabled: !!pin,
      ...(pin ? { pin } : {}),
    },
  });
  const profile = r.data;
  let token: string | null = null;
  if (pin) {
    // Unlock before selecting, so the guard never flashes the PIN screen in the middle of setup.
    learnPin(profile.id, pin);
    const v = await api.post('/profiles/{id}/verify-pin', {
      params: { id: profile.id },
      body: { pin },
    });
    token = v.data.unlockToken ?? null;
  }
  selectProfile(profile.id, !!pin, true, token);
  // The photo is optional: a failed upload must not undo the profile.
  if (d.photo) {
    await api
      .post('/profiles/{id}/avatar', { params: { id: profile.id }, body: photoForm(d.photo) })
      .catch(() => undefined);
  }
  return { ...r, data: profile };
}

/** Turn on fingerprint unlock for the active profile: keep the PIN behind biometrics, then tell the API. */
export async function enableBiometrics(profileId: string, pin: string): Promise<boolean> {
  if (!(await rememberPin(profileId, pin))) return false;
  await api.patch('/profiles/{id}', {
    params: { id: profileId },
    body: { isBiometricEnabled: true },
  });
  return true;
}

/* ---------- Reference data (fixed lists: fetched once per app run) ---------- */

let countries: Promise<Country[]> | null = null;
let currencies: Promise<Currency[]> | null = null;
let countriesLang: string | undefined;
export function loadCountries() {
  // Country names come in the request's language: ask again after a language change.
  if (countriesLang !== currentLang()) countries = null;
  countriesLang = currentLang();
  countries ??= api.get('/reference/countries', { auth: false }).then((r) => r.data);
  countries.catch(() => {
    countries = null;
  });
  return countries;
}
let currenciesLang: string | undefined;
export function loadCurrencies() {
  // Names come in the request's language here too.
  if (currenciesLang !== currentLang()) currencies = null;
  currenciesLang = currentLang();
  currencies ??= api.get('/reference/currencies', { auth: false }).then((r) => r.data);
  currencies.catch(() => {
    currencies = null;
  });
  return currencies;
}

/** Load once on mount; `reload` for pull-to-retry. Errors go to a toast and leave `data` undefined. */
export function useLoad<T>(load: () => Promise<T>, saved?: () => T | undefined) {
  // `saved`: the copy to open on while the fresh one is on its way.
  const [data, setData] = useState(saved);
  const [error, setError] = useState(false);
  const loadRef = useRef(load);
  const run = useCallback(() => {
    setError(false);
    loadRef.current().then(setData, (e) => {
      report(e);
      setError(true);
    });
  }, []);
  useEffect(run, [run]);
  return { data, error, reload: run };
}

export const fetchProfiles = () => api.get('/profiles').then((r) => r.data);
const savedProfiles = () => api.peek('/profiles');

/** The active profile (setup steps 3 and the PIN screens need its name, currency and lock). */
export function useActiveProfile() {
  const { session } = useSession();
  const { data, ...rest } = useLoad(fetchProfiles, savedProfiles);
  return { profile: data?.find((p) => p.id === session.profileId), ...rest };
}

/** Profiles of this account with the active one, and "Country · currency" for a card. */
export function useProfiles() {
  const { session } = useSession();
  const { data: profiles, reload } = useLoad(fetchProfiles, savedProfiles);
  const { data: countries, reload: reloadCountries } = useLoad(loadCountries);
  const { lang } = useI18n();
  // The menu stays mounted through a language switch: fetch the names again (cached per language).
  // biome-ignore lint/correctness/useExhaustiveDependencies: lang is the trigger
  useEffect(reloadCountries, [lang, reloadCountries]);
  const active = profiles?.find((p) => p.id === session.profileId);
  const place = (p?: Profile) =>
    p ? `${countries?.find((c) => c.code === p.country)?.name ?? p.country} · ${p.currency}` : '';
  return { profiles, active, place, reload };
}

/** How a profile is protected, as a line under its name. */
export const lockKey = (p: Profile): TKey =>
  p.isBiometricEnabled
    ? 'profiles.lockBio'
    : p.isLockEnabled
      ? 'profiles.lockPin'
      : 'profiles.lockNone';

/** Settings sends a forgotten PIN to the reset screens, which only exist behind the lock. */
let resetWanted = false;
export function wantPinReset(profileId: string) {
  resetWanted = true;
  selectProfile(profileId, true); // the guard shows the PIN screen, which opens the reset
}
export function takePinReset() {
  const wanted = resetWanted;
  resetWanted = false;
  return wanted;
}

/** Once the profile exists, steps 1–2 are done: leave "Finish setting up" under step 3 as its way back. */
export function goToStep3() {
  router.dismissAll();
  router.replace('/resume');
  router.push('/account-type');
}

/** Leave setup: the guard swaps the setup group for Home. */
export function finishSetup() {
  resetDraft();
  setNeedsAccount(false);
}
