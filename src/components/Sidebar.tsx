import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookMarked, BookOpen, Bookmark, Brain, CalendarDays, ChevronDown, ChevronsLeft, ChevronsRight, ClipboardCheck,
  ClipboardList, Clock, DatabaseBackup, FileQuestionMark, FileStack, FlaskConical, FolderKanban, SquareFunction, GraduationCap,
  Hammer, LayoutDashboard, Library, ListTree, MonitorPlay, NotebookPen, Presentation, Route, ScrollText, Settings, Stethoscope,
  Target, Upload, Users, X, Layers, BriefcaseBusiness,
} from 'lucide-react';
import { useLevels, useSemesters } from '../data/hooks';
import { LEVEL_ACCENT, type LevelColor } from '../lib/categories';
import { cx } from './ui';
import { Logo } from './Brand';

interface Item { label: string; to: string; icon: ReactNode; }
interface Group { title: string; items: Item[]; }

const I = 18;
const GROUPS_TOP: Group[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/', icon: <LayoutDashboard size={I} /> },
      { label: 'My Teaching Workspace', to: '/workspace', icon: <BriefcaseBusiness size={I} /> },
      { label: 'Curriculum Explorer', to: '/explorer', icon: <Route size={I} /> },
      { label: 'All Courses', to: '/courses', icon: <GraduationCap size={I} /> },
      { label: 'Recently Viewed', to: '/recent', icon: <Clock size={I} /> },
      { label: 'Bookmarks', to: '/bookmarks', icon: <Bookmark size={I} /> },
    ],
  },
];
const GROUPS_BOTTOM: Group[] = [
  {
    title: 'Academic Resources',
    items: [
      { label: 'Medical Equipment Encyclopedia', to: '/equipment', icon: <Stethoscope size={I} /> },
      { label: 'Biomedical Engineering Library', to: '/resources', icon: <Library size={I} /> },
      { label: 'Laboratory Manuals', to: '/labs', icon: <FlaskConical size={I} /> },
      { label: 'Engineering Formula Library', to: '/formulas', icon: <SquareFunction size={I} /> },
      { label: 'Interactive Simulations', to: '/simulations', icon: <MonitorPlay size={I} /> },
      { label: 'Question Bank', to: '/questions', icon: <FileQuestionMark size={I} /> },
      { label: 'Past Papers', to: '/resources?type=Past%20paper', icon: <ScrollText size={I} /> },
      { label: 'Reference Materials', to: '/references', icon: <BookMarked size={I} /> },
      { label: 'Supplementary Courses', to: '/courses?collection=supplementary', icon: <Layers size={I} /> },
    ],
  },
  {
    title: 'Teaching Tools',
    items: [
      { label: 'Lecture Planner', to: '/workspace?kind=Lecture', icon: <Presentation size={I} /> },
      { label: 'Tutorial Planner', to: '/workspace?kind=Tutorial', icon: <Users size={I} /> },
      { label: 'Assessment Builder', to: '/assessments', icon: <ClipboardCheck size={I} /> },
      { label: 'Presentation Materials', to: '/resources?type=Presentation', icon: <FileStack size={I} /> },
      { label: 'Teaching Schedule', to: '/workspace?view=calendar', icon: <CalendarDays size={I} /> },
      { label: 'Curriculum Progress', to: '/progress', icon: <Target size={I} /> },
      { label: 'Personal Notes', to: '/notes', icon: <NotebookPen size={I} /> },
      { label: 'Interview Preparation', to: '/interview', icon: <Brain size={I} /> },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Manage Courses', to: '/manage/courses', icon: <FolderKanban size={I} /> },
      { label: 'Manage Topics', to: '/manage/topics', icon: <ListTree size={I} /> },
      { label: 'Import Curriculum', to: '/import', icon: <Upload size={I} /> },
      { label: 'Settings', to: '/settings', icon: <Settings size={I} /> },
      { label: 'Backup and Restore', to: '/backup', icon: <DatabaseBackup size={I} /> },
    ],
  },
];

const DISCRIMINATORS = ['collection', 'type', 'kind', 'view', 'semester'];
function useActive() {
  const loc = useLocation();
  return (to: string) => {
    const [path, qs] = to.split('?');
    if (path === '/') return loc.pathname === '/';
    const params = new URLSearchParams(qs ?? '');
    const cur = new URLSearchParams(loc.search);
    if (loc.pathname !== path) return !qs && !path.startsWith('/levels/') && loc.pathname.startsWith(path + '/');
    if (!qs) return DISCRIMINATORS.every((k) => !cur.get(k));
    for (const [k, v] of params) if (cur.get(k) !== v) return false;
    return true;
  };
}

