import { currentLang } from '@/i18n';
import { type Lang, type TKey, translate } from '@/i18n/translate';

/** Base URL including /api/v1, from .env (EXPO_PUBLIC_API_URL). */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1').replace(
  /\/$/,
  '',
);

/** A successful call, with the envelope's extras next to the data. */
export type ApiResult<T> = {
  data: T;
  /** Translated, user-facing message; show it unless `silent`. */
  message?: string;
  silent: boolean;
  successCode?: string;
  meta?: Record<string, unknown>;
};

/** Every failure, whether from the API, the network or a malformed reply. */
export class ApiError extends Error {
  constructor(
    /** HTTP status; 0 when the request never got an answer. */
    readonly status: number,
    /** API errorCode (e.g. ERR_PROFILE_LOCKED), or ERR_NETWORK / ERR_UNKNOWN from the app. */
    readonly code: string,
    message: string,
    /** Validation errors grouped by field: { email: ['email must be an email'] }. */
    readonly fields: Record<string, string[]> = {},
    /** A read that got no answer: the screen says so in place and the pill says why, so no toast. */
    readonly read = false,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Credentials the session provides for each request. */
export type Credentials = {
  accessToken?: string | null;
  profileId?: string | null;
  unlockToken?: string | null;
};

/** How the client reaches the session without importing it (src/session registers these). */
export type SessionHooks = {
  credentials: () => Credentials;
  /** Get a new access token; resolves false when the user must sign in again. */
  refresh: () => Promise<boolean>;
  /** The API answered 423: the active profile needs its PIN. */
  onLocked: () => void;
  /** The profile was opened without a connection: get its unlock token now; false when the PIN must be asked. */
  unlockAgain: () => Promise<boolean>;
};

let hooks: SessionHooks = {
  credentials: () => ({}),
  refresh: async () => false,
  onLocked: () => {},
  unlockAgain: async () => false,
};
export function setSessionHooks(next: SessionHooks) {
  hooks = next;
}

/**
 * Last answers of GET calls, kept on the device so the app can still be read while the API is out
 * of reach (docs/decisions.md row 1; src/lib/offline.ts registers the store). Writes stay online only.
 */
export type AnswerCache = {
  get: (key: string) => string | null;
  set: (key: string, value: string) => void;
  clear: () => void;
};
let cache: AnswerCache | null = null;
export function setAnswerCache(next: AnswerCache | null) {
  cache = next;
}
/** At sign-out: the saved answers belong to the user who leaves. */
export const clearAnswers = () => cache?.clear();

/**
 * Whether the last request got an answer, and whether a saved answer was shown since it did not:
 * the app says so instead of leaving old or empty numbers to pass for the truth.
 */
let reachable = true;
let stale = false;
const reachListeners = new Set<() => void>();
export const isReachable = () => reachable;
export const isStale = () => stale;
export function watchReachable(listener: () => void) {
  reachListeners.add(listener);
  return () => reachListeners.delete(listener);
}
function setReachable(value: boolean, saved = false) {
  if (reachable === value && stale === saved) return;
  reachable = value;
  stale = saved;
  for (const l of reachListeners) l();
}

/** GET calls still waiting for their answer: the app draws a thin line while there are some. */
let loading = 0;
const loadListeners = new Set<() => void>();
export const isLoading = () => loading > 0;
export function watchLoading(listener: () => void) {
  loadListeners.add(listener);
  return () => loadListeners.delete(listener);
}
function track(change: 1 | -1) {
  const was = loading > 0;
  loading += change;
  if (was !== loading > 0) for (const l of loadListeners) l();
}

/** 401 codes that mean the access token itself is bad (JwtAuthGuard), so a refresh can help. */
const TOKEN_ERRORS = new Set([
  'ERR_UNAUTHORIZED',
  'ERR_AUTH_TOKEN_EXPIRED',
  'ERR_AUTH_SESSION_INVALID',
]);

type Query = Record<string, string | number | boolean | null | undefined | (string | number)[]>;

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** JSON body, or FormData for uploads (multipart). */
  body?: unknown;
  query?: Query;
  /** Send Authorization / X-Profile-* headers (default true). */
  auth?: boolean;
  signal?: AbortSignal;
  /** Extra headers, e.g. X-Profile-Id for a profile that is not active yet. */
  headers?: Record<string, string>;
  /** Internal: set on the single retry after a token refresh. */
  retried?: boolean;
  /** Internal: set on the single retry after an offline unlock got its token. */
  reunlocked?: boolean;
};

export function buildUrl(path: string, query?: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value == null) continue;
    for (const v of Array.isArray(value) ? value : [value]) params.append(key, String(v));
  }
  const qs = params.toString();
  return `${API_URL}${path.startsWith('/') ? path : `/${path}`}${qs ? `?${qs}` : ''}`;
}

