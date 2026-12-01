# SureStep API inventory

Status verified on 2026-12-01. “Available in source” does not mean deployed.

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
