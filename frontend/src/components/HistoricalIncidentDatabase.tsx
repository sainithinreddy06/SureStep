import React from 'react';
import { Database, ShieldAlert } from 'lucide-react';

interface HistoricalIncidentDatabaseProps {
  trailName: string;
}

export const HistoricalIncidentDatabase: React.FC<HistoricalIncidentDatabaseProps> = ({ trailName }) => (
  <section className="bg-stone-900 border border-stone-800 rounded-2xl p-5 space-y-3" aria-labelledby="incident-archive-title">
    <div className="flex items-start gap-3">
      <div className="p-2 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-400">
        <Database className="w-5 h-5" />
      </div>
      <div>
        <h3 id="incident-archive-title" className="font-extrabold text-sm text-stone-100">Community incident archive unavailable</h3>
        <p className="mt-1 text-xs leading-relaxed text-stone-400">
          Public reports for <strong className="text-stone-200">{trailName}</strong> are disabled until authenticated submission,
          moderation, retention, and privacy controls are in place.
        </p>
      </div>
    </div>
    <p role="status" className="flex items-start gap-2 rounded-lg border border-amber-800/70 bg-amber-950/30 p-3 text-xs text-amber-200">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
      No incident data is loaded or submitted from this page. Local hazard notes remain stored only on this device.
    </p>
  </section>
);
