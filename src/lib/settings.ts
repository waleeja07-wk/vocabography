import type { AppSettings, ThemeMode } from '../types/word';

const SETTINGS_KEY = 'vocabography.settings.v1';

const defaultSettings: AppSettings = {
  theme: 'dark',
};

/** Reads app settings (currently just theme) from localStorage. */
export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...defaultSettings, ...parsed };
  } catch (err) {
    console.error('vocabography: failed to read settings from localStorage', err);
    return { ...defaultSettings };
  }
}

/** Persists app settings to localStorage. */
export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('vocabography: failed to write settings to localStorage', err);
  }
}

export function setTheme(settings: AppSettings, theme: ThemeMode): AppSettings {
  const updated = { ...settings, theme };
  saveSettings(updated);
  return updated;
}
