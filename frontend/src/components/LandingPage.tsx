import React from 'react';
import { Activity, ArrowRight, Eye, Footprints, History, Map } from 'lucide-react';
import { TrailRoute } from '../types';
import surestepLogo from '../assets/images/surestep-logo.png';

interface LandingPageProps {
  onUseDeviceGps: () => void;
  onLaunchHUD: () => void;
  onOpenMap: () => void;
  onOpenChat: () => void;
  onOpenRisk?: () => void;
  onOpenSafety?: () => void;
  activeTrail: TrailRoute;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchHUD,
  onUseDeviceGps,
  onOpenMap,
  onOpenRisk
}) => {
  const features = [
    { title: 'Trail photo analysis', description: 'Capture or upload a photo to identify possible visible surface features.', label: 'Open demo camera view', icon: Footprints, action: onLaunchHUD },
    { title: 'Trail map', description: 'Explore sample trail waypoints or connect device GPS to view your position.', label: 'Explore demo map', icon: Map, action: onOpenMap },
    { title: 'Earthquake reports', description: 'View USGS earthquake reports when device GPS is available.', label: 'Explore demo risk inputs', icon: Activity, action: onOpenRisk || onLaunchHUD },
    { title: 'Incident archive', description: 'Browse unverified incident reports associated with selected trails.', label: 'Explore demo trail archive', icon: History, action: onOpenRisk || onLaunchHUD }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--tg-bg)] text-[var(--tg-text)] ">
      <header className="border-b border-[var(--tg-border)] bg-[var(--tg-surface)]">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-8">
          <img src={surestepLogo} alt="" className="h-10 w-10 object-contain" />
          <span className="text-xl font-bold tracking-tight">SureStep</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-8 md:py-20">
        <section aria-labelledby="landing-title" className="max-w-3xl">
          <p className="mb-3 text-sm font-semibold text-[var(--tg-green)]">Trail information and exploration</p>
          <h1 id="landing-title" className="text-4xl font-bold leading-tight tracking-tight text-[var(--tg-text)] sm:text-5xl">
            Explore the trail.<br />Plan your hike.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--tg-text-secondary)]">
            SureStep includes experimental trail photo analysis, USGS earthquake reports, GPS tracking, and a community incident archive.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--tg-text-secondary)]">
            Demo data is simulated. Experimental analysis cannot establish trail or personal safety. SureStep is not an emergency service.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={onLaunchHUD} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg tg-primary-action px-5 py-3 font-semibold  focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--tg-green)]">
              <Eye aria-hidden="true" className="h-5 w-5" /> Explore Demo
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
            <button type="button" onClick={onUseDeviceGps} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[var(--tg-text-secondary)] bg-[var(--tg-surface)] px-5 py-3 font-semibold text-[var(--tg-green)] hover:bg-[var(--tg-surface-3)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--tg-green)]">
              <Map aria-hidden="true" className="h-5 w-5" /> Use Device GPS
            </button>
          </div>
        </section>

        <section aria-labelledby="features-title" className="mt-12 border-t border-[var(--tg-border)] pt-8 md:mt-16">
          <h2 id="features-title" className="mb-5 text-2xl font-bold text-[var(--tg-text)]">Explore the features</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ title, description, label, icon: Icon, action }) => (
              <button key={title} type="button" onClick={action} className="flex min-w-0 flex-col items-start gap-3 rounded-lg border border-[var(--tg-border)] bg-[var(--tg-surface)] p-5 text-left hover:border-[var(--tg-green)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--tg-green)]">
                <Icon aria-hidden="true" className="h-6 w-6 text-[var(--tg-green)]" />
                <span className="text-base font-bold text-[var(--tg-text)]">{title}</span>
                <span className="text-sm leading-relaxed text-[var(--tg-text-secondary)]">{description}</span>
                <span className="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-semibold text-[var(--tg-green)]">
                  {label}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--tg-border)] px-4 py-6 text-center text-sm text-[var(--tg-text-secondary)]">
        SureStep · Experimental trail information
      </footer>
    </div>
  );
};
