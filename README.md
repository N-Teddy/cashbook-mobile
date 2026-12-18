# Cashbook mobile

The Cashbook app for Android and iOS: Expo SDK 57, React Native, expo-router.
Screens follow `../cashbook-design`; data comes from the NestJS API in `../api`.

- [docs/architecture.md](docs/architecture.md): how the app is built (routes, session, API, feedback, theme)
- [docs/decisions.md](docs/decisions.md): product decisions (online only, languages, sign-in)
- [docs/CI_CD_AND_UPDATES.md](docs/CI_CD_AND_UPDATES.md): workflows, OTA updates, releases

## Requirements

- Node 22 and pnpm
- JDK 17 and the Android SDK (platform 36, NDK 27.1) for Android builds
- The API running locally on port 4000 (see `../api`)
- An Android phone with USB debugging, or an emulator

The app uses native modules, so it runs as a **development build**, not in Expo Go.

## First run

```bash
pnpm install
cp .env.example .env
pnpm android                # builds, installs and starts the debug app
```

`.env`:

```
EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1
EXPO_PUBLIC_ENV=development
```

On a USB phone, `localhost` reaches your computer through `adb reverse`
(Metro on 8081, API on 4000). `pnpm android` sets both up.

## Every day

```bash
pnpm start          # Metro only, when the app is already installed
pnpm reverse        # after replugging the phone
```

Rebuild with `pnpm android` only after adding or removing a native module or
changing `app.json` plugins or permissions.

## Checks

```bash
pnpm lint           # Biome
pnpm typecheck      # TypeScript
pnpm test           # Vitest
pnpm api:types      # regenerate src/api/schema.d.ts from the running API
```

Commits run Biome on staged files.
