import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Minimize2 } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Toaster, cx } from './ui';
import { useTheme } from '../lib/theme';
import { getPref, setPref } from '../data/repo';

export function Layout() {
  const [collapsed, setCollapsedState] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { focus, setFocus } = useTheme();
  const loc = useLocation();
  useEffect(() => { getPref('sidebarCollapsed', false).then(setCollapsedState); }, []);
  const setCollapsed = (v: boolean) => { setCollapsedState(v); setPref('sidebarCollapsed', v); };
  useEffect(() => { setMobileOpen(false); if (!loc.hash) window.scrollTo({ top: 0 }); }, [loc.pathname]);
  useEffect(() => {
    if (!loc.hash) return;
    const id = decodeURIComponent(loc.hash.slice(1));
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }
    }, 350);
    return () => clearTimeout(t);
  }, [loc.hash, loc.pathname]);

  return (
    <div className="min-h-screen bg-[#eef3fa] text-ink dark:bg-night-900 dark:text-slate-100">
      {!focus && <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />}
      <div className={cx('flex min-h-screen flex-col transition-[padding] duration-300', !focus && (collapsed ? 'lg:pl-[76px]' : 'lg:pl-[280px]'))}>
        {!focus && <Topbar onMenu={() => setMobileOpen(true)} />}
        {focus && (
          <button type="button" onClick={() => setFocus(false)} className="no-print fixed right-4 top-4 z-50 inline-flex items-center gap-2 rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700 shadow-lift backdrop-blur hover:bg-white dark:bg-night-800/90 dark:text-slate-200">
            <Minimize2 size={14} /> Exit reading mode
          </button>
        )}
        <main className={cx('mx-auto w-full flex-1 px-4 py-6 sm:px-6 lg:px-8', focus ? 'max-w-5xl' : 'max-w-[1500px]')}>
          <Outlet />
        </main>
        <footer className="no-print border-t border-slate-200/70 px-6 py-4 text-center text-[11px] text-slate-500 dark:border-night-700 dark:text-slate-500">
          BioMed Academic Hub · Prepared by Eng. Sadati · An independent personal academic resource. Not an official or endorsed Dar es Salaam Institute of Technology (DIT) website.
        </footer>
      </div>
      <Toaster />
    </div>
  );
}
