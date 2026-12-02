import { z } from 'zod';
import type { AppConfig } from './config.js';
import { ApiError } from './errors.js';
import { fetchJson } from './external.js';

const weatherResponse = z.object({
  latitude: z.number(),
  longitude: z.number(),
  elevation: z.number(),
  generationtime_ms: z.number(),
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    precipitation: z.number(),
    weather_code: z.number(),
    wind_speed_10m: z.number(),
    wind_gusts_10m: z.number(),
  }),
});

const elevationResponse = z.object({ elevation: z.array(z.number()).length(1) });
const usgsResponse = z.object({
  features: z.array(z.object({
    id: z.string(),
    properties: z.object({ title: z.string(), mag: z.number().nullable(), place: z.string().nullable(), time: z.number() }),
    geometry: z.object({ coordinates: z.tuple([z.number(), z.number(), z.number()]) }),
  })),
});

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const radius = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export class EnvironmentService {
  constructor(private readonly config: AppConfig) {}

  async weather(latitude: number, longitude: number, signal?: AbortSignal) {
    const query = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_gusts_10m',
      timezone: 'UTC',
    });
    const parsed = weatherResponse.safeParse(await fetchJson(`https://api.open-meteo.com/v1/forecast?${query}`, {
      timeoutMs: this.config.upstreamTimeoutMs,
      retries: 1,
      signal,
    }));
    if (!parsed.success) throw new ApiError(502, 'UPSTREAM_INVALID_RESPONSE', 'Weather provider returned an invalid response');
    return {
      source: 'Open-Meteo weather model',
      sourceUrl: 'https://open-meteo.com/',
      validAt: parsed.data.current.time,
      location: { latitude: parsed.data.latitude, longitude: parsed.data.longitude, elevationMeters: parsed.data.elevation },
      current: parsed.data.current,
      generatedInMs: parsed.data.generationtime_ms,
    };
  }

  async elevation(latitude: number, longitude: number, signal?: AbortSignal) {
    const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
    const parsed = elevationResponse.safeParse(await fetchJson(`https://api.open-meteo.com/v1/elevation?${query}`, {
      timeoutMs: this.config.upstreamTimeoutMs,
      retries: 1,
      signal,
    }));
    if (!parsed.success) throw new ApiError(502, 'UPSTREAM_INVALID_RESPONSE', 'Elevation provider returned an invalid response');
    return {
      source: 'Open-Meteo / Copernicus DEM GLO-90',
      sourceUrl: 'https://open-meteo.com/en/docs/elevation-api',
      latitude,
      longitude,
      elevationMeters: parsed.data.elevation[0],
    };
  }

  async earthquakes(latitude: number, longitude: number, signal?: AbortSignal) {
    const parsed = usgsResponse.safeParse(await fetchJson('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson', {
      timeoutMs: this.config.upstreamTimeoutMs,
      retries: 1,
      signal,
    }));
    if (!parsed.success) throw new ApiError(502, 'UPSTREAM_INVALID_RESPONSE', 'USGS returned an invalid response');
    const events = parsed.data.features.map(feature => {
      const [eventLongitude, eventLatitude, depthKm] = feature.geometry.coordinates;
      const distance = distanceKm(latitude, longitude, eventLatitude, eventLongitude);
      return {
        id: feature.id,
        title: feature.properties.title,
        magnitude: feature.properties.mag,
        place: feature.properties.place,
        occurredAt: feature.properties.time,
        depthKm,
        distanceKm: Math.round(distance),
      };
    }).filter(event => event.distanceKm < 500).sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 5);
    return { source: 'USGS all-day GeoJSON feed', sourceUrl: 'https://earthquake.usgs.gov/', events };
  }
}
