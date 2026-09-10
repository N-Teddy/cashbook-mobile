# Cashbook Backend Integration Guide

This document details how the Expo/React Native frontend integrates with the NestJS backend API.

---

## 1. Response & Error Envelopes

### Success Envelope (`ApiResponseEnvelope<T>`)
All successful backend endpoints return a standard envelope:
```json
{
  "success": true,
  "statusCode": 200,
  "code": 1000,
  "messageKey": "common.success",
  "data": { ... },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  },
  "timestamp": "2026-09-10T12:00:00.000Z",
  "path": "/transactions"
}
```
The frontend Axios response interceptor (`src/api/client/interceptors.ts`) unwraps this envelope so domain hooks directly receive `response.data` (of type `T`).

### Error Envelope (`BackendErrorResponse`)
Error responses return a structured error payload:
```json
{
  "success": false,
  "statusCode": 400,
  "error": {
    "code": 6053,
    "messageKey": "error.fund_insufficient_balance",
    "message": "Fund balance is insufficient for this withdrawal",
    "severity": "ERROR",
    "notificationStyle": "banner",
    "details": { "currentBalance": 150, "requestedAmount": 500 },
    "hint": "Top up the fund before withdrawing.",
    "retryAfter": null,
    "timestamp": "2026-09-10T12:00:00.000Z",
    "path": "/funds/123/withdraw"
  }
}
```
The frontend normalizer (`src/api/client/error-normalizer.ts`) maps this into an `AppError`.

---

## 2. HTTP Headers & Request Interception

Every outgoing request from the frontend passes through `setupInterceptors` (`src/api/client/interceptors.ts`), which automatically attaches the following headers:

| Header | Description | Required By | Handled By |
|---|---|---|---|
| `Authorization` | `Bearer <access_token>` | All endpoints except public auth/reference | Injected from `tokenManager.getAccessToken()` |
| `X-Profile-ID` | Active Profile UUID | All domain endpoints guarded by `ProfileContextGuard` | Injected from `tokenManager.getActiveProfileId()` |
| `X-Request-ID` | RFC4122 v4 UUID for distributed tracing | Monitored by backend logging middleware | Generated dynamically per request |
| `Idempotency-Key` | RFC4122 v4 UUID for mutation deduplication | Financial POST/PUT mutations | Generated per mutation lifecycle |

### Skipping Profile Header
Public or profile-independent endpoints (e.g., `/auth/*`, `/profiles/*`, `/reference/*`) set `_skipProfileHeader: true` in their Axios request config.

---

## 3. Authentication & Token Refresh Flow

The backend uses JWT access tokens (15m validity) and refresh tokens (7d validity).

### Token Rotation Contract
- When the frontend calls `POST /auth/refresh` with `{ "refreshToken": "<token>" }`, the backend invalidates the old refresh token and returns a new `{ accessToken, refreshToken }` pair.
- **Reuse Detection Warning**: If an already invalidated refresh token is presented, the backend treats it as a compromised token attack, immediately revoking all refresh tokens for that user.
- **Frontend Mitigation**: The frontend implements a `TokenManager.refreshTokenSingleFlight` mutex. When multiple concurrent requests fail with 401s, only a single refresh network request is fired. All pending requests queue up and resolve once the new access token is received.

---

## 4. Idempotency Implementation & Backend Note

### Backend Architectural Gap
- The backend features a sync engine (`/sync`) that tracks client mutation UUIDs.
- However, the REST controllers (`/transactions`, `/accounts/transfer`, `/funds/*/transfer`, `/people/*/lend`, etc.) currently do not enforce a dedicated `IdempotencyGuard` or database deduplication table for `Idempotency-Key`.
- **Frontend Standard**: To ensure forward compatibility and production resilience, the frontend generates a stable UUID per mutation invocation and transmits both `Idempotency-Key` and `X-Request-ID`. Once the backend implements an `Idempotency-Key` deduplication interceptor, the frontend will be fully compatible without requiring code modifications.

---

## 5. Domain Endpoint Reference

| Feature | Base Path | Profile Context (`X-Profile-ID`) | Key Endpoints |
|---|---|---|---|
| **Auth** | `/auth` | No | `/register`, `/login`, `/google`, `/refresh`, `/logout`, `/verify-email`, `/change-password` |
| **Profiles** | `/profiles` | No | `GET /`, `POST /`, `GET /:id`, `PATCH /:id`, `POST /:id/switch`, `POST /:id/archive` |
| **Accounts** | `/accounts` | **Yes** | `GET /`, `POST /`, `POST /transfer`, `POST /:id/reconcile`, `POST /:id/set-default` |
| **Transactions** | `/transactions` | **Yes** | `GET /`, `POST /`, `GET /:id`, `POST /:id/reverse`, `PATCH /:id/metadata`, `POST /batch` |
| **Logical Funds** | `/funds` | **Yes** | `GET /`, `POST /`, `POST /allocate`, `POST /transfer`, `GET /:id/breakdown` |
| **Shared Funds** | `/shared-funds` | **Yes** | `GET /`, `POST /`, `POST /:id/members`, `POST /:id/contributions`, `POST /:id/settle` |
| **People / Debts** | `/people` | **Yes** | `GET /`, `POST /`, `POST /:id/lend`, `POST /:id/borrow`, `POST /:id/repay`, `POST /:id/write-off` |
| **Categories** | `/categories` | **Yes** | `GET /`, `POST /`, `GET /tree`, `POST /seed-defaults`, `GET /:slug` |
| **Tags** | `/tags` | **Yes** | `GET /`, `POST /`, `GET /popular`, `GET /:slug` |
| **Places** | `/places` | **Yes** | `GET /`, `POST /`, `GET /nearby`, `GET /frequent` |
| **Collections** | `/collections` | **Yes** | `GET /`, `POST /`, `GET /focus`, `GET /:id/summary` |
| **Templates** | `/templates` | **Yes** | `GET /`, `POST /`, `POST /:id/instantiate` |
| **Dashboard** | `/dashboard` | **Yes** | `GET /` (Aggregated summary metrics) |
| **Reports** | `/reports` | **Yes** | `GET /summary?startDate=...&endDate=...` |
| **Reference** | `/reference` | No | `GET /countries`, `GET /currencies`, `GET /regions` |

---

## 6. Financial Arithmetic & Formatting Standards

- In requests to the backend, amounts are transmitted as positive numeric values (`number`).
- Amounts are never rounded or converted to floats using standard JavaScript arithmetic.
- UI views format values using `formatCurrency(amount, currencyCode, locale)` which queries the currency minor units specification (e.g., 0 decimals for XAF/XOF, 2 for USD/EUR, 3 for TND/LYD).
