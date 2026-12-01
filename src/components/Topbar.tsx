import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bell, BookMarked, Bookmark, ChevronRight, CornerDownLeft, FileQuestionMark, FlaskConical, GraduationCap, Home, Library, ListPlus,
  Maximize2, Menu, Minimize2, Moon, NotebookPen, Plus, Presentation, Search, Settings, Sun, User, DatabaseBackup, Brain, BookOpen, ListTree,
} from 'lucide-react';
import { db } from '../data/db';
import { all, setPref } from '../data/repo';
import { usePrefValue } from '../data/hooks';
import { search, type SearchData, type SearchHit } from '../lib/search';
import { useTheme } from '../lib/theme';
import { Badge, cx, IconButton, timeAgo } from './ui';
import { motion } from 'framer-motion';
import { ALL_NAV_ITEMS } from './Sidebar';
import { ProfileAvatar } from './Brand';
import { LayoutGrid, Microscope, Compass } from 'lucide-react';

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [open, close]);
  return ref;
}

function Dropdown({ button, children, width = 'w-80', open, setOpen }: { button: ReactNode; children: ReactNode; width?: string; open: boolean; setOpen: (v: boolean) => void }) {
  const ref = useOutside(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      {button}
      {open && (
        <div className={cx('glass-strong absolute right-0 top-full z-[60] mt-3 max-w-[calc(100vw-1.5rem)] animate-fadein overflow-hidden rounded-[20px]', width)}>
          {children}
        </div>
      )}
    </div>
  );
}

// ─── Breadcrumbs ───
const SEG_LABEL: Record<string, string> = {
  workspace: 'Teaching Workspace', explorer: 'Curriculum Explorer', courses: 'Courses', recent: 'Recently Viewed', bookmarks: 'Bookmarks',
  equipment: 'Equipment Encyclopedia', resources: 'Library', labs: 'Laboratory Manuals', formulas: 'Formula Library', simulations: 'Simulations',
  questions: 'Question Bank', references: 'References', assessments: 'Assessment Builder', progress: 'Curriculum Progress', notes: 'Personal Notes',
  interview: 'Interview Preparation', manage: 'Manage', topics: 'Topics', import: 'Import Curriculum', settings: 'Settings', backup: 'Backup and Restore',
  levels: 'Levels', lessons: 'Lessons', tutorials: 'Tutorials', projects: 'Projects', print: 'Print',
};
export function Breadcrumbs() {
  const { pathname } = useLocation();
  const segs = pathname.split('/').filter(Boolean);
  const names = useLiveQuery(async () => {
    const out: Record<string, string> = {};
    for (const s of segs) {
      const c = await db.courses.get(s); if (c) { out[s] = c.code ?? c.name; continue; }
      const l = await db.lessons.get(s); if (l) { out[s] = l.title; continue; }
      const lv = await db.levels.get(s); if (lv) { out[s] = lv.name; continue; }
      const e = await db.equipment.get(s); if (e) { out[s] = e.name; continue; }
      const p = await db.practicals.get(s); if (p) { out[s] = p.title; continue; }
      const a = await db.assessments.get(s); if (a) { out[s] = a.title; continue; }
    }
    return out;
  }, [pathname]) ?? {};
  if (!segs.length) return <span className="text-sm font-semibold text-ink dark:text-white">Dashboard</span>;
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
      <Link to="/" className="rounded p-1 text-slate-400 hover:text-blue-600 focus-ring" aria-label="Dashboard"><Home size={15} /></Link>
      {segs.map((s, i) => {
        if (s === 'lessons') return null;
        const to = '/' + segs.slice(0, i + 1).join('/');
        const label = names[s] ?? SEG_LABEL[s] ?? s;
        const last = i === segs.length - 1;
        const linkable = !['manage', 'levels', 'lessons'].includes(s);
        return (
          <span key={to} className={cx('flex items-center gap-1', i === segs.length - 1 ? 'min-w-0' : 'shrink-0')}>
            <ChevronRight size={14} className="shrink-0 text-slate-300 dark:text-slate-600" />
            {last || !linkable ? <span className={cx('truncate', last ? 'font-semibold text-ink dark:text-white' : 'max-w-[11rem] text-slate-500')}>{label}</span>
              : <Link to={to} className="block max-w-[11rem] truncate rounded text-slate-500 hover:text-blue-600 focus-ring dark:text-slate-400">{label}</Link>}
          </span>
        );
      })}
    </nav>
  );
}

