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
        <div className={cx('absolute right-0 top-full z-[60] mt-2 animate-fadein overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift dark:border-night-600 dark:bg-night-850', width)}>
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
function Breadcrumbs() {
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
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [data, setData] = useState<SearchData | null>(null);
  const [sel, setSel] = useState(0);
  const nav = useNavigate();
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
  useEffect(() => setSel(0), [q]);
  if (!open) return null;
  const go = (h: SearchHit) => { onClose(); nav(h.path); };
  return (
    <div className="fixed inset-0 z-[75] flex items-start justify-center bg-slate-950/50 p-4 pt-[10vh] backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl animate-fadein overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-night-600 dark:bg-night-850" role="dialog" aria-label="Global search">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 dark:border-night-700">
          <Search size={18} className="text-slate-400" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search"
            placeholder="Search courses, module codes, topics, lessons, equipment, labs, formulas, questions…"
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
              if (e.key === 'Enter' && hits[sel]) go(hits[sel]);
            }}
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-slate-400 dark:text-white" />
          <kbd className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:border-night-600">ESC</kbd>
        </div>
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {!q && <p className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">Type to search everything stored in your hub. Try <b>BET 06112</b>, <b>Ohm</b> or <b>ventilator</b>.</p>}
          {q && !hits.length && <p className="px-3 py-6 text-center text-sm text-slate-500">No results for “{q}”.</p>}
          {hits.map((h, i) => (
            <button key={h.kind + h.path + i} type="button" onMouseEnter={() => setSel(i)} onClick={() => go(h)}
              className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition', i === sel ? 'bg-blue-50 dark:bg-blue-500/15' : 'hover:bg-slate-50 dark:hover:bg-night-800')}>
              <Badge tone={KIND_TONE[h.kind]} className="w-20 justify-center">{h.kind}</Badge>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink dark:text-white">{h.title}</span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{h.subtitle}</span>
              </span>
              {i === sel && <CornerDownLeft size={14} className="text-slate-400" />}
            </button>
          ))}
        </div>
      </div>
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
      <header className="no-print sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-night-700 dark:bg-night-900/85 sm:px-6">
        <IconButton label="Open menu" className="lg:hidden" onClick={onMenu}><Menu size={20} /></IconButton>
        <div className="hidden min-w-0 flex-1 md:block"><Breadcrumbs /></div>
        <div className="flex-1 md:hidden" />
        <button type="button" onClick={() => setPalette(true)} aria-label="Search (Ctrl+K)"
          className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-400 transition hover:border-blue-300 hover:bg-white focus-ring dark:border-night-600 dark:bg-night-850 dark:hover:border-blue-500/50 sm:w-72">
          <Search size={16} /><span className="hidden flex-1 text-left sm:block">Search the hub…</span>
          <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 text-[10px] font-semibold text-slate-500 dark:border-night-600 dark:bg-night-800 sm:block">Ctrl K</kbd>
        </button>

        <Dropdown open={menu === 'add'} setOpen={setM('add')} width="w-60" button={
          <button type="button" onClick={() => setMenu(menu === 'add' ? '' : 'add')} aria-haspopup="menu" aria-expanded={menu === 'add'}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/30 transition hover:bg-blue-700 focus-ring dark:bg-blue-500 dark:hover:bg-blue-400">
            <Plus size={17} /><span className="hidden sm:inline">Quick Add</span>
          </button>}>
          <div className="p-1.5" role="menu">
            {quick.map(([label, icon, to]) => (
              <button key={label} role="menuitem" type="button" onClick={() => { setMenu(''); nav(to); }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-200 dark:hover:bg-night-700">
                <span className="text-slate-400">{icon}</span>{label}
              </button>
            ))}
          </div>
        </Dropdown>

        <Dropdown open={menu === 'bm'} setOpen={setM('bm')} button={
          <IconButton label="Bookmarks" onClick={() => setMenu(menu === 'bm' ? '' : 'bm')} className="hidden sm:inline-flex"><Bookmark size={19} /></IconButton>}>
          <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold dark:border-night-700 dark:text-white">Bookmarks</div>
          <div className="max-h-80 overflow-y-auto p-1.5">
            {!bookmarks.length && <p className="px-3 py-4 text-sm text-slate-500">No bookmarks yet. Use the bookmark icon on any course, lesson or equipment page.</p>}
            {bookmarks.map((b) => (
              <Link key={b.id} to={b.path} onClick={() => setMenu('')} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-night-700">
                <BookMarked size={15} className="text-amber-500" /><span className="truncate text-slate-700 dark:text-slate-200">{b.title}</span>
                <span className="ml-auto text-[10px] uppercase text-slate-400">{b.kind}</span>
              </Link>
            ))}
          </div>
          <Link to="/bookmarks" onClick={() => setMenu('')} className="block border-t border-slate-100 px-4 py-2.5 text-center text-xs font-semibold text-blue-600 hover:bg-slate-50 dark:border-night-700 dark:text-blue-400 dark:hover:bg-night-800">View all bookmarks</Link>
        </Dropdown>

        <Dropdown open={menu === 'notif'} setOpen={setM('notif')} width="w-[22rem]" button={
          <IconButton label={`Notifications (${notifs.length})`} onClick={() => setMenu(menu === 'notif' ? '' : 'notif')} className="relative">
            <Bell size={19} />{notifs.length > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">{notifs.length}</span>}
          </IconButton>}>
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-night-700">
            <span className="text-sm font-semibold dark:text-white">Notifications</span>
            {notifs.length > 0 && <button type="button" className="text-xs font-semibold text-blue-600 dark:text-blue-400" onClick={() => setPref('dismissedNotifs', [...dismissed, ...notifs.map((n) => n.id)])}>Dismiss all</button>}
          </div>
          <div className="max-h-96 overflow-y-auto p-1.5">
            {!notifs.length && <p className="px-3 py-6 text-center text-sm text-slate-500">You're all caught up.</p>}
            {notifs.map((n) => (
              <div key={n.id} className="group flex gap-2 rounded-xl px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-night-700">
                <Link to={n.to} onClick={() => setMenu('')} className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-ink dark:text-white">{n.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{n.body}</div>
                </Link>
                <button type="button" aria-label="Dismiss" onClick={() => setPref('dismissedNotifs', [...dismissed, n.id])} className="self-start rounded p-1 text-xs text-slate-400 hover:text-slate-700">✕</button>
              </div>
            ))}
          </div>
        </Dropdown>

        <IconButton label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggle}>
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </IconButton>
        <IconButton label={focus ? 'Exit reading mode' : 'Fullscreen reading mode'} onClick={() => setFocus(!focus)} className="hidden sm:inline-flex">
          {focus ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </IconButton>

        <Dropdown open={menu === 'profile'} setOpen={setM('profile')} width="w-64" button={
          <button type="button" onClick={() => setMenu(menu === 'profile' ? '' : 'profile')} aria-label="Profile menu" aria-haspopup="menu"
            className="flex items-center gap-2 rounded-xl p-1 pr-2 transition hover:bg-slate-100 focus-ring dark:hover:bg-night-700">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-emerald-500 text-xs font-bold text-white ring-2 ring-white dark:ring-night-800">
              {profileName.replace(/^Eng\.?\s*/i, '').slice(0, 2).toUpperCase()}
            </span>
            <span className="hidden text-left leading-tight xl:block">
              <span className="block text-xs font-semibold text-ink dark:text-white">{profileName}</span>
              <span className="block text-[10px] text-slate-500">{profileRole}</span>
            </span>
          </button>}>
          <div className="border-b border-slate-100 px-4 py-3 dark:border-night-700">
            <div className="text-sm font-semibold dark:text-white">{profileName}</div>
            <div className="text-xs text-slate-500">{profileRole}</div>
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
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-night-700">
                <span className="text-slate-400">{icon}</span>{l}
              </button>
            ))}
            <button role="menuitem" type="button" onClick={() => { toggle(); setMenu(''); }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-night-700">
              <span className="text-slate-400">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </Dropdown>
      </header>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </>
  );
}
