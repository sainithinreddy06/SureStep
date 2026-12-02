import hmac
import os
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / 'models' / 'terrain_risk_model.joblib'

app = FastAPI(
    title='SureStep ML Service',
    description='Terrain and backcountry risk prediction service for SureStep.',
    version='1.0.0',
)

artifact = joblib.load(MODEL_PATH) if MODEL_PATH.exists() else None
model = artifact.get('model') if isinstance(artifact, dict) else artifact
ML_SERVICE_TOKEN = os.getenv('ML_SERVICE_TOKEN')

FEATURES = [
    'elevation',
    'slope',
    'temperature',
    'humidity',
    'rainfall',
    'wind_speed',
    'earthquake_activity',
    'historical_incidents',
    'terrain_type',
]

TERRAIN_ENCODING = {
    'forest': 0,
    'mixed': 1,
    'rocky': 2,
    'scree': 3,
    'snow': 4,
}

class RiskRequest(BaseModel):
    elevation: float = Field(ge=-500, le=10000)
    slope: float = Field(ge=0, le=90)
    temperature: float = Field(ge=-50, le=60)
    humidity: float = Field(ge=0, le=100)
    rainfall: float = Field(ge=0, le=500)
    wind_speed: float = Field(ge=0, le=250)
    earthquake_activity: float = Field(ge=0, le=1)
    historical_incidents: float = Field(ge=0, le=100)
    terrain_type: Literal['forest', 'mixed', 'rocky', 'scree', 'snow']

class RiskResponse(BaseModel):
    risk_score: int
    risk_level: Literal['LOW', 'MODERATE', 'HIGH', 'CRITICAL']
    top_factors: list[str]
    model: str
    model_version: str


def require_internal_token(authorization: str | None = Header(default=None)):
    if not ML_SERVICE_TOKEN:
        raise HTTPException(status_code=503, detail='ML service authentication is not configured')
    expected = f'Bearer {ML_SERVICE_TOKEN}'
    if authorization is None or not hmac.compare_digest(authorization, expected):
        raise HTTPException(status_code=401, detail='Invalid service token')


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def build_features(payload: RiskRequest):
    terrain = TERRAIN_ENCODING.get(payload.terrain_type.lower(), TERRAIN_ENCODING['mixed'])
    return [[
        payload.elevation,
        payload.slope,
        payload.temperature,
        payload.humidity,
        payload.rainfall,
        payload.wind_speed,
        payload.earthquake_activity,
        payload.historical_incidents,
        terrain,
    ]]


def get_level(score: float) -> str:
    if score >= 85:
        return 'CRITICAL'
    if score >= 65:
        return 'HIGH'
    if score >= 40:
        return 'MODERATE'
    return 'LOW'


def get_factors(payload: RiskRequest):
    factors = []
    if payload.slope >= 25:
        factors.append('Steep terrain slope')
    if payload.rainfall >= 5:
        factors.append('Recent precipitation')
    if payload.wind_speed >= 35:
        factors.append('Strong wind conditions')
    if payload.earthquake_activity >= 0.35:
        factors.append('Elevated seismic activity')
    if payload.historical_incidents >= 4:
        factors.append('Historical incidents in the area')
    if payload.terrain_type.lower() in {'scree', 'snow'}:
        factors.append(f'{payload.terrain_type.title()} terrain')
    if not factors:
        factors.append('No dominant high-risk input detected')
    return factors[:4]


@app.get('/live')
def live():
    return {'status': 'ok'}


@app.get('/health', dependencies=[Depends(require_internal_token)])
def health():
    if model is None:
        raise HTTPException(status_code=503, detail='Terrain model unavailable')
    return {
        'status': 'healthy',
        'model_loaded': model is not None,
        'model': 'Random Forest',
        'model_version': 'TG-RISK-1.0',
    }


@app.post('/predict-risk', response_model=RiskResponse, dependencies=[Depends(require_internal_token)])
def predict_risk(payload: RiskRequest):
    if model is None:
        raise HTTPException(status_code=503, detail='Terrain model unavailable')

    features = build_features(payload)
    prediction = float(model.predict(features)[0])
    if not np.isfinite(prediction):
        raise HTTPException(status_code=503, detail='Terrain model unavailable')
    score = clamp(prediction, 0, 100)
    return RiskResponse(
        risk_score=round(score),
        risk_level=get_level(score),
        top_factors=get_factors(payload),
        model='Random Forest',
        model_version='TG-RISK-1.0',
    )
