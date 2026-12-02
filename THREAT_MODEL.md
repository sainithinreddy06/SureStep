# SureStep backend threat model

Status: source-level Phase 02 model, 2026-12-02. Production infrastructure, credentials and data were not accessed.

## Assets and boundaries

Assets include Firebase identity tokens, server credentials, private session/location history, private hazard submissions, camera frames in transit, Gemini quota, external-provider quota and the internal ML token. Trust boundaries are browser → Express, Express → Firebase/Firestore, Express → Gemini/Open-Meteo/USGS, and Express → FastAPI.

## Prioritized threats and controls

| Severity | Threat | Implemented control | Remaining gate |
|---|---|---|---|
| Critical | Cross-user read/delete of location or session data | Firebase token verification; UID derived only from token; per-user Firestore paths; deny-all browser rules; ownership regression test | Emulator-backed repository tests and production IAM/rules review |
| Critical | Public Firestore incident archive leaks or accepts abuse | Client access remains deny-all; no public archive endpoint | Authentication, moderation, abuse reporting, privacy/retention review before any public access |
| High | Forged/replayed internal ML calls | Long bearer secret, constant-time comparison, fail-closed configuration, HTTPS required for production URL | Managed identity or mTLS where hosting supports it; token rotation procedure |
| High | Credential disclosure | Server-only environment variables, no secret logging, sanitized structured errors | Full-history dedicated secret scan and production secret-store review |
| High | Camera/location privacy loss | Camera bytes are not persisted by SureStep; no location accepted by Ranger; bounded private storage and deletion endpoint | Provider retention/DPA review; consent copy; physical-device verification |
| High | Quota or memory exhaustion | Endpoint body limits, decoded image limit, two rate-limit tiers, timeouts, cancellation and bounded history | Shared distributed limiter for multi-instance deployment; provider budget alerts |
| High | Misleading safety classification | Risk response labels synthetic provenance and `safetyValidated: false`; vision only lists visible features; custom earthquake alert thresholds removed | Independent model evaluation; keep demo-only until validated |
| Medium | Malformed or hostile input | Strict Zod schemas, coordinate/range/string/resource-ID checks, image MIME/data-URL allow-list | Magic-byte verification beyond declared MIME; prompt-injection evaluation without real user data |
| Medium | Cross-origin API abuse | Exact-origin CORS allow-list, no credentialed CORS, Helmet headers, HTTPS enforcement in production | Confirm final origins and reverse-proxy headers in isolated deployment |
| Medium | Upstream outage or response poisoning | Response-shape validation, controlled GET retry, explicit unavailable/timeout errors | Provider monitoring and contract tests in staging |
| Medium | Expired data remains in storage briefly | Expired records are filtered from API lists; retention timestamps and deletion endpoints exist | Enable/verify Firestore TTL; TTL is asynchronous |
| Low | Request/log correlation reveals sensitive content | Random request IDs and error logs without body/token/location | Central log retention/redaction policy |

## Abuse cases verified locally

Missing and invalid tokens, disallowed origins, invalid coordinates, malformed JSON, oversized JSON, invalid/oversized image encodings, unavailable data store, cross-user ownership derivation and upstream timeouts are covered by automated tests. ML tests cover missing, incorrect and unconfigured internal tokens.

## Explicit non-goals and assumptions

The API does not prove trail safety, authenticate emergency delivery, moderate public reports or validate the synthetic model. In-memory rate limits are per process. Firebase Admin credentials and provider tokens are assumed to be supplied by approved secret stores. No production deployment, data migration, TTL configuration or billable model call was performed.
