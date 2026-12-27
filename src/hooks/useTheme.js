import { useCallback, useEffect, useState } from 'react';

/** Namespaced and versioned per Vercel `client-localstorage-schema`. */
export const THEME_STORAGE_KEY = 'portfolio:theme:v1';

/**
 * Light/dark theme state.
 *
 * The initial value is read from `document.documentElement`, which the blocking
 * inline script in index.html has already resolved from localStorage or the OS
 * preference. That keeps the DOM the single source of truth and means React
 * never repaints the theme after mount (Vercel `rendering-hydration-no-flicker`).
 *
 * @returns {[string, () => void]} current theme and a stable toggle
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaColorScheme) {
      metaColorScheme.content = theme;
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage can be unavailable (private mode, blocked cookies). Theme still
      // applies for this session; persistence is a non-critical enhancement.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((previous) => (previous === 'dark' ? 'light' : 'dark'));
  }, []);

  return [theme, toggleTheme];
}
