import { z } from 'zod';

export const coordinatesSchema = z.object({
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  altitude: z.number().finite().min(-500).max(10000).nullable().optional(),
  accuracy: z.number().finite().min(0).max(100000).nullable().optional(),
  timestamp: z.number().int().positive().optional(),
});

export const coordinatesQuerySchema = z.object({
  latitude: z.coerce.number().finite().min(-90).max(90),
  longitude: z.coerce.number().finite().min(-180).max(180),
});

export const riskRequestSchema = z.object({
  elevation: z.number().finite().min(-500).max(10000),
  slope: z.number().finite().min(0).max(90),
  temperature: z.number().finite().min(-50).max(60),
  humidity: z.number().finite().min(0).max(100),
  rainfall: z.number().finite().min(0).max(500),
  wind_speed: z.number().finite().min(0).max(250),
  earthquake_activity: z.number().finite().min(0).max(1),
  historical_incidents: z.number().finite().min(0).max(100),
  terrain_type: z.enum(['forest', 'mixed', 'rocky', 'scree', 'snow']),
}).strict();

export const rangerRequestSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    text: z.string().trim().min(1).max(1000),
  }).strict()).max(6).default([]),
}).strict();

export const visionRequestSchema = z.object({
  imageBase64: z.string().min(1).max(11_200_000),
}).strict();

const sessionPointSchema = coordinatesSchema.extend({
  source: z.enum(['device', 'demo']),
});

export const sessionCreateSchema = z.object({
  trailId: z.string().trim().min(1).max(120).optional(),
  trailName: z.string().trim().min(1).max(120),
  startTime: z.number().int().positive(),
  endTime: z.number().int().positive().optional(),
  durationSeconds: z.number().int().min(0).max(31_536_000),
  distanceMeters: z.number().finite().min(0).max(100_000_000),
  maxRiskLevel: z.enum(['low', 'moderate', 'high', 'critical']),
  breadcrumbs: z.array(sessionPointSchema).max(500),
}).strict().refine(value => value.endTime === undefined || value.endTime >= value.startTime, {
  message: 'endTime must not precede startTime',
  path: ['endTime'],
});

export const hazardCreateSchema = z.object({
  type: z.enum(['rockfall', 'scree', 'mud', 'ice', 'water', 'wildlife', 'trail_damage', 'other']),
  severity: z.enum(['low', 'moderate', 'high', 'critical']),
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().min(8).max(1000),
  coordinates: coordinatesSchema,
  observedAt: z.number().int().positive().optional(),
}).strict();

export const resourceIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,128}$/);
export const listQuerySchema = z.object({ limit: z.coerce.number().int().min(1).max(100).default(50) });

export type RiskRequest = z.infer<typeof riskRequestSchema>;
export type SessionCreate = z.infer<typeof sessionCreateSchema>;
export type HazardCreate = z.infer<typeof hazardCreateSchema>;
export type RangerRequest = z.infer<typeof rangerRequestSchema>;
