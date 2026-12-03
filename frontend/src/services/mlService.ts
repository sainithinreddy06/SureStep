export interface TerrainRiskInput {
  elevation: number;
  slope: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  earthquake_activity: number;
  historical_incidents: number;
  terrain_type: string;
}

export interface TerrainRiskPrediction {
  risk_score: number;
  risk_level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  top_factors: string[];
  model: string;
  model_version: string;
}

export async function predictTerrainRisk(input: TerrainRiskInput): Promise<TerrainRiskPrediction> {
  const response = await fetch('/api/v1/risk/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error?.message || error?.error || 'ML prediction failed');
  }

  const payload = await response.json();
  if (!payload?.success || !payload.data) throw new Error('Invalid ML service response');
  return payload.data;
}
