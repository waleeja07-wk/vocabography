import type { AppSettings, ThemeMode } from '../types/word';

const SETTINGS_KEY = 'vocabography.settings.v1';

const defaultSettings: AppSettings = {
  theme: 'dark',
  anthropicApiKey: null,
  aiSentenceCheckEnabled: false,
};

/** Reads app settings (theme, API key) from localStorage. */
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

export function setApiKey(settings: AppSettings, anthropicApiKey: string | null): AppSettings {
  const updated: AppSettings = {
    ...settings,
    anthropicApiKey,
    aiSentenceCheckEnabled: Boolean(anthropicApiKey),
  };
  saveSettings(updated);
  return updated;
}

export function setAiSentenceCheckEnabled(settings: AppSettings, enabled: boolean): AppSettings {
  const updated = { ...settings, aiSentenceCheckEnabled: enabled };
  saveSettings(updated);
  return updated;
}

/**
 * Turns the AI check off without discarding the saved key — used when a
 * check fails for auth/billing reasons, so the person isn't stuck unable
 * to save. They can flip it back on from Settings once billing/the key
 * is sorted, without having to re-paste the key.
 */
export function disableAiCheck(settings: AppSettings): AppSettings {
  return setAiSentenceCheckEnabled(settings, false);
}
