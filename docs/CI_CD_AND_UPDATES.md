# CI/CD and updates

## Workflows (`.github/workflows`)

| Workflow | Runs on | Does |
| --- | --- | --- |
| `ci.yml` | push / pull request to `master` | install, `pnpm test`, `pnpm typecheck` |
| `build-android-native.yml` | tag `v*`, published release, manual | release APK built on GitHub (no EAS) |
| `build-ios-native.yml` | tag `v*`, published release, manual | iOS build on a macOS runner |
| `auto-update.yml` | manual only | publishes an EAS over-the-air update to a channel |

`auto-update.yml` used to publish on every push to `master`. That trigger is
paused while the app is being rebuilt, so half-finished screens never reach
installed apps. Put the `push:` trigger back (see git history) after the first
release of the new app.

The `staging` branch has no CI: run `pnpm lint && pnpm typecheck && pnpm test`
before pushing (the pre-commit hook only runs Biome on staged files).

## Over-the-air updates

`expo-updates` checks on launch (`checkAutomatically: ON_LOAD`, waits up to
5 s, channel `production`) and applies updates on the next start.

`runtimeVersion` uses the `fingerprint` policy: it is a hash of the native
project (native modules, config plugins, permissions). An update only reaches
binaries with the same fingerprint, so JS that needs a new native module can
never be delivered to an app that lacks it.

| Change | Ship as |
| --- | --- |
| JS / UI only, same native modules | OTA update: `pnpm update:prod` or run `auto-update.yml` |
| Native module, plugin, permission or SDK change | New binary: bump the version, tag, let the build workflows run |

## Versions and releases

Semantic versioning, kept in sync in `package.json` and `app.json`.
`pnpm release [patch|minor|major]` bumps both, commits
`chore(release): vX.Y.Z`, tags `vX.Y.Z` and pushes, which starts the native
build workflows.

## EAS

The project ID is in `app.json` (`extra.eas.projectId`, updates URL).
Profiles in `eas.json`: `development` (dev client), `preview` (internal APK,
channel `preview`), `production` (app bundle) and `production-apk`. Local
commands: `pnpm build:android`, `pnpm build:ios`, `pnpm update:preview`.

## Dev vs production identity

`app.config.js` wraps `app.json` and switches on `APP_VARIANT`. With
`APP_VARIANT=development` the app becomes **CashBook Dev**
(`com.nteddy.cashbook.dev`, scheme `cashbook-dev`, update channel
`development`); without it, the production identity (`com.nteddy.cashbook`)
is used. The `development` EAS profile and the local `pnpm android` /
`pnpm ios` scripts set the variable automatically.

Because Android keys app data by package, the two builds install side by
side and never share SecureStore prefs, biometric PINs, or sign-in state —
use the dev build for testing and the release build for real data. Preview
and production profiles keep the production identity.
