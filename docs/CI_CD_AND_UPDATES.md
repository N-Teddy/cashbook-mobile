# GitHub Actions CI/CD, Multi-Platform Mobile Builds & Auto-Updates

This guide explains how the CI/CD pipeline, mobile builds (Android & iOS), and Over-The-Air (OTA) auto-updates work for the Cashbook mobile app.

---

## 1. Do You Need an Expo Project ID?

- **For Building Mobile Apps on GitHub Actions (Android & iOS): NO.**
  Both Android and iOS builds run 100% on GitHub's free runners (`ubuntu-latest` with Gradle, and `macos-14` with Xcode). You do **NOT** need an Expo account, Expo Project ID, or `EXPO_TOKEN` for building and distributing the apps.
- **For Over-The-Air (OTA) Auto-Updates: YES.**
  If you want installed apps to silently download JavaScript updates in the background without users downloading a new APK or app release, Expo's cloud CDN (`u.expo.dev/<projectId>`) is used to host those JS update bundles. Only this feature requires an Expo account and Project ID.

---

## 2. GitHub Actions Workflows

The repository includes specialized GitHub Actions workflows in `.github/workflows/`:

### 1. `ci.yml` (Continuous Integration)
- **When it runs**: Automatically on pull requests and pushes to `master`.
- **What it does**:
  - Installs dependencies using `pnpm` (cached for speed).
  - Runs unit tests (`pnpm test`).
  - Runs TypeScript type checking (`pnpm typecheck`).

### 2. `build-android-native.yml` (Native Android Build on GitHub)
- **When it runs**:
  - Manually via GitHub Actions UI (**Run workflow**).
  - Automatically on tag push (`v*`).
- **Where it runs**: 100% on GitHub's free `ubuntu-latest` runner (no EAS credits used).
- **What it does**:
  - Sets up Java 17 and Android SDK.
  - Generates the Android project and compiles release `.apk` via Gradle.
  - Uploads the `.apk` as an action artifact (downloadable directly from the GitHub run summary).
  - Automatically attaches the `.apk` to the GitHub Release when triggered by a version tag.

### 3. `build-ios-native.yml` (Native iOS Build on GitHub)
- **When it runs**:
  - Manually via GitHub Actions UI (**Run workflow**): choose `simulator` (zipped `.app`) or `device-unsigned` (`.ipa`).
  - Automatically on tag push (`v*`).
- **Where it runs**: 100% on GitHub's `macos-14` runner with Xcode (no EAS credits used).
- **What it does**:
  - Sets up Node.js, PNPM, and CocoaPods.
  - Generates iOS native project via `expo prebuild`.
  - Compiles the iOS project using `xcodebuild`.
  - Packages and uploads the build artifact and attaches it to the GitHub Release.

### 4. `auto-update.yml` (Over-The-Air Auto Updates - Optional)
- **When it runs**: Push to `master` modifying `src/**` or manual trigger.
- **How it works**: Uses `eas update` to publish JS bundle updates over the air. (Requires Expo Project ID & `EXPO_TOKEN`).

---

## 3. How Over-The-Air (OTA) Auto-Updates Work

`expo-updates` is configured with:
```json
"checkAutomatically": "ON_LOAD",
"fallbackToCacheTimeout": 0
```
- **Fast Startup**: On launch, the app starts instantly with the cached bundle while checking Expo servers in the background for new updates.
- **Auto-Installation**: When a new update is found, it downloads quietly in the background and activates the next time the app is launched or resumed.
- **Runtime Version Protection**: Updates are safely restricted to matching native binary versions (`policy: "appVersion"`). If a future update introduces new native libraries requiring a new native binary, older app versions will not crash on unsupported native code.

---

## 4. Local CLI Commands

You can also run builds and updates directly from your terminal:

```bash
# Publish an OTA update to production
pnpm update:prod

# Publish an OTA update to preview
pnpm update:preview

# Build Android APK via EAS
pnpm build:android

# Build iOS via EAS
pnpm build:ios

# Build both Android and iOS
pnpm build:all
```

---

## 5. Versioning & Release Strategy (`MAJOR.MINOR.PATCH`)

The project follows **Semantic Versioning** (`MAJOR.MINOR.PATCH`, starting at `0.0.0`):

- **PATCH (`0.0.X`)**: Bug fixes, minor UI tweaks, copy corrections.
- **MINOR (`0.X.0`)**: New features, new screens, backwards-compatible improvements.
- **MAJOR (`X.0.0`)**: Major redesign, breaking changes, or initial general release.

### When to Push an Over-The-Air (OTA) Update vs Build a New Native Binary

| Scenario | Update Type | What to Do |
|---|---|---|
| **Small fix / UI tweak / Bug fix** (No new native modules) | **OTA Update** | Push JS changes to `master` (or run `pnpm update:prod`). Users receive the update instantly on their next launch without downloading a new APK. |
| **New Native Library / Permissions / Version bump** | **Native Build** (New APK / IPA) | 1. Bump version in `app.json` & `package.json`<br>2. Commit & push a tag (e.g. `v0.1.0`)<br>3. GitHub Actions builds the new release APK automatically. |

### Automated Release Wizard (`pnpm release`)

The easiest way to release is with the built-in wizard:

```bash
pnpm release
```

This interactive script:
1. Detects your current version (`package.json` & `app.json`).
2. Prompts you to pick:
   - `[1] patch` (e.g. `0.0.0` ➔ `0.0.1`)
   - `[2] minor` (e.g. `0.0.0` ➔ `0.1.0`)
   - `[3] major` (e.g. `0.0.0` ➔ `1.0.0`)
   - `[4] custom` (enter a custom SemVer)
3. Synchronizes both `package.json` and `app.json`.
4. Creates a Git commit (`chore(release): vX.Y.Z`).
5. Creates a Git tag (`vX.Y.Z`).
6. Pushes the branch and tag to GitHub.
7. Automatically triggers GitHub Actions to build the release Android APK!

You can also run it directly in non-interactive mode:
```bash
pnpm release patch
pnpm release minor
pnpm release major
```

