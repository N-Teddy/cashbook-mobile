# Cashbook Frontend Architecture

## 1. Architectural Philosophy & Scope

The Cashbook frontend is a production-grade Expo / React Native application built on strict separation of concerns, high-reliability networking, robust security, and financial decimal precision.

### Key Tenets
1. **Online-Only Architecture (Initial Phase)**: State is synchronized directly with the NestJS backend using TanStack Query. No offline persistence, SQLite, or background synchronization engines are used at this stage.
2. **Strict Layering & UI/Logic Separation**:
   - UI components and screens MUST NEVER directly import `axios`, `apiClient`, `tokenManager`, `AuthStorage`, or `QueryClient`.
   - UI components interact strictly with **Custom Hooks** (e.g., `useAccounts`, `useTransactions`) or **View Models** (e.g., `useAccountsViewModel`, `useTransactionsViewModel`).
   - Mutations, caching, retries, and invalidations are strictly encapsulated within hooks and view models.
3. **Arbitrary-Precision Financial Math**: Floating-point numbers (`0.1 + 0.2 = 0.30000000000000004`) are strictly banned for ledger calculations. All calculations leverage `decimal.js` via `src/utils/decimal.ts`.
4. **Resilient Token Management**: JWT access and refresh tokens are stored securely with in-memory caching and a concurrency-safe single-flight refresh mutex that prevents token reuse session revocation.

---

## 2. Directory Structure

```
frontend/
├── app/                         # Expo Router screens (routing entrypoints only)
│   ├── _layout.tsx              # Root layout wrapping AppProvider
│   ├── +not-found.tsx
│   ├── (auth)/                  # Auth route group
│   └── (tabs)/                  # Main tabs
├── docs/                        # Engineering architecture & integration guides
│   ├── frontend-architecture.md # Core frontend architecture documentation
│   └── backend-integration.md   # Backend REST contract & header integration
├── src/
│   ├── api/                     # Central HTTP infrastructure
│   │   ├── client/
│   │   │   ├── api-client.ts       # Central Axios instance
│   │   │   ├── error-normalizer.ts # Error transformer returning AppError
│   │   │   ├── idempotency.ts      # UUID v4 generator & header constants
│   │   │   └── interceptors.ts     # Request/Response interceptors & retry queue
│   │   └── types/
│   │       ├── error.types.ts      # Normalized AppError & Backend error payloads
│   │       └── response.types.ts   # Envelope ApiResponseEnvelope<T>
│   ├── auth/                    # Core auth management
│   │   ├── auth-storage.ts         # Secure cross-platform token storage
│   │   ├── auth-types.ts           # Token, user, and session payload interfaces
│   │   └── token-manager.ts        # In-memory cache + single-flight refresh mutex
│   ├── config/                  # App environment & query configurations
│   │   ├── env.config.ts           # Typed environment variables
│   │   └── query.config.ts         # TanStack QueryClient configuration
│   ├── constants/               # Universal constants
│   │   ├── query-keys.ts           # Hierarchical query key factory
│   │   └── response-codes.ts       # Backend numeric response and error codes
│   ├── features/                # Domain modules
│   │   ├── accounts/               # Accounts feature
│   │   ├── auth/                   # Authentication & user profile feature
│   │   ├── categories/             # Income & expense categories
│   │   ├── collections/            # Project / trip / event collections
│   │   ├── dashboard/              # Aggregated dashboard metrics
│   │   ├── funds/                  # Logical budget allocations & envelopes
│   │   ├── people/                 # Debt, lending, borrowing, and gift tracking
│   │   ├── places/                 # Geolocation & physical merchants
│   │   ├── profiles/               # Multi-profile management (Personal, Business, etc.)
│   │   ├── reference/              # ISO currencies, countries, and world regions
│   │   ├── reports/                # Multi-dimensional analytics & summaries
│   │   ├── shared-funds/           # Collaborative group funds & contributions
│   │   ├── tags/                   # Transaction label tags
│   │   └── templates/              # Recurring transaction templates
│   ├── hooks/                   # Global cross-cutting hooks (network, etc.)
│   ├── providers/               # Context providers
│   │   ├── app-provider.tsx        # Composed root provider
│   │   ├── auth-provider.tsx       # Auth & active profile state
│   │   └── query-provider.tsx      # TanStack QueryClient + NetInfo sync
│   ├── types/                   # Global contracts & enum definitions
│   │   ├── common.types.ts
│   │   └── enums.ts
│   └── utils/                   # Shared pure utilities
│       ├── currency.ts             # Minor unit decimal lookup & formatting
│       ├── date.ts                 # Safe ISO date formatting
│       ├── decimal.ts              # Decimal.js arithmetic & comparisons
│       ├── logger.ts               # Structured logger with sensitive data sanitization
│       └── upload.ts               # React Native multipart FormData helper
└── vitest.config.mts            # Unit testing configuration
```

