# GitHub Actions CI/CD, Multi-Platform Mobile Builds & Auto-Updates

This guide explains how the CI/CD pipeline, mobile builds (Android & iOS), and Over-The-Air (OTA) auto-updates work for the Cashbook mobile app.

---

## 1. Quick Setup: Expo & GitHub Secrets

### Step 1: Create or Log in to Expo
1. Go to [expo.dev](https://expo.dev) and log in (or sign up for a free account).
2. Create an Expo Access Token:
   - Navigate to [Account Settings > Access Tokens](https://expo.dev/settings/access-tokens).
   - Click **Create Token**, give it a name (e.g. `github-actions-cashbook`), and copy the generated token.

### Step 2: Link Expo Project ID
In your local terminal inside `frontend`:
```bash
npx eas-cli init
```
This will configure your Expo project and assign a `projectId`.
Ensure `app.json` contains your real `projectId`:
```json
"updates": {
  "url": "https://u.expo.dev/<YOUR_PROJECT_ID>",
  "enabled": true,
  "checkAutomatically": "ON_LOAD",
  "fallbackToCacheTimeout": 0
},
"extra": {
  "eas": {
    "projectId": "<YOUR_PROJECT_ID>"
  }
}
```

### Step 3: Add `EXPO_TOKEN` to GitHub Secrets
1. Go to your GitHub repository: `https://github.com/N-Teddy/cashbook-mobile/settings/secrets/actions`
2. Click **New repository secret**.
3. Name: `EXPO_TOKEN`
4. Value: Paste the token you generated in Step 1.
5. Click **Add secret**.

---

## 2. GitHub Actions Workflows

The repository includes 4 specialized GitHub Actions workflows:

### 1. `ci.yml` (Continuous Integration)
- **When it runs**: Automatically on pull requests and pushes to `master`.
- **What it does**:
  - Installs dependencies using `pnpm` (cached for speed).
  - Runs unit tests (`pnpm test`).
  - Runs TypeScript type checking (`pnpm typecheck`).

### 2. `auto-update.yml` (Over-The-Air Auto Updates)
- **When it runs**:
  - Automatically whenever you push to `master` modifying `src/**`, `assets/**`, or `app.json`.
  - Can also be triggered manually via the **Run workflow** button in GitHub Actions tab (select `production` or `preview` channel).
- **How it works**:
  - Runs `eas update --branch production --message "..."`.
  - When users open the app on Android or iOS, `expo-updates` checks for updates in the background and applies new code and assets automatically.
  - **No app store resubmission or manual APK reinstall required!**

### 3. `eas-build.yml` (Cross-Platform Cloud Builds)
- **When it runs**:
  - Manually via GitHub Actions UI (**Run workflow**): choose platform (`all`, `android`, or `ios`) and profile (`preview`, `production`, `production-apk`).
  - Automatically when you push a version tag (e.g., `git tag v1.0.0 && git push origin v1.0.0`).
- **Outputs**:
  - **Android**: Standalone installable `.apk` (for `preview` and `production-apk`) or Google Play `.aab` (for `production`).
  - **iOS**: Simulator build or `.ipa` ready for TestFlight / App Store.

### 4. `build-android-native.yml` (Free Native Android Runner)
- **When it runs**:
  - Manually via GitHub Actions UI.
  - Automatically on tag push (`v*`).
- **What it does**:
  - Runs on GitHub's free `ubuntu-latest` runner (does not consume Expo EAS build credits).
  - Generates the Android project and compiles release `.apk` via Gradle.
  - Uploads the `.apk` as an action artifact (downloadable directly from the GitHub run summary).
  - Automatically creates a GitHub Release and attaches the `.apk` when triggered by a tag.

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
