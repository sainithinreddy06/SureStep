import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';
import { Coordinates } from '../types';

interface GeologicalEvent {
  id: string;
  title: string;
  magnitude: number | null;
  place: string;
  occurredAt: number;
  depthKm: number;
  distanceKm: number;
}

interface NaturalHazardAlertsProps {
  currentCoords: Coordinates | null;
}

export const NaturalHazardAlerts: React.FC<NaturalHazardAlertsProps> = ({
  currentCoords
}) => {
  const [events, setEvents] = useState<GeologicalEvent[] | null>(null);
  const latitude = currentCoords?.latitude;
  const longitude = currentCoords?.longitude;

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) {
      setEvents(null);
      return;
    }

    const controller = new AbortController();
    const checkHazards = async () => {
      try {
        const res = await fetch(`/api/v1/environment/earthquakes?latitude=${latitude}&longitude=${longitude}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('USGS earthquake data is unavailable');
        const payload = await res.json();
        if (!Array.isArray(payload?.data?.events)) throw new Error('Invalid earthquake data');
        if (!controller.signal.aborted) setEvents(payload.data.events);
      } catch {
        if (!controller.signal.aborted) setEvents(null);
      }
    };

    void checkHazards();
    const interval = setInterval(checkHazards, 45000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [latitude, longitude]);

  return (
    <div className="flex items-center justify-between bg-stone-950 border border-stone-800/80 px-3 py-1.5 rounded-xl text-xs text-stone-300">
      <div className="flex items-center gap-2">
        <Activity className="w-3.5 h-3.5 text-emerald-400" />
        <span className="font-semibold text-stone-200">USGS earthquake monitor</span>
        <span className="text-stone-400">
          {!currentCoords ? 'Waiting for device GPS' : events === null ? 'Earthquake data unavailable' : events[0] ? `${events[0].title} (${events[0].distanceKm} km away)` : 'No earthquakes reported within 500 km in the past day'}
        </span>
      </div>
    </div>
  );
};
