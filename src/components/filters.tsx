import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PREP_STATUS, type Course, type Level, type Semester } from '../data/types';
import type { CourseProgress } from '../lib/progress';
import { Button, Input, Select } from './ui';

export const FILTER_KEYS = ['q', 'level', 'semester', 'category', 'practical', 'prep', 'verification', 'credits', 'collection'] as const;

export function useCourseFilters() {
  const [sp, setSp] = useSearchParams();
  const get = (k: string) => sp.get(k) ?? '';
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }); };
  const clear = () => { const n = new URLSearchParams(sp); FILTER_KEYS.forEach((k) => n.delete(k)); setSp(n, { replace: true }); };
  const active = FILTER_KEYS.some((k) => sp.get(k));
  const apply = (courses: Course[], progress?: Map<string, CourseProgress>, semesters?: Semester[]) => {
    const q = get('q').toLowerCase();
    return courses.filter((c) => {
      if (c.archived && get('prep') !== 'archived') return false;
      if (q && ![c.name, c.code ?? '', c.category, ...c.aliases].join(' ').toLowerCase().includes(q)) return false;
      if (get('level') && c.levelId !== get('level')) return false;
      if (get('semester')) {
        if (get('semester') === 'none') { if (c.semesterId) return false; }
        else if (c.semesterId !== get('semester')) return false;
      }
      if (get('category') && c.category !== get('category')) return false;
      if (get('practical') === 'practical' && c.hasPractical !== true) return false;
      if (get('practical') === 'theory' && c.hasPractical !== false) return false;
      if (get('practical') === 'unknown' && c.hasPractical !== null) return false;
      if (get('prep') && get('prep') !== 'archived' && c.prepStatus !== get('prep')) return false;
      if (get('verification') && c.verification !== get('verification')) return false;
      if (get('collection') && c.collection !== get('collection')) return false;
      if (get('credits')) {
        if (get('credits') === 'known' && c.credits == null) return false;
        if (get('credits') === 'unknown' && c.credits != null) return false;
        if (/^\d+$/.test(get('credits')) && c.credits !== Number(get('credits'))) return false;
      }
      void progress; void semesters;
      return true;
    });
  };
  return { get, set, clear, active, apply };
}

export function FilterBar({ levels, semesters, courses, f, hide = [] }:
  { levels: Level[]; semesters: Semester[]; courses: Course[]; f: ReturnType<typeof useCourseFilters>; hide?: string[] }) {
  const cats = [...new Set(courses.map((c) => c.category))].sort();
  const credits = [...new Set(courses.map((c) => c.credits).filter((x): x is number => x != null))].sort((a, b) => a - b);
  const sems = semesters.filter((s) => !f.get('level') || s.levelId === f.get('level'));
  const sel = (k: string, label: string, options: { value: string; label: string }[]) =>
    hide.includes(k) ? null : (
      <Select key={k} aria-label={label} value={f.get(k)} onChange={(e) => f.set(k, e.target.value)} className="!w-auto min-w-[9rem] !py-1.5 !text-xs"
        options={[{ value: '', label }, ...options]} />
    );
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input value={f.get('q')} onChange={(e) => f.set('q', e.target.value)} placeholder="Filter by name or code…" className="!py-1.5 !pl-9 !text-sm" aria-label="Filter courses" />
      </div>
      {sel('level', 'All levels', levels.map((l) => ({ value: l.id, label: l.name })))}
      {sel('semester', 'Any semester', [...sems.map((s) => ({ value: s.id, label: `${levels.find((l) => l.id === s.levelId)?.name.replace('NTA ', '') ?? ''} ${s.name}` })), { value: 'none', label: 'Semester not specified' }])}
      {sel('category', 'All categories', cats.map((c) => ({ value: c, label: c })))}
      {sel('practical', 'Theory & practical', [{ value: 'practical', label: 'Has practical work' }, { value: 'theory', label: 'Theory only' }, { value: 'unknown', label: 'Practical info unknown' }])}
      {sel('prep', 'Any preparation status', [...PREP_STATUS.map((p) => ({ value: p.value, label: p.label })), { value: 'archived', label: 'Include archived' }])}
      {sel('verification', 'Any verification', [{ value: 'verified', label: 'Verified' }, { value: 'pending', label: 'Pending Verification' }, { value: 'supplementary', label: 'Supplementary' }])}
      {sel('collection', 'Core + supplementary', [{ value: 'core', label: 'Core module list' }, { value: 'supplementary', label: 'Supplementary only' }])}
      {sel('credits', 'Any credits', [{ value: 'known', label: 'Credits known' }, { value: 'unknown', label: 'Credits unknown' }, ...credits.map((c) => ({ value: String(c), label: `${c} credits` }))])}
      {f.active && <Button size="sm" variant="ghost" onClick={f.clear}><X size={14} />Clear filters</Button>}
    </div>
  );
}
