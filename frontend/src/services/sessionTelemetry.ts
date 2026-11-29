import type { Coordinates } from '../types';

export function elevationGain(points: Coordinates[]): number | null {
  const source = points[0]?.source;
  if (!source || !points.length || points.some(point =>
    point.source !== source || !Number.isFinite(point.altitude))) return null;
  let gain = 0;
  for (let i = 1; i < points.length; i++) {
    gain += Math.max(0, points[i].altitude! - points[i - 1].altitude!);
  }
  return gain;
}
