import { useCallback, useEffect, useState } from 'react';
import {
  loadSettings,
  setTheme as persistTheme,
  setApiKey as persistApiKey,
  disableAiCheck as persistDisableAiCheck,
  setAiSentenceCheckEnabled as persistSetAiCheckEnabled,
} from '../lib/settings';
import type { ThemeMode } from '../types/word';

export function useSettings() {
  const [settings, setSettings] = useState(() => loadSettings());

  useEffect(() => {
    document.documentElement.classList.toggle('theme-light', settings.theme === 'light');
  }, [settings.theme]);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const next: ThemeMode = prev.theme === 'dark' ? 'light' : 'dark';
      return persistTheme(prev, next);
    });
  }, []);

  const updateApiKey = useCallback((key: string | null) => {
    setSettings((prev) => persistApiKey(prev, key));
  }, []);

  /** Turns the AI check off without discarding the saved key — used after
   * an auth/billing failure so the person isn't stuck unable to save. */
  const disableAiCheck = useCallback(() => {
    setSettings((prev) => persistDisableAiCheck(prev));
  }, []);

  const setAiCheckEnabled = useCallback((enabled: boolean) => {
    setSettings((prev) => persistSetAiCheckEnabled(prev, enabled));
  }, []);

  return { settings, toggleTheme, updateApiKey, disableAiCheck, setAiCheckEnabled };
}
