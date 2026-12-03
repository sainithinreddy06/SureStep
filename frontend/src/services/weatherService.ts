import type { WeatherCondition, WeatherData } from '../types';

const WEATHER_CACHE_KEY = 'surestep_weather_model_v1';
export const WEATHER_STALE_MS = 60 * 60 * 1000;

function mapWmoToCondition(code: number): WeatherCondition | null {
  if (code === 0) return 'sunny';
  if (code === 1 || code === 2) return 'partly_cloudy';
  if (code === 3) return 'cloudy';
  if ([45, 48].includes(code)) return 'fog';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67].includes(code)) return 'rain';
  if ([71, 73, 75, 77].includes(code)) return 'snow';
  if ([80, 81, 82].includes(code)) return 'rain';
  if ([85, 86].includes(code)) return 'snow';
  if ([95, 96, 97, 99].includes(code)) return 'thunderstorm';
  return null;
}

type Measurements = Omit<WeatherData, 'isCached' | 'condition' | 'warnings'>;

function validateWeather(data: Measurements, isCached: boolean): WeatherData | null {
  if (!data || ![data.temperature, data.apparentTemperature, data.windSpeed, data.windGusts,
    data.humidity, data.precipitation, data.precipitationProbability, data.uvIndex,
    data.elevation, data.validAt].every(Number.isFinite)) return null;
  const condition = mapWmoToCondition(data.weatherCode);
  if (!condition || data.validAt <= 0 || data.validAt > Date.now() + 15 * 60_000 ||
      data.humidity < 0 || data.humidity > 100 || data.precipitationProbability < 0 ||
      data.precipitationProbability > 100 || data.windSpeed < 0 || data.windGusts < 0 ||
      data.precipitation < 0 || data.uvIndex < 0) return null;

  const warnings: string[] = [];
  if (data.windGusts >= 55) warnings.push(`Modelled wind gusts of ${Math.round(data.windGusts)} km/h.`);
  if (condition === 'thunderstorm') warnings.push('The weather model indicates a thunderstorm.');
  if (data.temperature <= 1) warnings.push('The weather model indicates near-freezing temperatures.');
  return { ...data, condition, warnings, isCached };
}

export async function fetchLiveWeather(latitude: number, longitude: number, signal: AbortSignal): Promise<WeatherData | null> {
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180 || signal.aborted) return null;
  const cacheKey = `${WEATHER_CACHE_KEY}_${latitude.toFixed(3)}_${longitude.toFixed(3)}`;

  try {
    const fields = 'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,precipitation_probability,uv_index';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=${fields}&timeformat=unixtime`;
    const res = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]) });
    if (!res.ok) throw new Error(`Open-Meteo returned status ${res.status}`);

    const data = await res.json();
    const current = data?.current;
    if (!current || !Number.isFinite(current.time) || current.time <= 0 ||
        !Number.isFinite(data.elevation) || fields.split(',').some(field => !Number.isFinite(current[field]))) {
      throw new Error('Incomplete Open-Meteo data');
    }

    const weather = validateWeather({
      temperature: current.temperature_2m,
      apparentTemperature: current.apparent_temperature,
      weatherCode: current.weather_code,
      windSpeed: current.wind_speed_10m,
      windGusts: current.wind_gusts_10m,
      humidity: current.relative_humidity_2m,
      precipitation: current.precipitation,
      precipitationProbability: current.precipitation_probability,
      uvIndex: current.uv_index,
      elevation: data.elevation,
      validAt: current.time * 1000,
    }, false);
    if (!weather) throw new Error('Invalid Open-Meteo data');

    if (signal.aborted) return null;
    try {
      localStorage.setItem(cacheKey, JSON.stringify(weather));
    } catch {
      // Weather still works if local storage is unavailable.
    }
    return weather;
  } catch {
    if (signal.aborted) return null;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        return validateWeather(JSON.parse(cached), true);
      }
    } catch {
      // An unreadable cache cannot provide weather.
    }
    return null;
  }
}