function NavLink({ item, collapsed, onNavigate, accent }: { item: Item; collapsed: boolean; onNavigate?: () => void; accent?: string }) {
  const isActive = useActive()(item.to);
  return (
    <Link to={item.to} onClick={onNavigate} title={collapsed ? item.label : undefined} aria-current={isActive ? 'page' : undefined}
      className={cx(
        'group relative flex items-center gap-3 rounded-[12px] px-3 py-2 text-[13px] font-medium transition-all duration-200 focus-ring',
        collapsed && 'justify-center px-0',
        isActive
          ? 'bg-gradient-to-r from-[#9333EA] via-[#006BFF] to-[#00BFE8] text-white shadow-[0_6px_18px_-8px_rgba(0,107,255,.8)] dark:from-[#A855F7] dark:via-[#007BFF] dark:to-[#00E5FF] dark:shadow-[0_0_22px_-6px_rgba(0,229,255,.55)]'
          : 'text-slate-600 hover:translate-x-[3px] hover:bg-white/70 hover:text-ink hover:shadow-[0_0_0_1px_rgba(0,107,255,.12),0_6px_16px_-10px_rgba(0,107,255,.5)] dark:text-slate-400 dark:hover:bg-white/[.05] dark:hover:text-white dark:hover:shadow-[0_0_0_1px_rgba(0,229,255,.18),0_0_18px_-8px_rgba(0,229,255,.6)]',
      )}>
      {isActive && accent && <span className={cx('absolute -left-1 top-2 bottom-2 w-1 rounded-full', accent)} />}
      <span className={cx('shrink-0 transition-colors', isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600 dark:text-slate-500 dark:group-hover:text-cyan-300')}>{item.icon}</span>
      {!collapsed && <span className="truncate">{item.label}</span>}
      {collapsed && (
        <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg group-hover:block group-focus-visible:block dark:bg-night-700 dark:ring-1 dark:ring-cyan-300/20">
          {item.label}
        </span>
      )}
    </Link>
  );
}

function GroupTitle({ title, collapsed }: { title: string; collapsed: boolean }) {
  return collapsed ? <div className="mx-3 my-3 h-px bg-gradient-to-r from-transparent via-slate-300/70 to-transparent dark:via-cyan-300/20" />
    : <div className="flex items-center gap-2 px-3 pb-1.5 pt-5 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400 dark:text-slate-500">{title}<span className="h-px flex-1 bg-gradient-to-r from-slate-300/60 to-transparent dark:from-cyan-300/15" /></div>;
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }:
  { collapsed: boolean; setCollapsed: (v: boolean) => void; mobileOpen: boolean; setMobileOpen: (v: boolean) => void }) {
  const levels = useLevels() ?? [];
  const semesters = useSemesters() ?? [];
  const loc = useLocation();
  const [open, setOpen] = useState<Record<string, boolean>>(() => ({ [levels[0]?.id ?? 'level-4']: false }));
  const close = () => setMobileOpen(false);
  const c = collapsed && !mobileOpen;

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-[#030711]/55 backdrop-blur-sm animate-fadein lg:hidden" onClick={close} />}
      <aside
        className={cx(
          'sidebar-glass no-print fixed inset-y-0 left-0 z-50 flex flex-col overflow-hidden transition-[width,transform] duration-300 lg:inset-y-3 lg:left-3 lg:rounded-[24px]',
          c ? 'w-[76px]' : 'w-[276px] lg:w-[264px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
        aria-label="Main navigation"
      >
        <span aria-hidden="true" className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl dark:bg-violet-500/15" />
        <span aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-40 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-400/10" />
        <div className={cx('relative flex h-16 shrink-0 items-center border-b border-[color:var(--glass-border)]', c ? 'justify-center' : 'justify-between px-4')}>
          <Link to="/" onClick={close} className="rounded-xl focus-ring"><LogoOnly collapsed={c} /></Link>
          {mobileOpen && <button className="rounded-full p-2 text-slate-500 hover:bg-white/60 lg:hidden dark:hover:bg-white/10" onClick={close} aria-label="Close menu"><X size={18} /></button>}
        </div>
        <nav className="scroll-thin relative flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3 pb-4">
          {GROUPS_TOP.map((g) => (
            <div key={g.title}>
              <GroupTitle title={g.title} collapsed={c} />
              {g.items.map((it) => <NavLink key={it.to} item={it} collapsed={c} onNavigate={close} />)}
            </div>
          ))}

          <GroupTitle title="Academic Levels" collapsed={c} />
          {levels.map((lv) => {
            const acc = LEVEL_ACCENT[(lv.color as LevelColor) ?? 'blue'] ?? LEVEL_ACCENT.blue;
            const base = `/levels/${lv.id}`;
            const isOpen = open[lv.id] ?? loc.pathname.startsWith(base);
            const sems = semesters.filter((s) => s.levelId === lv.id);
            const items: Item[] = [
              ...(sems.length
                ? sems.map((s) => ({ label: s.name, to: `${base}?semester=${s.id}`, icon: <CalendarDays size={16} /> }))
                : [{ label: `All ${lv.name.replace('NTA ', '')} Courses`, to: base, icon: <GraduationCap size={16} /> }]),
              ...(sems.length ? [{ label: 'All courses', to: base, icon: <GraduationCap size={16} /> }] : []),
              { label: 'Lecture Notes', to: `${base}/notes`, icon: <BookOpen size={16} /> },
              { label: 'Tutorials', to: `${base}/tutorials`, icon: <Users size={16} /> },
              { label: 'Laboratory Activities', to: `${base}/labs`, icon: <FlaskConical size={16} /> },
              { label: 'Assessments', to: `${base}/assessments`, icon: <ClipboardList size={16} /> },
              ...(sems.length ? [{ label: 'Projects', to: `${base}/projects`, icon: <Hammer size={16} /> }] : []),
            ];
            if (c)
              return (
                <NavLink key={lv.id} collapsed item={{ label: lv.name, to: base, icon: <span className={cx('flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold text-white', acc.bg)}>L{lv.code}</span> }} />
              );
            return (
              <div key={lv.id} className="mb-0.5">
                <button type="button" onClick={() => setOpen((s) => ({ ...s, [lv.id]: !isOpen }))} aria-expanded={isOpen}
                  className={cx('flex w-full items-center gap-3 rounded-[12px] px-3 py-2 text-[13px] font-semibold transition-all duration-200 hover:translate-x-[3px] hover:bg-white/70 focus-ring dark:hover:bg-white/[.05]',
                    loc.pathname.startsWith(base) ? acc.text : 'text-slate-700 dark:text-slate-300')}>
                  <span className={cx('flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white shadow-sm', acc.bg)}>L{lv.code}</span>
                  <span className="flex-1 truncate text-left">{lv.name}</span>
                  <ChevronDown size={15} className={cx('text-slate-400 transition-transform', isOpen && 'rotate-180')} />
                </button>
                <div className={cx('grid transition-[grid-template-rows] duration-300', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                  <div className="overflow-hidden">
                    <div className={cx('ml-6 border-l-2 pl-2 py-1', acc.border, 'border-opacity-40')}>
                      {items.map((it) => <NavLink key={it.to + it.label} item={it} collapsed={false} onNavigate={close} accent={acc.bg} />)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {GROUPS_BOTTOM.map((g) => (
            <div key={g.title}>
              <GroupTitle title={g.title} collapsed={c} />
              {g.items.map((it) => <NavLink key={it.to} item={it} collapsed={c} onNavigate={close} />)}
            </div>
          ))}
        </nav>
        {!c && <HelixArt />}
        <div className="relative hidden shrink-0 border-t border-[color:var(--glass-border)] p-3 lg:block">
          <button type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cx('flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-white/70 hover:text-blue-700 focus-ring dark:text-slate-400 dark:hover:bg-white/[.05] dark:hover:text-cyan-200', c && 'justify-center')}>
            {collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} /> Collapse sidebar</>}
          </button>
        </div>
      </aside>
    </>
  );
}

/** Decorative DNA helix + waveform at the foot of the sidebar. Never intercepts clicks. */
function HelixArt() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-14 shrink-0 overflow-hidden border-t border-[color:var(--glass-border)]">
      <svg viewBox="0 0 264 56" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id="hx-a" x1="0" x2="1"><stop offset="0" stopColor="#A855F7" /><stop offset=".5" stopColor="#007BFF" /><stop offset="1" stopColor="#00E5FF" /></linearGradient>
        </defs>
        <g stroke="url(#hx-a)" strokeWidth="1.4" opacity=".55">
          <path d="M0 28C22 8 44 8 66 28s44 20 66 0 44-20 66 0 44 20 66 0" />
          <path d="M0 28C22 48 44 48 66 28s44-20 66 0 44 20 66 0 44-20 66 0" />
        </g>
        <g stroke="url(#hx-a)" strokeWidth="1" opacity=".3">
          {Array.from({ length: 24 }, (_, i) => { const x = 5.5 + i * 11; const h = Math.abs(Math.sin((x / 66) * Math.PI)) * 15; return <line key={i} x1={x} x2={x} y1={28 - h} y2={28 + h} />; })}
        </g>
        <path d="M0 50h70l6-5 6 5h18l5 4 7-18 7 22 5-8h40l6-4 7 4h87" stroke="#00E5FF" strokeWidth="1" opacity=".35" className="anim-trail" />
      </svg>
    </div>
  );
}

function LogoOnly({ collapsed }: { collapsed: boolean }) { return <Logo collapsed={collapsed} />; }

// Exported for the command palette quick links.
export const ALL_NAV_ITEMS = [...GROUPS_TOP, ...GROUPS_BOTTOM].flatMap((g) => g.items);
