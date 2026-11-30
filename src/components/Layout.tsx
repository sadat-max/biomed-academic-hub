import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Minimize2 } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Toaster, cx } from './ui';
import { Ambient } from './Ambient';
import { motion, MotionConfig } from 'framer-motion';
import { installPointerEffects } from '../lib/pointer';
import { Breadcrumbs } from './Topbar';
import { useTheme } from '../lib/theme';
import { getPref, setPref } from '../data/repo';

export function Layout() {
  const [collapsed, setCollapsedState] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { focus, setFocus } = useTheme();
  const loc = useLocation();
  useEffect(() => { getPref('sidebarCollapsed', false).then(setCollapsedState); installPointerEffects(); }, []);
  // Reading routes (lessons, lab manuals) get a calmer background.
  const calm = /\/lessons\/|\/labs\/[^/]+/.test(loc.pathname) || focus;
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
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen text-ink dark:text-slate-100">
        <Ambient calm={calm} />
        {!focus && <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />}
        <div className={cx('flex min-h-screen min-w-0 flex-col transition-[padding] duration-300', !focus && (collapsed ? 'lg:pl-[88px]' : 'lg:pl-[288px]'))}>
          {!focus && <Topbar onMenu={() => setMobileOpen(true)} />}
          {focus && (
            <button type="button" onClick={() => setFocus(false)} className="no-print glass fixed right-4 top-4 z-50 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-700 dark:text-slate-200 dark:hover:text-cyan-200">
              <Minimize2 size={14} /> Exit reading mode
            </button>
          )}
          <main className={cx('mx-auto w-full min-w-0 flex-1 px-4 pb-8 sm:px-6 lg:px-8', focus ? 'max-w-5xl pt-6' : loc.pathname === '/' ? 'max-w-[1500px] pt-5' : 'max-w-[1500px] pt-3')}>
            {!focus && loc.pathname !== '/' && <div className="no-print mb-4 min-w-0"><Breadcrumbs /></div>}
            <motion.div key={loc.pathname} initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none', transform: 'none' } }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
              <Outlet />
            </motion.div>
          </main>
          <footer className="no-print border-t border-[color:var(--glass-border)] px-6 py-4 text-center text-[11px] text-slate-500 dark:text-slate-500">
            BioMed Academic Hub · Prepared by Eng. Sadati · An independent personal academic resource. Not an official or endorsed Dar es Salaam Institute of Technology (DIT) website.
          </footer>
        </div>
        <Toaster />
      </div>
    </MotionConfig>
  );
}
