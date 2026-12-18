import { currentLang } from '@/i18n';
import { translate } from '@/i18n/translate';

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
};

let hooks: SessionHooks = {
  credentials: () => ({}),
  refresh: async () => false,
  onLocked: () => {},
};
export function setSessionHooks(next: SessionHooks) {
  hooks = next;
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

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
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

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') throw e;
    throw new ApiError(0, 'ERR_NETWORK', translate(lang, 'errors.network'));
  }

  const json = await res.json().catch(() => null);

  // Expired or rejected access token: refresh once, then replay. Other 401s (wrong PIN, wrong code) are answers.
  if (
    res.status === 401 &&
    auth &&
    !retried &&
    TOKEN_ERRORS.has(json?.errorCode) &&
    (await hooks.refresh())
  ) {
    return request<T>(path, { ...options, retried: true });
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
  return {
    data: json.data as T,
    message: json.message,
    silent: json.silent ?? true,
    successCode: json.successCode,
    meta: json.meta,
  };
}
