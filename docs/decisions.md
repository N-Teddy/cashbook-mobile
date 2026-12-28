# Decisions

Choices made before the reimplementation. Change them here when they change.

| # | Decision | Date | Consequence |
|---|----------|------|-------------|
| 1 | **Writes online, reading from saved answers.** The app writes through the API only. The last answer of each read is kept on the device and shown when the API is out of reach. | 2026-12-28 (was "online only", 2026-12-18) | `src/lib/offline.ts` (`expo-sqlite` key-value store) and `request()` in `src/api/client.ts`. No sync queue: saving without a connection fails with the usual message. The "No connection" pill adds "saved data" while an old answer is on screen. The store is emptied at sign-out. A profile with a PIN cannot be unlocked without a connection (the API checks the PIN). |
| 2 | **Google sign-in is postponed.** | 2026-12-18 | The API's `POST /auth/google` (expects a Google `idToken`) stays unused. No Google sign-in library is installed; the Google button in the design is left out until this changes. |
| 3 | **The app has its own French and English strings.** The API already translates its messages from `Accept-Language`; the app translates its own labels and sends the chosen language on every request. | 2026-12-18 | See `src/i18n/`. |
