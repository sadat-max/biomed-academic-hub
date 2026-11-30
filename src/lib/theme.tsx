import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Theme = 'light' | 'dark';
const Ctx = createContext<{ theme: Theme; toggle: () => void; set: (t: Theme) => void; focus: boolean; setFocus: (v: boolean) => void }>({
  theme: 'light', toggle: () => undefined, set: () => undefined, focus: false, setFocus: () => undefined,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));
  const [focus, setFocusState] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('bah-theme', theme); } catch { /* ignore */ }
  }, [theme]);
  const setFocus = useCallback((v: boolean) => {
    setFocusState(v);
    try {
      if (v && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => undefined);
      if (!v && document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
    } catch { /* fullscreen not available */ }
  }, []);
  useEffect(() => {
    const h = () => { if (!document.fullscreenElement) setFocusState(false); };
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);
  return (
    <Ctx.Provider value={{ theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), set: setTheme, focus, setFocus }}>
      {children}
    </Ctx.Provider>
  );
}
export const useTheme = () => useContext(Ctx);
