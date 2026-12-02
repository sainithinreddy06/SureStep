# SureStep security checklist

## Implemented and locally verified

- [x] Versioned `/api/v1` contract with consistent success/error envelopes and request IDs.
- [x] Strict request schemas and coordinate, numeric, string, history, resource-ID and image limits.
- [x] 64 KiB normal JSON limit; separate 11 MiB vision-body and 8 MiB decoded-image limits.
- [x] Firebase ID token verification with revocation checking for private resources.
- [x] Token-derived resource ownership and per-user Firestore paths.
- [x] Browser Firestore rules remain deny-all.
- [x] Exact-origin CORS allow-list, Helmet headers, hidden Express signature and production HTTPS enforcement.
- [x] General and provider-specific rate limits.
- [x] Request/upstream timeouts, cancellation propagation and retries restricted to safe provider GETs.
- [x] Authenticated Express-to-ML calls; ML fails closed when the shared token is absent.
- [x] No camera-frame persistence by SureStep and no Ranger location input.
- [x] Retention timestamps, per-resource deletion and account-data deletion endpoint.
- [x] Backend and ML negative-path tests; TypeScript strict mode; dependency audit with zero known findings.

## Required before an isolated deployment

- [ ] Put Firebase Admin, Gemini and ML tokens in the approved deployment secret stores; rotate any previously exposed credential.
- [ ] Set exact production `CORS_ALLOWED_ORIGINS`, trusted proxy behavior and HTTPS forwarding; test spoofed forwarding headers.
- [ ] Configure a shared rate-limit store if more than one API process is used.
- [ ] Configure Firestore TTL for `expiresAt`; verify deletion timing and ensure expired records are not returned.
- [ ] Run Firebase Emulator integration tests for create/list/delete/cross-user denial and account deletion.
- [ ] Review Firebase project IAM and confirm deployed Firestore rules are deny-all.
- [ ] Confirm Gemini image retention/training terms and document them in user-facing consent/privacy copy.
- [ ] Run a dedicated full-history secret scan and dependency/license review.
- [ ] Add staging alerts for quota, authentication failures, latency, 5xx and provider outages without logging request bodies.

## Required before production approval

- [ ] Obtain owner approval for deployment configuration, provider credentials and any production data review.
- [ ] Verify real same-origin `/api/v1/*` routing; the current public Vercel API paths return 404.
- [ ] Complete privacy, retention, abuse, moderation and data-subject deletion review.
- [ ] Keep the public community archive disabled until all moderation and privacy gates pass.
- [ ] Validate the risk model independently or keep it clearly demo-only and unavailable for safety decisions.
- [ ] Test camera/location behavior on representative devices and verify no frame or precise location appears in logs.
- [ ] Complete rollback, credential-rotation, incident-response and backup/restore runbooks.