// ─── Command palette ───
const KIND_TONE: Record<string, 'blue' | 'emerald' | 'purple' | 'amber' | 'cyan' | 'rose' | 'slate'> = {
  Course: 'blue', Topic: 'cyan', Lesson: 'emerald', Laboratory: 'amber', Equipment: 'rose', Formula: 'purple', Question: 'purple',
  Resource: 'slate', Reference: 'slate', Note: 'emerald', Plan: 'blue', Interview: 'amber',
};
interface PageLink { label: string; to: string; icon: ReactNode; }
const PRIMARY_PAGES: PageLink[] = [
  { label: 'Home · Dashboard', to: '/', icon: <Home size={16} /> },
  { label: 'Courses', to: '/courses', icon: <GraduationCap size={16} /> },
  { label: 'Practicals · Laboratory Manuals', to: '/labs', icon: <FlaskConical size={16} /> },
  { label: 'Research · Reference Materials', to: '/references', icon: <Microscope size={16} /> },
  { label: 'Curriculum Explorer', to: '/explorer', icon: <Compass size={16} /> },
  { label: 'Resources · Library', to: '/resources', icon: <Library size={16} /> },
];
const GROUP_LABEL: Record<string, string> = {
  Course: 'Courses', Topic: 'Topics', Lesson: 'Lessons', Laboratory: 'Laboratory practicals', Equipment: 'Equipment', Formula: 'Formulas',
  Question: 'Questions', Resource: 'Resources', Reference: 'References', Note: 'Notes', Plan: 'Teaching plans', Interview: 'Interview questions',
};
type PaletteRow = { type: 'page'; page: PageLink } | { type: 'hit'; hit: SearchHit };

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [data, setData] = useState<SearchData | null>(null);
  const [sel, setSel] = useState(0);
  const nav = useNavigate();
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    setQ(''); setSel(0);
    (async () => {
      const [courses, topics, lessons, practicals, equipment, formulas, questions, resources, notes, plans, interview] = await Promise.all([
        all('courses'), all('topics'), all('lessons'), all('practicals'), all('equipment'), all('formulas'), all('questions'), all('resources'), all('notes'), all('plans'), all('interview'),
      ]);
      setData({ courses, topics, lessons, practicals, equipment, formulas, questions, resources, notes, plans, interview } as SearchData);
    })();
  }, [open]);
  const hits: SearchHit[] = useMemo(() => (data ? search(data, q, 50) : []), [data, q]);
  // Navigation pages: primary pages plus every sidebar destination, de-duplicated and filtered by the query.
  const pages = useMemo(() => {
    const seen = new Set<string>();
    const list = [...PRIMARY_PAGES, ...ALL_NAV_ITEMS.map((i) => ({ label: i.label, to: i.to, icon: i.icon }))].filter((p) => !seen.has(p.to) && seen.add(p.to));
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return list.slice(0, 8);
    return list.filter((p) => words.every((w) => p.label.toLowerCase().includes(w))).slice(0, 5);
  }, [q]);
  // Group search hits by kind, keeping the best-ranked group first.
  const groups = useMemo(() => {
    const m = new Map<string, SearchHit[]>();
    for (const h of hits) { if (!m.has(h.kind)) m.set(h.kind, []); m.get(h.kind)!.push(h); }
    return [...m.entries()];
  }, [hits]);
  const rows: PaletteRow[] = useMemo(() => [
    ...pages.map((page) => ({ type: 'page' as const, page })),
    ...groups.flatMap(([, hs]) => hs.map((hit) => ({ type: 'hit' as const, hit }))),
  ], [pages, groups]);
  useEffect(() => setSel(0), [q]);
  useEffect(() => { listRef.current?.querySelector(`[data-row="${sel}"]`)?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  if (!open) return null;
  const go = (r: PaletteRow) => { onClose(); nav(r.type === 'page' ? r.page.to : r.hit.path); };
  let idx = -1;
  const rowCls = (i: number) => cx('flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition',
    i === sel ? 'bg-gradient-to-r from-blue-500/12 to-cyan-400/10 ring-1 ring-inset ring-blue-400/30 dark:from-[#007BFF]/20 dark:to-[#00E5FF]/10 dark:ring-cyan-300/30' : 'hover:bg-white/60 dark:hover:bg-white/[.04]');
  const Section = ({ title, n }: { title: string; n?: number }) => (
    <div className="flex items-center gap-2 px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400 dark:text-slate-500">
      {title}{n !== undefined && <span className="rounded-full bg-slate-400/15 px-1.5 py-px text-[9px] tracking-normal">{n}</span>}
      <span className="h-px flex-1 bg-gradient-to-r from-slate-300/60 to-transparent dark:from-white/10" />
    </div>
  );
  return (
    <div className="fixed inset-0 z-[75] flex items-start justify-center bg-[#030711]/55 p-4 pt-[10vh] backdrop-blur-sm animate-fadein" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, y: -10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="glass-strong edge-iri relative w-full max-w-2xl overflow-hidden rounded-[24px]" role="dialog" aria-label="Global search">
        <div className="flex items-center gap-3 border-b border-[color:var(--glass-border)] px-4">
          <Search size={18} className="text-blue-500 dark:text-cyan-300" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search"
            placeholder="Search courses, module codes, topics, lessons, equipment, labs, formulas, questions…"
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, rows.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
              if (e.key === 'Enter' && rows[sel]) go(rows[sel]);
            }}
            className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-slate-400 dark:text-white" />
          <kbd className="rounded-md border border-[color:var(--glass-border)] px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">ESC</kbd>
        </div>
        <div ref={listRef} className="scroll-thin max-h-[60vh] overflow-y-auto p-2">
          {pages.length > 0 && <Section title={q ? 'Pages' : 'Navigate'} />}
          {pages.map((p) => { idx++; const i = idx; return (
            <button key={'p' + p.to} data-row={i} type="button" onMouseEnter={() => setSel(i)} onClick={() => go({ type: 'page', page: p })} className={rowCls(i)}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-violet-500/15 text-blue-600 dark:text-cyan-200">{p.icon}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink dark:text-white">{p.label}</span>
              {i === sel && <CornerDownLeft size={14} className="text-slate-400" />}
            </button>
          ); })}
          {!q && <p className="px-3 pb-3 pt-4 text-center text-xs text-slate-500 dark:text-slate-400">Type to search everything stored in your hub. Try <b>BET 06112</b>, <b>Ohm</b> or <b>ventilator</b>.</p>}
          {q && !hits.length && <p className="px-3 py-6 text-center text-sm text-slate-500">No content matches “{q}”.</p>}
          {groups.map(([kind, hs]) => (
            <div key={kind}>
              <Section title={GROUP_LABEL[kind] ?? kind} n={hs.length} />
              {hs.map((h) => { idx++; const i = idx; return (
                <button key={h.kind + h.path + i} data-row={i} type="button" onMouseEnter={() => setSel(i)} onClick={() => go({ type: 'hit', hit: h })} className={rowCls(i)}>
                  <Badge tone={KIND_TONE[h.kind]} className="w-20 justify-center">{h.kind}</Badge>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink dark:text-white">{h.title}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{h.subtitle}</span>
                  </span>
                  {i === sel && <CornerDownLeft size={14} className="text-slate-400" />}
                </button>
              ); })}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Notifications (computed from stored data) ───
interface Notif { id: string; title: string; body: string; to: string; ts?: number; }
function useNotifications(): Notif[] {
  const dismissed = usePrefValue<string[]>('dismissedNotifs', []);
  const list = useLiveQuery(async () => {
    const out: Notif[] = [];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const in7 = new Date(today.getTime() + 7 * 864e5);
    const plans = await db.plans.toArray();
    for (const p of plans) {
      if (!p.date || p.archived || p.status === 'ready') continue;
      const d = new Date(p.date + 'T00:00:00');
      if (d < today) out.push({ id: `overdue:${p.id}:${p.date}`, title: `Overdue: ${p.title}`, body: `${p.kind} planned for ${p.date} is not marked Ready to Teach.`, to: `/workspace?open=${p.id}` });
      else if (d <= in7) out.push({ id: `soon:${p.id}:${p.date}`, title: `Upcoming: ${p.title}`, body: `${p.kind} on ${p.date}${p.time ? ' at ' + p.time : ''}.`, to: `/workspace?open=${p.id}` });
    }
    for (const g of await db.goals.toArray()) {
      if (!g.done && g.due) {
        const d = new Date(g.due + 'T00:00:00');
        if (d <= in7) out.push({ id: `goal:${g.id}:${g.due}`, title: `Study goal due: ${g.title}`, body: `Due ${g.due}.`, to: '/' });
      }
    }
    const last = (await db.prefs.get('lastBackupAt'))?.value as number | undefined;
    const week = Math.floor(Date.now() / (7 * 864e5));
    if (!last || Date.now() - last > 14 * 864e5) out.push({ id: `backup:${week}`, title: 'Back up your academic content', body: last ? `Last backup ${timeAgo(last)}.` : 'No backup has been exported yet.', to: '/backup' });
    const pending = await db.courses.filter((c) => c.verification === 'pending' && !c.archived).count();
    if (pending) out.push({ id: `verify:${pending}`, title: `${pending} courses pending verification`, body: 'Confirm codes, credits and topics against official DIT documents.', to: '/explorer?verification=pending' });
    return out;
  }, []) ?? [];
  return list.filter((n) => !dismissed.includes(n.id));
}

// ─── Floating pill navigation ───
const PILL_ITEMS: { label: string; to: string; icon: ReactNode; match: (p: string) => boolean }[] = [
  { label: 'Home', to: '/', icon: <Home size={16} />, match: (p) => p === '/' },
  { label: 'Courses', to: '/courses', icon: <GraduationCap size={16} />, match: (p) => p.startsWith('/courses') || p.startsWith('/levels') },
  { label: 'Practicals', to: '/labs', icon: <FlaskConical size={16} />, match: (p) => p.startsWith('/labs') },
  { label: 'Research', to: '/references', icon: <Microscope size={16} />, match: (p) => p.startsWith('/references') },
  { label: 'Curriculum', to: '/explorer', icon: <Compass size={16} />, match: (p) => p.startsWith('/explorer') || p.startsWith('/progress') },
  { label: 'Resources', to: '/resources', icon: <LayoutGrid size={16} />, match: (p) => ['/resources', '/equipment', '/formulas', '/simulations'].some((x) => p.startsWith(x)) },
];
const LIQUID = { type: 'spring', stiffness: 350, damping: 30, mass: 0.8 } as const;
const TRAIL = { type: 'spring', stiffness: 140, damping: 22, mass: 1 } as const;

function PillNav() {
  const { pathname } = useLocation();
  const [hover, setHover] = useState<string | null>(null);
  const active = PILL_ITEMS.find((i) => i.match(pathname))?.to ?? null;
  return (
    <nav aria-label="Primary" className="relative hidden items-center gap-0.5 md:flex" onMouseLeave={() => setHover(null)}>
      {PILL_ITEMS.map((it) => {
        const on = active === it.to;
        return (
          <Link key={it.to} to={it.to} aria-current={on ? 'page' : undefined} title={it.label} onMouseEnter={() => setHover(it.to)} onFocus={() => setHover(it.to)}
            className={cx('relative isolate flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold transition-colors duration-200 focus-ring min-[1440px]:px-4',
              on ? 'text-white' : 'text-slate-600 hover:text-ink dark:text-slate-300 dark:hover:text-white')}>
            {hover === it.to && !on && (
              <motion.span layoutId="pill-hover" transition={LIQUID} className="absolute inset-0 -z-10 rounded-full bg-white/70 ring-1 ring-inset ring-blue-500/10 dark:bg-white/[.07] dark:ring-white/10" />
            )}
            {on && <>
              {/* Trail: a slower spring that lags behind the indicator, giving a cyan to violet streak while it moves. */}
              <motion.span layoutId="pill-trail" transition={TRAIL} aria-hidden="true"
                className="absolute inset-x-1 -bottom-1 top-2 -z-20 rounded-full bg-gradient-to-r from-[#00BFE8] to-[#9333EA] opacity-60 blur-md dark:from-[#00E5FF] dark:to-[#A855F7] dark:opacity-70" />
              <motion.span layoutId="pill-indicator" transition={LIQUID} aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#006BFF] via-[#2563EB] to-[#00A6E8] shadow-[0_6px_20px_-6px_rgba(0,107,255,.7)] dark:from-[#007BFF] dark:via-[#3B5BFF] dark:to-[#00C8F0] dark:shadow-[0_0_0_1px_rgba(0,229,255,.35),0_6px_24px_-4px_rgba(0,123,255,.8)]" />
            </>}
            <span className="shrink-0">{it.icon}</span>
            <span className="hidden min-[1360px]:inline">{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

// ─── Topbar ───
export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { theme, toggle, focus, setFocus } = useTheme();
  const nav = useNavigate();
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState<'' | 'add' | 'bm' | 'notif' | 'profile'>('');
  const bookmarks = useLiveQuery(() => db.bookmarks.orderBy('createdAt').reverse().limit(12).toArray(), []) ?? [];
  const notifs = useNotifications();
  const dismissed = usePrefValue<string[]>('dismissedNotifs', []);
  const profileName = usePrefValue<string>('profileName', 'Eng. Sadati');
  const profileRole = usePrefValue<string>('profileRole', 'Biomedical Engineer');
  const setM = (m: typeof menu) => (v: boolean) => setMenu(v ? m : '');

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); }
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) { e.preventDefault(); setPalette(true); }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [toggle]);

  const quick: [string, ReactNode, string][] = [
    ['Course', <GraduationCap size={16} />, '/manage/courses?new=1'],
    ['Topic', <ListTree size={16} />, '/manage/topics?new=1'],
    ['Lesson', <BookOpen size={16} />, '/manage/topics?newLesson=1'],
    ['Laboratory practical', <FlaskConical size={16} />, '/labs?new=1'],
    ['Question', <FileQuestionMark size={16} />, '/questions?new=1'],
    ['Teaching plan', <Presentation size={16} />, '/workspace?new=1'],
    ['Resource / file', <Library size={16} />, '/resources?new=1'],
    ['Personal note', <NotebookPen size={16} />, '/notes?new=1'],
    ['Interview question', <Brain size={16} />, '/interview?new=1'],
  ];

  return (
    <>
      <div className="no-print sticky top-0 z-30 px-3 pt-3 sm:px-4 lg:px-6">
      <header className="glass-strong edge-iri relative mx-auto flex h-14 max-w-[1500px] items-center gap-1.5 rounded-full px-2 sm:gap-2">
        <IconButton label="Open menu" className="rounded-full lg:hidden" onClick={onMenu}><Menu size={20} /></IconButton>
        <PillNav />
        <div className="min-w-0 flex-1" />
        <button type="button" onClick={() => setPalette(true)} aria-label="Search (Ctrl+K)"
          className="flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[color:var(--glass-border)] bg-white/50 px-3 text-sm text-slate-400 transition hover:border-blue-400/50 hover:text-slate-600 focus-ring dark:bg-night-950/40 dark:hover:border-cyan-300/40 dark:hover:shadow-[0_0_18px_-6px_rgba(0,229,255,.5)] min-[1760px]:w-64">
          <Search size={16} /><span className="hidden flex-1 text-left min-[1760px]:block">Search the hub…</span>
          <kbd className="hidden rounded-md border border-[color:var(--glass-border)] px-1.5 text-[10px] font-semibold text-slate-500 min-[1760px]:block">Ctrl K</kbd>
        </button>

        <Dropdown open={menu === 'add'} setOpen={setM('add')} width="w-60" button={
          <button type="button" onClick={() => setMenu(menu === 'add' ? '' : 'add')} aria-haspopup="menu" aria-expanded={menu === 'add'}
            className="btn-liquid inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#006BFF] to-[#00A6E8] px-3 text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(0,107,255,.7)] transition hover:-translate-y-px active:scale-95 focus-ring dark:from-[#007BFF] dark:to-[#00C8F0]">
            <Plus size={17} /><span className="hidden min-[1600px]:inline">Quick Add</span>
          </button>}>
          <div className="p-1.5" role="menu">
            {quick.map(([label, icon, to]) => (
              <button key={label} role="menuitem" type="button" onClick={() => { setMenu(''); nav(to); }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-white/60 hover:text-blue-700 dark:text-slate-200 dark:hover:bg-white/[.05] dark:hover:text-cyan-200">
                <span className="text-slate-400">{icon}</span>{label}
              </button>
            ))}
          </div>
        </Dropdown>

        <Dropdown open={menu === 'bm'} setOpen={setM('bm')} button={
          <IconButton label="Bookmarks" onClick={() => setMenu(menu === 'bm' ? '' : 'bm')} className="hidden rounded-full sm:inline-flex"><Bookmark size={19} /></IconButton>}>
          <div className="border-b border-[color:var(--glass-border)] px-4 py-3 text-sm font-semibold  dark:text-white">Bookmarks</div>
          <div className="max-h-80 overflow-y-auto p-1.5">
            {!bookmarks.length && <p className="px-3 py-4 text-sm text-slate-500">No bookmarks yet. Use the bookmark icon on any course, lesson or equipment page.</p>}
            {bookmarks.map((b) => (
              <Link key={b.id} to={b.path} onClick={() => setMenu('')} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-white/60 dark:hover:bg-white/[.05]">
                <BookMarked size={15} className="text-amber-500" /><span className="truncate text-slate-700 dark:text-slate-200">{b.title}</span>
                <span className="ml-auto text-[10px] uppercase text-slate-400">{b.kind}</span>
              </Link>
            ))}
          </div>
          <Link to="/bookmarks" onClick={() => setMenu('')} className="block border-t border-[color:var(--glass-border)] px-4 py-2.5 text-center text-xs font-semibold text-blue-600 hover:bg-slate-50  dark:text-blue-400 dark:hover:bg-white/[.05]">View all bookmarks</Link>
        </Dropdown>

        <Dropdown open={menu === 'notif'} setOpen={setM('notif')} width="w-[22rem]" button={
          <IconButton label={`Notifications (${notifs.length})`} onClick={() => setMenu(menu === 'notif' ? '' : 'notif')} className="relative rounded-full">
            <Bell size={19} />{notifs.length > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">{notifs.length}</span>}
          </IconButton>}>
          <div className="flex items-center justify-between border-b border-[color:var(--glass-border)] px-4 py-3 ">
            <span className="text-sm font-semibold dark:text-white">Notifications</span>
            {notifs.length > 0 && <button type="button" className="text-xs font-semibold text-blue-600 dark:text-blue-400" onClick={() => setPref('dismissedNotifs', [...dismissed, ...notifs.map((n) => n.id)])}>Dismiss all</button>}
          </div>
          <div className="max-h-96 overflow-y-auto p-1.5">
            {!notifs.length && <p className="px-3 py-6 text-center text-sm text-slate-500">You're all caught up.</p>}
            {notifs.map((n) => (
              <div key={n.id} className="group flex gap-2 rounded-xl px-3 py-2.5 hover:bg-white/60 dark:hover:bg-white/[.05]">
                <Link to={n.to} onClick={() => setMenu('')} className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-ink dark:text-white">{n.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{n.body}</div>
                </Link>
                <button type="button" aria-label="Dismiss" onClick={() => setPref('dismissedNotifs', [...dismissed, n.id])} className="self-start rounded p-1 text-xs text-slate-400 hover:text-slate-700">✕</button>
              </div>
            ))}
          </div>
        </Dropdown>

        <IconButton label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggle} className="rounded-full">
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </IconButton>
        <IconButton label={focus ? 'Exit reading mode' : 'Fullscreen reading mode'} onClick={() => setFocus(!focus)} className="hidden rounded-full sm:inline-flex">
          {focus ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </IconButton>

        <Dropdown open={menu === 'profile'} setOpen={setM('profile')} width="w-64" button={
          <button type="button" onClick={() => setMenu(menu === 'profile' ? '' : 'profile')} aria-label="Profile menu" aria-haspopup="menu"
            className="flex items-center gap-2 rounded-full p-1 transition hover:bg-white/70 focus-ring dark:hover:bg-white/[.07] min-[1920px]:pr-3">
            <ProfileAvatar size={34} />
            <span className="hidden whitespace-nowrap text-left leading-tight min-[1920px]:block">
              <span className="block text-xs font-semibold text-ink dark:text-white">{profileName}</span>
              <span className="block text-[10px] text-slate-500">{profileRole}</span>
            </span>
          </button>}>
          <div className="border-b border-[color:var(--glass-border)] px-4 py-3 ">
            <div className="flex items-center gap-3">
              <ProfileAvatar size={44} />
              <div className="min-w-0"><div className="truncate text-sm font-semibold dark:text-white">{profileName}</div><div className="truncate text-xs text-slate-500">{profileRole}</div></div>
            </div>
          </div>
          <div className="p-1.5" role="menu">
            {([
              ['Profile & settings', <User size={16} />, '/settings'],
              ['Interview preparation', <Brain size={16} />, '/interview'],
              ['Curriculum progress', <ListPlus size={16} />, '/progress'],
              ['Backup and restore', <DatabaseBackup size={16} />, '/backup'],
              ['Settings', <Settings size={16} />, '/settings'],
            ] as [string, ReactNode, string][]).map(([l, icon, to]) => (
              <button key={l} role="menuitem" type="button" onClick={() => { setMenu(''); nav(to); }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[.07]">
                <span className="text-slate-400">{icon}</span>{l}
              </button>
            ))}
            <button role="menuitem" type="button" onClick={() => { toggle(); setMenu(''); }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[.07]">
              <span className="text-slate-400">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </Dropdown>
      </header>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </>
  );
}
