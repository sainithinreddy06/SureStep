# SureStep API contracts

Phase 02 source contract, 2026-12-02. All application endpoints are under `/api/v1`. Availability in source does not mean the public Vercel site routes to this server.

## Envelope

Successful responses use `{ "success": true, "data": ..., "meta": { "apiVersion": "v1", "requestId": "..." } }`. Errors use `{ "success": false, "error": { "code": "...", "message": "...", "details": ... }, "meta": ... }`. Validation details never contain credentials. Clients may send `X-Request-Id`; unsafe values are replaced.

## Authentication and ownership

Protected routes require `Authorization: Bearer <Firebase ID token>`. The server verifies signature, expiry and revocation with Firebase Admin. Resource ownership always comes from the verified token UID; no owner ID is accepted from request bodies or paths. Browser Firestore access remains deny-all.

| Method and path | Authentication | Input | Data state and result |
|---|---|---|---|
| `GET /health` | No | None | API-process liveness only |
| `GET /status` | No | None | Explicit API, ML, authentication and data-store availability; it does not guarantee downstream correctness |
| `GET /environment/weather` | No | `latitude`, `longitude` query | Live Open-Meteo model response with source and valid time; unavailable on provider failure |
| `GET /environment/elevation` | No | Valid coordinates | Open-Meteo/Copernicus GLO-90 elevation and attribution |
| `GET /environment/earthquakes` | No | Valid coordinates | USGS events from the all-day feed within 500 km; no invented local alert or severity |
| `POST /risk/predict` | No | Strict terrain-risk JSON schema | Synthetic-trained demo model output, explicitly marked `safetyValidated: false` |
| `POST /vision/analyze` | No | Data URL containing JPEG/PNG/WebP, decoded size ≤8 MB | Allow-listed possible visible features; image is forwarded for inference and is not stored by SureStep |
| `POST /ranger/messages` | No | Message ≤1,000 characters; ≤6 bounded history items | General AI information; precise location is not accepted or sent |
| `GET /auth/me` | Firebase token | None | Verified UID and optional email |
| `GET/POST /sessions` | Firebase token | List limit 1–100 or strict session object | Current user's records only; default retention 365 days |
| `DELETE /sessions/:id` | Firebase token | Safe resource ID | Deletes current user's matching resource only |
| `GET/POST /hazard-reports` | Firebase token | List limit or strict report object | Private user submission only; not moderated, public, verified or safety-authoritative; default retention 90 days |
| `DELETE /hazard-reports/:id` | Firebase token | Safe resource ID | Deletes current user's matching resource only |
| `DELETE /account/data` | Firebase token | None | Deletes the current user's server-side SureStep document tree |

## Limits and failure semantics

- Normal JSON requests: 64 KiB. Vision request: 11 MiB encoded-body ceiling plus an 8 MiB decoded-image check.
- General limit: 300 requests per 15 minutes. Provider-backed routes: 20 per minute. Production deployments with multiple instances require a shared rate-limit store before these limits can be treated as global.
- Request timeout: 25 seconds by default. Provider timeout: 6 seconds by default. GET provider reads may retry once for 429/502/503/504; mutating or inference POSTs are not retried.
- Expected errors include `VALIDATION_ERROR` (400), `AUTH_REQUIRED`/`INVALID_TOKEN` (401), `ORIGIN_NOT_ALLOWED` (403), `RESOURCE_NOT_FOUND` (404), `PAYLOAD_TOO_LARGE` (413), `RATE_LIMITED` (429), `DATA_STORE_UNAVAILABLE`/`AI_UNAVAILABLE` (503), and `UPSTREAM_TIMEOUT` (504).

## Internal ML contract

Express calls FastAPI using the same secret from `ML_SERVICE_TOKEN`. `/health` and `/predict-risk` require the bearer token; `/live` is an unauthenticated process-liveness endpoint. Production `ML_SERVICE_URL` must use HTTPS. Rotate the token through both deployment secret stores; never place it in the frontend or repository.

## Retention and deletion operations

Firestore documents contain `expiresAt` timestamps. An authorized owner must configure Firestore TTL for the `expiresAt` field before claiming automatic deletion; Firebase documents that TTL deletion is not immediate. The account deletion endpoint is immediate at the application layer. Neither operation was run against production in this phase.

## Primary references

- [Firebase Admin ID-token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens)
- [Cloud Firestore TTL behavior](https://firebase.google.com/docs/firestore/ttl)
- [Express production security guidance](https://expressjs.com/en/advanced/best-practice-security/)
- [Open-Meteo elevation API](https://open-meteo.com/en/docs/elevation-api)