---

## 3. Dependency Direction & Layer Responsibilities

```mermaid
graph TD
    UI[UI Screens & Components] --> VM[Domain View Models]
    VM --> Hooks[Domain Custom Hooks]
    UI --> Hooks
    Hooks --> API[Domain API Services]
    Hooks --> QK[Query Keys Factory]
    API --> Client[Central API Client]
    Client --> Interceptors[Interceptors & Mutex]
    Interceptors --> TM[TokenManager]
    TM --> Storage[AuthStorage / Expo SecureStore]
    Interceptors --> ErrNorm[Error Normalizer]
```

### Layer Rules
1. **API Layer (`src/features/*/api/*.api.ts`)**:
   - Pure async functions mapping to endpoints using `apiClient`.
   - Never manage React state or TanStack Query state.
   - Return unwrapped response data (`Promise<T>`).
2. **Hook Layer (`src/features/*/hooks/use-*.ts`)**:
   - Encapsulate `useQuery`, `useMutation`, and `useInfiniteQuery`.
   - Consume standardized keys from `queryKeys`.
   - Handle cache invalidation on mutation success.
3. **View Model Layer (`src/features/*/logic/*.view-model.ts`)**:
   - Optional orchestration layer combining multiple domain hooks, derived calculations, and filtered states for UI screens.
   - Formats data (using `formatCurrency`, `toDecimal`) ready for view consumption.
4. **Validation Schemas (`src/features/*/validation/*.schemas.ts`)**:
   - Zod validation schemas matching backend DTO requirements.
   - Used for validating form inputs before submitting requests.

---

## 4. Provider Composition Hierarchy

The application providers are structured hierarchically in `src/providers/app-provider.tsx` and mounted in `app/_layout.tsx`:

```tsx
<AppProvider>
  <QueryProvider>      {/* TanStack QueryClientProvider & NetInfo listener */}
    <AuthProvider>     {/* Token hydration, session lifecycle, profile state */}
      <Slot />         {/* Expo Router Navigation Stack */}
    </AuthProvider>
  </QueryProvider>
</AppProvider>
```

### `QueryProvider`
- Mounts TanStack Query's `QueryClientProvider`.
- Links `@react-native-community/netinfo` with TanStack Query's `onlineManager` so queries pause/resume based on device connectivity.

### `AuthProvider`
- Hydrates credentials on app startup via `tokenManager.initialize()`.
- Exposes `useAuth()` hook containing `user`, `activeProfile`, `isAuthenticated`, `isLoading`, `signIn()`, `signOut()`, and `switchProfile()`.
- Listens to `tokenManager.onSessionExpired` to reset state automatically on session termination.

---

## 5. Token Management & Security Storage Policy

### Hardware-Backed Secure Storage (`AuthStorage`)
- **Native iOS & Android**: Tokens (`accessToken`, `refreshToken`, `activeProfileId`) are stored strictly using `expo-secure-store`.
  - On iOS: Encrypted using the iOS Keychain with `kSecAttrAccessibleAfterFirstUnlock`.
  - On Android: Encrypted using Android Keystore and Keyguard-protected AES-256-GCM.
- **Strict Prohibition of `localStorage`**: Web `localStorage` is vulnerable to Cross-Site Scripting (XSS) and stores data in unencrypted plaintext on disk. Tokens are **never** persisted to `localStorage`.
- **Ephemeral In-Memory Fallback**: When hardware-backed secure storage is unavailable (e.g., in headless test environments or unsupported web contexts), tokens exist strictly in an ephemeral in-memory `Map` during the active runtime session and are purged upon reload.

### Token Rotation & Single-Flight Mutex
The backend uses short-lived JWT access tokens (15m) and sliding-window refresh tokens (7d). If a revoked refresh token is presented, the backend treats it as a security breach and revokes all active sessions for the user.

#### Concurrency Challenge
If multiple requests encounter 401s simultaneously, multiple refresh requests would execute concurrently, which risks refresh token reuse detection and revokes the user's session.

