# SureStep

> Experimental hiking-information demo with explicit live, saved, demo and unavailable states.

SureStep combines a labeled terrain-risk demo, descriptive photo analysis, weather-model data, USGS earthquake reports, navigation, local session tracking, and a general-question AI assistant. It is not an emergency service and does not establish that a route or walking surface is safe.

The platform is designed to provide hikers with contextual information about terrain conditions and potential hazards while supporting safer route planning and outdoor decision-making.

---

## Features

### AI Terrain Risk Prediction

SureStep includes a dedicated machine-learning engine that analyzes environmental and terrain-related factors to estimate terrain risk.

The system provides:

- Risk score from 0–100
- Risk level
- Primary risk factors
- Random Forest model prediction
- Terrain-aware risk analysis

The ML service uses:

- Python
- FastAPI
- Scikit-learn
- Random Forest
- Pandas
- NumPy
- Joblib

---

### SureStep Vision

Ground Vision uses experimental image analysis to identify possible visible surface features from a user-captured or uploaded trail photo. The app shows an unavailable state if the analysis cannot be completed.

---

### Weather Awareness

SureStep integrates weather information into its safety intelligence layer.

Weather-related information can include:

- Temperature
- Humidity
- Rainfall
- Wind speed
- Weather conditions
- Visibility
- Forecast information

Weather information can also be incorporated into terrain-risk analysis and safety decisions.

---

### Geological Hazard Monitoring

The application can monitor geological and environmental hazards using external data sources.

Current functionality includes:

- USGS earthquake data
- Geological event information
- Seismic activity indicators
- Hazard alerts
- Event severity
- Distance information
- Local, unverified hazard notes
- Alert dismissal
- Audio alert support

Hazard information can be associated with the user's location and hiking session.

---

### Tactical Navigation

SureStep provides an interactive map and GPS-based navigation experience.

Features include:

- Interactive maps
- GPS positioning
- Route tracking
- Trail visualization
- Location monitoring
- Hazard markers
- Reported hazard locations
- Tactical map interface


---

### Hiking Session Tracking

Users can track hiking sessions and maintain information about previous activities.

Session-related functionality can include:

- Route tracking
- Session status
- GPS information
- Session history
- Location information
- Hiking activity data

---

### Hazard Reporting

SureStep allows users to manually report hazards encountered during a hike.

A hazard report can contain:

- Hazard type
- Severity
- Description
- GPS coordinates
- Timestamp
- Verification information


---

### AI Ranger Copilot

The AI Ranger Copilot provides AI-powered assistance for hiking and backcountry scenarios.

It can provide contextual assistance related to:

- Hiking preparation
- Terrain conditions
- Weather
- Navigation
- Potential hazards
- Route information
- Outdoor safety

Ranger AI receives the question and recent chat text only. Device location and weather context are not sent automatically.

---

### Community Incident Archive

The public archive is disabled until authentication, moderation, privacy, retention, and abuse controls exist. Checked-in Firestore rules deny all client access. Local hazard notes remain stored only on the user’s device.

---

### Sunlight Active

SureStep includes a dedicated **Sunlight Active** interface designed for use in bright outdoor environments.

Instead of simply increasing contrast, Sunlight Active switches the application to a high-visibility light interface.

The mode uses:

- Light application surfaces
- High-contrast typography
- Green primary controls
- Clear warning colors
- Clear danger indicators
- Reduced visual clutter

The Sunlight Active interface is applied across the application, including:

- Navigation
- Tactical Map
- Vision controls
- Photo feature results
- Weather
- Natural hazard alerts
- Ranger AI
- Safety Center
- Session information
- Forms
- Modals
- Mobile navigation

The camera and video preview remain dark to preserve visibility of the captured image.

---

## System Architecture

```text
                         SureStep
                              │
              ┌───────────────┼────────────────┐
              │               │                │
              ▼               ▼                ▼
     ┌────────────────┐ ┌────────────────┐ ┌────────────────┐
     │ React Frontend │ │ Express Backend│ │ Python ML API  │
     │ Vite + TS      │ │ Node.js + TS   │ │ FastAPI        │
     └───────┬────────┘ └───────┬────────┘ └───────┬────────┘
             │                  │                  │
             │                  │                  │
             │                  ▼                  ▼
             │             AI / APIs          Demo ML model
             │                                Synthetic RF
             │
             └───────────────────────────────────────
                            │
                            ▼
                   User Safety Interface

```


## SureStep camera behavior

Ground Vision requests rear-camera access when the user opens the camera. Capturing or uploading a supported photo sends it to the backend for descriptive analysis.

The current public Vercel deployment serves the frontend but was observed returning 404 for `/api/*`. See `AUDIT.md`, `ROADMAP.md`, and `API_INVENTORY.md` for verified status and blockers.

## Backend security foundation

The source API is versioned under `/api/v1`. Copy `backend/.env.example` and `ml-service/.env.example` to local untracked environment files, generate one long random `ML_SERVICE_TOKEN` for both services, and keep Firebase/Gemini credentials only in approved server-side secret stores. Private session and report routes require a Firebase ID token and remain unavailable when Firebase Admin is not configured.

From PowerShell, run backend verification with `cd backend; npm ci; npm run lint; npm test; npm run build`. Run ML verification with `cd ml-service; python -m unittest test_phase1`. The checked-in Firestore browser rules intentionally deny all access; do not loosen them to make the private server API work.

See `API_CONTRACTS.md`, `THREAT_MODEL.md` and `SECURITY_CHECKLIST.md` for limits, error semantics, remaining deployment gates and privacy constraints. Source implementation is not evidence that production routing, TTL, credentials or Firebase IAM are configured.
