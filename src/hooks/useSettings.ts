import { useCallback, useEffect, useState } from 'react';
import { loadSettings, setTheme as persistTheme } from '../lib/settings';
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

  return { settings, toggleTheme };
}