#### The Solution: Single-Flight Mutex (`TokenManager`)
```mermaid
sequenceDiagram
    participant Req1 as Request 1 (401)
    participant Req2 as Request 2 (401)
    participant TM as TokenManager
    participant BE as Backend /auth/refresh

    Req1->>TM: refreshTokenSingleFlight()
    Note over TM: Acquires mutex lock<br/>Creates refreshPromise
    Req2->>TM: refreshTokenSingleFlight()
    Note over TM: Awaits existing refreshPromise
    TM->>BE: POST /auth/refresh (oldRefreshToken)
    BE-->>TM: 200 OK (newTokens)
    Note over TM: Saves newTokens to secure store<br/>Releases mutex lock
    TM-->>Req1: Resolves newTokens
    TM-->>Req2: Resolves newTokens
    Req1->>BE: Retry with new accessToken
    Req2->>BE: Retry with new accessToken
```

---

## 6. Idempotency & Request Tracing

Mutations that modify financial data (creating transactions, transfers, fund allocation) generate unique RFC4122 v4 UUIDs:
1. `X-Request-ID`: Generated for every outgoing request for end-to-end tracing.
2. `Idempotency-Key`: Generated per mutation lifecycle to prevent duplicate submissions on network retries.

---

## 7. Financial Arithmetic & Decimal Precision

IEEE-754 floating-point operations can cause errors in financial applications (e.g., `0.1 + 0.2 = 0.30000000000000004`).

All financial computations use `decimal.js` encapsulated in `src/utils/decimal.ts`:
```ts
import { add, subtract, multiply, divide, roundTo, areEqual } from '@/utils/decimal';

const total = add(0.1, 0.2); // 0.3 (accurate)
```

Currency formatting (`src/utils/currency.ts`) determines minor units (e.g., `0` for XAF, `2` for USD, `3` for TND) using ISO-4217 specifications.

---

## 8. Error Normalization (`AppError`)

Errors from any source (HTTP 4xx/5xx, timeouts, network disconnects, JavaScript exceptions) are normalized into `AppError`:
```ts
export interface AppError {
  status: number;            // HTTP status code (0 for network errors, 408 for timeouts)
  code: ResponseCodeValue;   // Numeric backend error code (e.g., 5051, 1050)
  messageKey: string;        // Localization translation key
  message: string;           // Human-readable message
  severity: Severity;        // 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL'
  notificationStyle: NotificationStyle; // 'toast' | 'banner' | 'modal'
  details?: unknown;         // Field validation errors or supplementary payload
  hint?: string;             // Actionable remedy for user
  retryAfter?: number;       // Rate limiting retry delay (seconds)
  timestamp: string;         // ISO timestamp
  path?: string;             // Request path
  isNetworkError: boolean;   // True if device is disconnected
  isTimeout: boolean;        // True if request exceeded timeout
  isAuthError: boolean;      // True if 401 Unauthorized
}
```

---

## 9. Dedicated Structured Logging (`react-native-logs`)

Rather than relying on unformatted, blocking `console.log` statements, the application uses **`react-native-logs`** (`src/utils/logger.ts`), a dedicated logging engine for React Native and Expo.

### Key Advantages
1. **Asynchronous Non-Blocking Execution (`async: true`)**:
   Standard `console.log` calls execute synchronously on Hermes / JavaScriptCore, causing UI stutters during heavy logging. `react-native-logs` queues log writes asynchronously.
2. **Pluggable Transports**:
   - In Development: Uses `consoleTransport` to output cleanly formatted, color-coded, timestamped logs to the Metro terminal.
   - In Production / QA: Allows attaching file transports (via `expo-file-system`) to generate persistent on-device diagnostic logs for bug reports, or remote transports (e.g. Sentry / Datadog) without modifying feature code.
3. **Sensitive Field Redaction**:
   All contextual payloads pass through `sanitizeLogData()` before emission. Keys matching `password`, `token`, `pin`, `code`, `secret`, `authorization`, and `refreshtoken` are automatically replaced with `[REDACTED]`.
4. **Environment-Driven Severity Filtering**:
   - In Production: Only `warn` and `error` logs are emitted.
   - In Development: All levels (`debug`, `info`, `warn`, `error`) are streamed.
5. **Namespaced Loggers**:
   Feature modules can spawn isolated loggers using `logger.createNamespace('TRANSACTIONS')` for granular diagnostic filtering.

