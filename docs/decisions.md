# Decisions

Choices made before the reimplementation. Change them here when they change.

| # | Decision | Date | Consequence |
|---|----------|------|-------------|
| 1 | **Online only.** The app reads and writes through the API; nothing is stored for offline use. | 2026-12-18 | No local database or sync queue. When the network is down, screens show the error and let the user retry. |
| 2 | **Google sign-in is postponed.** | 2026-12-18 | The API's `POST /auth/google` (expects a Google `idToken`) stays unused. No Google sign-in library is installed; the Google button in the design is left out until this changes. |
| 3 | **The app has its own French and English strings.** The API already translates its messages from `Accept-Language`; the app translates its own labels and sends the chosen language on every request. | 2026-12-18 | See `src/i18n/`. |
