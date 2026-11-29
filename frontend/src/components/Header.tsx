import React from 'react';
import surestepLogo from '../assets/images/surestep-logo.png';
import {
  SunMedium,
  Eye,
  Map,
  Activity,
  ShieldAlert,
  Plus,
  Bot,
  PictureInPicture2
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  outdoorMode: boolean;
  onToggleOutdoorMode: () => void;
  units: 'metric' | 'imperial';
  onToggleUnits: () => void;
  onOpenReportModal: () => void;
  onOpenChat: () => void;
  showLandingPage?: boolean;
  onToggleLandingPage?: () => void;
  isFloatingWindowOpen?: boolean;
  onToggleFloatingWindow?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  outdoorMode,
  onToggleOutdoorMode,
  units,
  onToggleUnits,
  onOpenReportModal,
  onOpenChat,
  showLandingPage,
  onToggleLandingPage,
  isFloatingWindowOpen,
  onToggleFloatingWindow
}) => {
  return (
    <header className="sticky top-0 z-30 flex items-center flex-wrap gap-2 justify-between px-2 sm:px-6 py-2 min-h-14 bg-stone-950 border-b border-stone-800">
      {/* Zone 1: SureStep Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleLandingPage}
          className="flex items-center gap-2.5 min-w-0 min-h-11 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          title="Return to SureStep Launch Page"
          aria-label="SureStep home"
        >
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
            <img
              src={surestepLogo}
              alt="SureStep logo"
              className="h-9 w-9 object-contain "
            />
          </span>

          <span className="hidden sm:block truncate">
            <span className="block text-[15px] font-extrabold tracking-tight text-white transition-colors group-hover:text-[#A3B18A]">
              SureStep <span className="text-[#A3B18A]">AI</span>
            </span>
            <span className="block text-[8px] font-semibold uppercase tracking-[0.18em] text-stone-500">
              Intelligent Hiking
            </span>
          </span>
        </button>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav aria-label="Main navigation" className="order-last hidden w-full md:flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-stone-300 xl:order-none xl:w-auto">
        <button
          type="button"
          onClick={() => {
            if (showLandingPage && onToggleLandingPage) onToggleLandingPage();
            setActiveTab('vision');
          }}
          aria-current={!showLandingPage && activeTab === 'vision' ? 'page' : undefined}
          className={`min-h-11 px-2 rounded-lg whitespace-nowrap transition-colors hover:text-white flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-current ${
            !showLandingPage && activeTab === 'vision' ? 'text-[#A3B18A] font-bold' : 'text-stone-300'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Vision HUD</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (showLandingPage && onToggleLandingPage) onToggleLandingPage();
            setActiveTab('map');
          }}
          aria-current={!showLandingPage && activeTab === 'map' ? 'page' : undefined}
          className={`min-h-11 px-2 rounded-lg whitespace-nowrap transition-colors hover:text-white flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-current ${
            !showLandingPage && activeTab === 'map' ? 'text-[#A3B18A] font-bold' : 'text-stone-300'
          }`}
        >
          <Map className="w-3.5 h-3.5" />
          <span>Tactical Map</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (showLandingPage && onToggleLandingPage) onToggleLandingPage();
            setActiveTab('risk');
          }}
          aria-current={!showLandingPage && activeTab === 'risk' ? 'page' : undefined}
          className={`min-h-11 px-2 rounded-lg whitespace-nowrap transition-colors hover:text-white flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-current ${
            !showLandingPage && activeTab === 'risk' ? 'text-[#A3B18A] font-bold' : 'text-stone-300'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Risk & Incidents</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (showLandingPage && onToggleLandingPage) onToggleLandingPage();
            setActiveTab('safety');
          }}
          aria-current={!showLandingPage && activeTab === 'safety' ? 'page' : undefined}
          className={`min-h-11 px-2 rounded-lg whitespace-nowrap transition-colors hover:text-white flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-current ${
            !showLandingPage && activeTab === 'safety' ? 'text-red-400 font-bold' : 'text-stone-300'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
          <span>Safety & SOS</span>
        </button>
      </nav>

      {/* Zone 3: Essential Primary Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Floating PiP Window Toggle */}
        {onToggleFloatingWindow && (
          <button
            type="button"
            onClick={onToggleFloatingWindow}
            className={`min-h-11 min-w-11 justify-center p-2 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1 ${
              isFloatingWindowOpen
                ? 'bg-[#344E41] text-white border-[#A3B18A] '
                : 'bg-stone-900 text-stone-300 border-stone-800 hover:text-white'
            }`}
            title={isFloatingWindowOpen ? 'Close Floating PiP HUD' : 'Open Floating PiP HUD'}
            aria-label="Toggle floating HUD window"
            aria-pressed={Boolean(isFloatingWindowOpen)}
          >
            <PictureInPicture2 className="w-4 h-4" />
          </button>
        )}

        {/* Ranger AI Copilot Trigger */}
        <button
          type="button"
          onClick={onOpenChat}
          className="min-h-11 min-w-11 justify-center px-2.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 "
          title="Open Ranger AI Mountain Copilot"
          aria-label="Open Ranger AI"
        >
          <Bot className="w-3.5 h-3.5 text-[#A3B18A]" />
          <span className="whitespace-nowrap hidden sm:inline">Ranger AI</span>
        </button>

        {/* Outdoor High Contrast Toggle */}
        <button
          type="button"
          onClick={onToggleOutdoorMode}
          className={`min-h-11 min-w-11 justify-center p-2 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
            outdoorMode
              ? 'bg-amber-400 text-stone-950 border-amber-300  font-bold'
              : 'bg-stone-900 text-stone-300 border-stone-800 hover:text-white'
          }`}
          title={outdoorMode ? 'Disable High Contrast Sunlight Mode' : 'Enable High Contrast Sunlight Mode'}
          aria-label="Toggle outdoor sunlight mode"
          aria-pressed={outdoorMode}
        >
          <SunMedium className="w-4 h-4" />
          <span className="hidden lg:inline whitespace-nowrap text-[11px]">
            {outdoorMode ? 'Sunlight Active' : 'Sunlight'}
          </span>
        </button>

        {/* Units Toggle */}
        <button
          type="button"
          onClick={onToggleUnits}
          className="min-h-11 px-2 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-300 rounded-lg text-xs font-mono font-medium border border-stone-800 transition-colors whitespace-nowrap"
          title="Toggle Metric / Imperial units"
          aria-label={`Units: ${units}. Switch units`}
        >
          {units === 'metric' ? 'KM/°C' : 'MI/°F'}
        </button>

        {/* Quick Report Hazard Button */}
        <button
          type="button"
          onClick={onOpenReportModal}
          aria-label="Log hazard"
          className="min-h-11 min-w-11 justify-center px-3 py-1.5 bg-stone-900 hover:bg-stone-800 active:bg-stone-700 text-stone-200 border border-stone-700 font-bold text-xs rounded-lg transition-colors whitespace-nowrap  flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Log Hazard</span>
        </button>
      </div>
    </header>
  );
};