/** class-validator messages start with the property path: "email must be an email". */
export function groupFields(messages: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!Array.isArray(messages)) return out;
  for (const m of messages) {
    if (typeof m !== 'string') continue;
    const field = m.split(' ')[0];
    out[field] = [...(out[field] ?? []), m];
  }
  return out;
}

/**
 * Built-in categories and tags (no owner) are stored by the API under their English names:
 * show them in the app's language wherever an answer carries one.
 */
function localizeDefaults(value: unknown, lang: Lang) {
  if (!value || typeof value !== 'object') return;
  const o = value as Record<string, unknown>;
  if (typeof o.slug === 'string' && typeof o.name === 'string' && !o.profileId) {
    const key = `labels.builtIn.${o.slug}` as TKey;
    // Only an untouched default: translate() answers the key itself when there is no such default.
    if (translate('en', key) === o.name) o.name = translate(lang, key);
  }
  for (const child of Object.values(o)) localizeDefaults(child, lang);
}

function savedAnswer<T>(key: string): ApiResult<T> | null {
  try {
    return JSON.parse(cache?.get(key) ?? 'null');
  } catch {
    return null; // an unreadable entry counts as none
  }
}

/**
 * The last answer saved for a GET of the open profile, at once: a screen opens on it while the
 * fresh one is on its way.
 */
export function peek<T>(path: string, query?: Query): T | undefined {
  const profileId = hooks.credentials().profileId ?? '';
  return savedAnswer<T>(`${profileId}|${currentLang()}|${buildUrl(path, query)}`)?.data;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  if (options.method && options.method !== 'GET') return send<T>(path, options);
  track(1);
  try {
    return await send<T>(path, options);
  } finally {
    track(-1);
  }
}

async function send<T>(path: string, options: RequestOptions): Promise<ApiResult<T>> {
  const { method = 'GET', body, query, auth = true, signal, retried, headers: extra } = options;
  const lang = currentLang();
  const headers: Record<string, string> = { Accept: 'application/json', 'Accept-Language': lang };
  if (auth) {
    const c = hooks.credentials();
    if (c.accessToken) headers.Authorization = `Bearer ${c.accessToken}`;
    if (c.profileId) headers['X-Profile-Id'] = c.profileId;
    if (c.unlockToken) headers['X-Profile-Unlock'] = c.unlockToken;
  }
  Object.assign(headers, extra);
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  const url = buildUrl(path, query);
  // A saved answer is per profile and language: the same URL answers differently for each.
  const saveAs = method === 'GET' ? `${headers['X-Profile-Id'] ?? ''}|${lang}|${url}` : null;
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') throw e;
    const saved = saveAs ? savedAnswer<T>(saveAs) : null;
    setReachable(false, stale || !!saved);
    if (saved) return saved;
    throw new ApiError(0, 'ERR_NETWORK', translate(lang, 'errors.network'), {}, !!saveAs);
  }
  setReachable(true);

  const json = await res.json().catch(() => null);

  // Expired or rejected access token: refresh once, then replay. Other 401s (wrong PIN, wrong code) are answers.
  if (
    res.status === 401 &&
    auth &&
    !retried &&
    TOKEN_ERRORS.has(json?.errorCode) &&
    (await hooks.refresh())
  ) {
    return send<T>(path, { ...options, retried: true });
  }
  // A profile opened without a connection has no unlock token yet: get it, then replay.
  if (res.status === 423 && auth && !options.reunlocked && (await hooks.unlockAgain())) {
    return send<T>(path, { ...options, reunlocked: true });
  }
  if (res.status === 423) hooks.onLocked();

  if (!json || typeof json !== 'object') {
    throw new ApiError(res.status, 'ERR_UNKNOWN', translate(lang, 'errors.unknown'));
  }
  if (!res.ok || json.success === false) {
    throw new ApiError(
      json.statusCode ?? res.status,
      json.errorCode ?? 'ERR_UNKNOWN',
      json.message ?? translate(lang, 'errors.unknown'),
      groupFields(json.details?.fields),
    );
  }
  if (lang !== 'en') localizeDefaults(json.data, lang);
  const result: ApiResult<T> = {
    data: json.data as T,
    message: json.message,
    silent: json.silent ?? true,
    successCode: json.successCode,
    meta: json.meta,
  };
  if (saveAs) cache?.set(saveAs, JSON.stringify(result));
  return result;
}
