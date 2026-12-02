# SureStep API inventory

Status updated on 2026-12-02. “Available in source” does not mean deployed.

## Phase 02 canonical API

The versioned interfaces below supersede the legacy `/api/*` source paths in the historical table. Clients now use `/api/v1`; the public Vercel deployment has not been changed or verified to route these endpoints.

| Interface | Authentication | Provider/storage | Failure behavior |
|---|---|---|---|
| `GET /api/v1/health` | Public | Express process | Structured liveness only |
| `GET /api/v1/status` | Public | Express, ML, Firebase configuration | Explicit degraded/unavailable states |
| `GET /api/v1/environment/weather` | Public, rate-limited | Open-Meteo | Validated response or explicit provider error |
| `GET /api/v1/environment/elevation` | Public, rate-limited | Open-Meteo/Copernicus GLO-90 | Validated response or explicit provider error |
| `GET /api/v1/environment/earthquakes` | Public, rate-limited | USGS all-day GeoJSON | Reported events only; no invented alert/severity |
| `POST /api/v1/risk/predict` | Public, rate-limited | Authenticated internal FastAPI | Strict inputs; synthetic demo provenance; no safety validation claim |
| `POST /api/v1/vision/analyze` | Public, rate-limited | Gemini | Bounded allow-listed image; visible features only; not stored by SureStep |
| `POST /api/v1/ranger/messages` | Public, rate-limited | Gemini | Bounded text/history; no location input; unavailable on failure |
| `GET /api/v1/auth/me` | Firebase token | Firebase Auth | Verified identity only |
| `/api/v1/sessions` | Firebase token | Per-user Firestore subcollection | Token-derived ownership; retention and deletion controls |
| `/api/v1/hazard-reports` | Firebase token | Private per-user Firestore subcollection | Not public, moderated or verified; token-derived ownership |
| `DELETE /api/v1/account/data` | Firebase token | Firestore | Deletes current user's server-side SureStep tree |

See `API_CONTRACTS.md` for payloads, limits, envelopes and error codes.

## Historical pre-Phase-02 paths

| Interface | Direction | Data/provenance | Failure behavior | Deployment status |
|---|---|---|---|---|
| `GET /api/ml/health` | Browser → Express → FastAPI `/health` | Local serialized demo Random Forest metadata | 503; no fabricated health | Source only; production returned Vercel 404 |
| `POST /api/ml/predict-risk` | Browser → Express → FastAPI `/predict-risk` | Simulated terrain/weather inputs; synthetic-trained model output | 422 invalid input, 503 unavailable, 502 unexpected upstream | Source only; production API routing absent |
| `GET /api/natural-hazards?lat&lng` | Browser → Express → USGS GeoJSON | Live USGS all-day earthquake feed, filtered within 500 km | 400 invalid coordinates; 503 upstream failure; no fallback | Source only; production API routing absent |
| `POST /api/ranger-chat` | Browser → Express → Gemini | User-entered general hiking question and up to six chat messages; device location is not sent | 400 invalid/oversized; 503 missing provider or provider failure | Source only; production API routing absent |
| `POST /api/analyze-terrain-image` | Browser → Express → Gemini | User-selected JPEG/PNG/WebP up to 8 MB; returns allow-listed visible surface features | 400 invalid image; 503 missing provider/malformed result/failure | Source only; production API routing absent |
| `POST /api/analyze-footsteps` | Browser → Express | Retired endpoint | Always 410 | Source only |
| Open-Meteo Forecast API | Browser → `api.open-meteo.com` | Weather-model output; cached locally with source/valid/cache timestamps | Explicit unavailable or labeled saved/stale data | Direct browser request; blocked if network/CORS unavailable |
| USGS all-day GeoJSON feed | Express → USGS | Government earthquake feed | Express returns 503; never synthesizes events | Backend deployment required |
| OpenStreetMap/OpenTopoMap/Esri tiles | Browser → tile providers | Third-party map imagery | Tiles may be blank offline | Direct browser request; attribution displayed |

## Removed/disabled interfaces

- Client-side Firestore reads and writes were removed. The checked-in rules deny all reads and writes. The deployed rules must be independently reviewed and deployed by an authorized owner.
- The unused browser YOLO client and weights were removed. SureStep has no local object-detection endpoint.
- No API supplies GPS. Device coordinates come only from the browser Geolocation API after user permission and are labeled separately from demo coordinates.

## Configuration

- Backend: `GEMINI_API_KEY`, `ML_SERVICE_URL`, `PORT`.
- Frontend: `VITE_API_URL` remains documented but current clients use same-origin `/api` routes; production therefore requires explicit serverless/reverse-proxy routing.
- Do not expose provider credentials in `VITE_*` variables or client bundles.

## Licensing/provenance notes

- Open-Meteo data requires attribution under CC BY 4.0; keep visible attribution and review usage terms before commercial use.
- USGS recommends its real-time GeoJSON feeds for automated display applications.
- Map tiles must retain provider attribution and comply with each provider’s tile-use policy.
