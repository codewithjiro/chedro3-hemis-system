import { useEffect, useLayoutEffect, useState } from 'react';

type Theme = 'light' | 'dark';

const storageKey = 'hemis-theme';
const systemTheme = '(prefers-color-scheme: dark)';

function readPreference(): Theme | null {
  try {
    const value = window.localStorage.getItem(storageKey);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function useAppTheme(signedIn: boolean) {
  const [preference, setPreference] = useState(readPreference);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(systemTheme).matches);
  const theme = signedIn ? preference ?? (systemDark ? 'dark' : 'light') : 'light';

  useEffect(() => {
    const media = window.matchMedia(systemTheme);
    const update = () => setSystemDark(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    return () => { delete root.dataset.theme; };
  }, [theme]);

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setPreference(next);
    try {
      window.localStorage.setItem(storageKey, next);
    } catch {
      // The selection still applies for this visit when browser storage is unavailable.
    }
  }

  return { theme, toggleTheme };
}
