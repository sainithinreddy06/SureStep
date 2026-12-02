import { HazardReport, HikeSession } from '../types';

const SESSIONS_STORAGE_KEY = 'surestep_hike_sessions';
const CUSTOM_HAZARDS_KEY = 'surestep_custom_hazards';
const SETTINGS_KEY = 'surestep_user_settings';

export interface UserSettings {
  units: 'metric' | 'imperial';
  outdoorHighContrast: boolean;
}

const DEFAULT_SETTINGS: UserSettings = {
  units: 'metric',
  outdoorHighContrast: true
};

export function getSavedSessions(): HikeSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const sessions = JSON.parse(raw);
    return Array.isArray(sessions) ? sessions : [];
  } catch {
    return [];
  }
}

function readSessionsForWrite(): HikeSession[] {
  const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
  const sessions = raw ? JSON.parse(raw) : [];
  if (!Array.isArray(sessions) || sessions.some(session => !session || typeof session.id !== 'string')) {
    throw new Error('Saved sessions are unreadable');
  }
  return sessions;
}

export function saveHikeSession(session: HikeSession): HikeSession[] {
  const existing = readSessionsForWrite();
  const updated = [session, ...existing.filter(s => s.id !== session.id)];
  localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteHikeSession(id: string): HikeSession[] {
  const updated = readSessionsForWrite().filter(s => s.id !== id);
  localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function getCustomHazards(): HazardReport[] {
  try {
    const raw = localStorage.getItem(CUSTOM_HAZARDS_KEY);
    if (!raw) return [];
    const hazards = JSON.parse(raw);
    return Array.isArray(hazards) ? hazards : [];
  } catch {
    return [];
  }
}

export function addCustomHazard(hazard: HazardReport): HazardReport[] {
  const raw = localStorage.getItem(CUSTOM_HAZARDS_KEY);
  const existing: HazardReport[] = raw ? JSON.parse(raw) : [];
  const updated = [hazard, ...existing];
  localStorage.setItem(CUSTOM_HAZARDS_KEY, JSON.stringify(updated));
  return updated;
}

export function getUserSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save user settings:', err);
  }
}
