# Architecture

How the app is put together, for anyone building screens on top of it.
Screens follow `../cashbook-design`; data comes from the NestJS API (`../api`).
Product decisions are in [decisions.md](decisions.md).

## Stack

Expo SDK 57 (development build, not Expo Go), React Native 0.86, React 19,
expo-router 57 (file routes in `src/app`), TypeScript, Biome, Vitest.
The app is online only: there is no local database or offline queue.

## Folders

| Path | What lives there |
| --- | --- |
| `src/app/` | Routes. Groups: `(auth)`, `(setup)`, `(app)`, plus `unlock` and the dev-only `kit`. |
| `src/session/` | Signed-in state, persistence, token refresh, PIN lock. |
| `src/api/` | HTTP client (`client.ts`), typed endpoints (`index.ts`), generated `schema.d.ts`. |
| `src/features/` | Code shared by the screens of one flow (e.g. `auth`: validation rules, code screen, resend timer). |
| `src/feedback/` | Toasts and form submission (`useSubmit`). |
| `src/components/ui/` | Base components from the design (buttons, fields, rows, sheets, PIN pad...). |
| `src/components/` | `Icon` (52 design icons), `Logo`. |
| `src/art/` | Design illustrations: SVG scenes, account and fund artwork. |
| `src/theme/` | Light/night palettes, spacing, type scale, Plus Jakarta Sans. |
| `src/i18n/` | English/French app strings. |
| `src/lib/` | Formatting (money, dates), amount input, device features, preferences. |
| `src/__tests__/` | Vitest unit tests. |

## Navigation and guards

`src/app/_layout.tsx` loads fonts (the splash stays up until then) and renders
one `Stack.Protected` per session status, so exactly one group is reachable:

| Status | Reachable | When |
| --- | --- | --- |
| `signedOut` | `(auth)` | no refresh token |
| `needsProfile` | `(setup)` | signed in, no active profile |
| `locked` | `unlock` | active profile has a PIN that has not been entered, or the API answered 423 |
| `ready` | `(app)` | signed in and unlocked |

A guarded route cannot be opened, not even by deep link. Changing the session
(`signIn`, `selectProfile`, `unlock`, `signOut`) is enough to move between
groups; screens never navigate across groups themselves.

`/kit` (dev builds only, `cashbook://kit`) shows every base component plus live
checks for the API, toasts, formatters and device features.

## Session (`src/session`)

- Stored in SecureStore as one item: access token, refresh token, active
  profile and whether it has a PIN. Read synchronously at start-up, so the
  first frame is already on the right group.
- The unlock token from `verify-pin` stays in memory only: a PIN-protected
  profile asks for its PIN every time the app starts.
- `useSession()` returns `{ session, status }` and re-renders on change.
  `getSession()` reads it outside React.

## Talking to the API

Base URL: `EXPO_PUBLIC_API_URL` in `.env` (for a phone on USB:
`http://localhost:4000/api/v1` with `adb reverse tcp:4000 tcp:4000`).

```ts
import { api } from '@/api';

const { data, message, silent, meta } = await api.get('/accounts/{id}', { params: { id } });
await api.post('/accounts', { body: { name: 'Cash', type: 'cash', currency: 'XAF' } });
await api.post('/people/{id}/image', { params: { id }, body: photoForm(photo) });
```

- Paths, path params, query and body are type-checked against the API's
  OpenAPI document. After an API change run `pnpm api:types` (API running)
  and commit `src/api/schema.d.ts`.
- The OpenAPI document has no response schemas, so the type of `data` comes
  from the `ApiResponses` map in `src/api/index.ts`. Add an entry when you
  first use an endpoint; unlisted endpoints return `unknown`.
- Every request sends `Accept-Language` (the app language; the API translates
  its messages) and, unless `auth: false`, `Authorization`, `X-Profile-Id`
  and `X-Profile-Unlock`.
- A 401 triggers one token refresh and a replay (concurrent 401s share one
  refresh). A rejected refresh token signs out; a network error does not.
- A 423 locks the profile and the guard shows the PIN screen.
- Failures are `ApiError { status, code, message, fields }`: `code` is the
  API `errorCode` or `ERR_NETWORK` / `ERR_UNKNOWN`; `fields` groups
  validation errors by property.

## Feedback (`src/feedback`)

```ts
const { submit, busy, fieldError } = useSubmit();
const r = await submit(() => api.post('/accounts', { body }));
if (r.ok) router.back();
// <TextField error={fieldError('name')} />  <Button loading={busy} />
```

- Success: the API `message` is shown as a toast unless the response is
  `silent`. The design's full success screens (e.g. "Account created") stay
  screen-level.
- Failure: the translated API message as an error toast (none for a locked
  profile), and "Check this field." under each field the API rejected.
- `showToast(text, kind)` for anything else.

## Strings, formatting, theme

- `const { t, lang } = useI18n()`; keys live in `src/i18n/en.ts` (source)
  and `fr.ts`, which must have the same keys (type-checked). The API
  translates its own messages; the app only translates its UI.
- `formatMoney(value, currency, lang, { hidden, signed, decimals })` gives
  "125,000 XAF" / "125 000 XAF". API amounts are decimals that may arrive as
  strings. `formatDate(value, lang, 'short' | 'medium' | 'full' | 'time')`.
- `const { colors } = useTheme()`; spacing and type come from
  `src/theme/tokens.ts`; use `AppText` variants rather than raw font sizes.
  Appearance (system/light/night) and language are user preferences
  persisted in SecureStore.

## Device features (`src/lib/device.ts`)

- Biometric unlock: the API only accepts the PIN, so `rememberPin()` keeps it
  in the keystore behind the OS biometric prompt and `recallPin()` returns
  it for `verify-pin`. `forgetPin()` on sign-out or PIN change.
- `pickContact()` returns `{ name, phone }` to prefill a person.
- `pickPhoto('library' | 'camera', { square })` and `photoForm()` for uploads.

## Known pitfalls

- **"property is not writable" / "main has not been registered" at start-up**
  means two copies of `react-native` ended up in the bundle (pnpm peer
  variants after adding a package). Run `pnpm dedupe`, then restart Metro
  with `--clear`.
- `expo` is held at 57.0.19: `patches/expo-modules-jsi@57.0.7.patch` (iOS
  Swift 6 CI fix) targets that version, and a newer `expo` leaves the patch
  unused, which makes `pnpm install` fail.
- Adding or removing a native module changes the runtime fingerprint: rebuild
  the app (`pnpm android`), since JS updates alone will not load it.
