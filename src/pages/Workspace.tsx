import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BriefcaseBusiness, CalendarDays, ChevronLeft, ChevronRight, Columns3, Copy, List, Plus, Trash2 } from 'lucide-react';
import { usePlans } from '../data/hooks';
import { create, remove, update } from '../data/repo';
import { PLAN_KINDS, PLAN_STATUS, type PlanKind, type PlanStatus, type TeachingPlan } from '../data/types';
import { courseLabel, useAcademic } from '../components/course';
import { MarkdownView } from '../components/Markdown';
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, PlanBadge, Segmented, Select, Textarea, confirmDelete, cx, fmtDate, planTone, toast } from '../components/ui';

const blank = (): Partial<TeachingPlan> => ({
  kind: 'Lecture', title: '', courseId: null, topicId: null, date: '', time: '', durationMin: 60, objectives: '', resources: '',
  teachingActivities: '', studentActivities: '', assessmentMethod: '', status: 'not-started', notes: '', archived: false,
});

export function PlanForm({ open, onClose, plan, defaults }: { open: boolean; onClose: () => void; plan?: TeachingPlan; defaults?: Partial<TeachingPlan> }) {
  const A = useAcademic();
  const [f, setF] = useState<Partial<TeachingPlan>>(blank());
  const [dirty, setDirty] = useState(false);
  useEffect(() => { if (open) { setF(plan ? { ...plan } : { ...blank(), ...defaults }); setDirty(false); } }, [open, plan]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = <K extends keyof TeachingPlan>(k: K, v: TeachingPlan[K]) => { setF((x) => ({ ...x, [k]: v })); setDirty(true); };
  const topics = A.topics.filter((t) => t.courseId === f.courseId && !t.archived);
  const save = async () => {
    if (!f.title?.trim()) { toast('Title is required', 'err'); return; }
    if (plan) await update('plans', plan.id, f); else await create('plans', f, 'plan');
    toast(plan ? 'Plan updated' : 'Plan created'); setDirty(false); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} dirty={dirty} wide title={plan ? 'Edit teaching plan' : 'New teaching plan'}
      footer={<>
        {plan && <Button variant="ghost" className="mr-auto !text-rose-600" onClick={async () => { if (confirmDelete(`plan “${plan.title}”`)) { await remove('plans', plan.id); toast('Plan deleted'); onClose(); } }}><Trash2 size={15} />Delete</Button>}
        {plan && <Button onClick={async () => { const { id: _i, ...rest } = plan; await create('plans', { ...rest, title: `${plan.title} (copy)`, status: 'not-started' }, 'plan'); toast('Plan duplicated'); onClose(); }}><Copy size={15} />Duplicate</Button>}
        <Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2"><Input value={f.title ?? ''} onChange={(e) => s('title', e.target.value)} placeholder="e.g. Tutorial 3 — Thevenin's theorem problems" /></Field>
        <Field label="Type"><Select value={f.kind} onChange={(e) => s('kind', e.target.value as PlanKind)} options={PLAN_KINDS.map((k) => ({ value: k, label: k }))} /></Field>
        <Field label="Preparation status"><Select value={f.status} onChange={(e) => s('status', e.target.value as PlanStatus)} options={PLAN_STATUS.map((p) => ({ value: p.value, label: p.label }))} /></Field>
        <Field label="Course"><Select value={f.courseId ?? ''} onChange={(e) => { s('courseId', e.target.value || null); s('topicId', null); }} options={[{ value: '', label: '— None —' }, ...A.courses.filter((c) => !c.archived).map((c) => ({ value: c.id, label: courseLabel(c) }))]} /></Field>
        <Field label="Topic"><Select value={f.topicId ?? ''} onChange={(e) => s('topicId', e.target.value || null)} options={[{ value: '', label: '— None —' }, ...topics.map((t) => ({ value: t.id, label: t.title }))]} /></Field>
        <div className="grid grid-cols-3 gap-3 sm:col-span-2">
          <Field label="Date"><Input type="date" value={f.date ?? ''} onChange={(e) => s('date', e.target.value)} /></Field>
          <Field label="Time"><Input type="time" value={f.time ?? ''} onChange={(e) => s('time', e.target.value)} /></Field>
          <Field label="Duration (min)"><Input type="number" min={0} value={f.durationMin ?? ''} onChange={(e) => s('durationMin', e.target.value ? Number(e.target.value) : null)} /></Field>
        </div>
        <Field label="Learning objectives"><Textarea value={f.objectives ?? ''} onChange={(e) => s('objectives', e.target.value)} /></Field>
        <Field label="Required resources"><Textarea value={f.resources ?? ''} onChange={(e) => s('resources', e.target.value)} /></Field>
        <Field label="Teaching activities"><Textarea value={f.teachingActivities ?? ''} onChange={(e) => s('teachingActivities', e.target.value)} /></Field>
        <Field label="Student activities"><Textarea value={f.studentActivities ?? ''} onChange={(e) => s('studentActivities', e.target.value)} /></Field>
        <Field label="Assessment method"><Textarea value={f.assessmentMethod ?? ''} onChange={(e) => s('assessmentMethod', e.target.value)} /></Field>
        <Field label="Personal notes"><Textarea value={f.notes ?? ''} onChange={(e) => s('notes', e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

export function PlanList({ plans, onOpen }: { plans: TeachingPlan[]; onOpen?: (p: TeachingPlan) => void }) {
  const A = useAcademic();
  const [open, setOpen] = useState<TeachingPlan | undefined>();
  const click = (p: TeachingPlan) => (onOpen ? onOpen(p) : setOpen(p));
  return (
    <>
      <div className="space-y-2">
        {plans.map((p) => {
          const c = A.courses.find((x) => x.id === p.courseId);
          return (
            <button key={p.id} type="button" onClick={() => click(p)} className="card-hover flex w-full flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left dark:border-night-700 dark:bg-night-850">
              <div className="w-14 shrink-0 rounded-lg bg-slate-100 py-1 text-center text-xs dark:bg-night-800">{p.date ? <><div className="font-bold uppercase text-slate-500">{new Date(p.date + 'T00:00').toLocaleDateString(undefined, { month: 'short' })}</div><div className="text-lg font-bold leading-none">{p.date.slice(8)}</div></> : <span className="text-slate-400">No date</span>}</div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{p.title}</div>
                <div className="text-xs text-slate-500">{p.kind}{c ? ` · ${c.code ?? c.name}` : ''}{p.time ? ` · ${p.time}` : ''}{p.durationMin ? ` · ${p.durationMin} min` : ''}</div>
              </div>
              <PlanBadge s={p.status} />
            </button>
          );
        })}
      </div>
      <PlanForm open={!!open} onClose={() => setOpen(undefined)} plan={open} />
    </>
  );
}

type View = 'list' | 'calendar' | 'board';

export function WorkspacePage() {
  const plans = usePlans() ?? [];
  const A = useAcademic();
  const [sp, setSp] = useSearchParams();
  const view = (sp.get('view') as View) || 'list';
  const kind = sp.get('kind') ?? '';
  const [course, setCourse] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState<TeachingPlan | undefined>();
  const [creating, setCreating] = useState<Partial<TeachingPlan> | null>(null);
  const setQ = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }); };

  useEffect(() => {
    if (sp.get('new')) { setCreating(kind ? { kind: kind as PlanKind } : {}); setQ('new', ''); }
    const o = sp.get('open');
    if (o && plans.length) { const p = plans.find((x) => x.id === o); if (p) setEditing(p); setQ('open', ''); }
  }, [sp, plans.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = plans.filter((p) => !p.archived && (!kind || p.kind === kind) && (!course || p.courseId === course) && (!status || p.status === status));
  const title = kind === 'Lecture' ? 'Lecture Planner' : kind === 'Tutorial' ? 'Tutorial Planner' : view === 'calendar' ? 'Teaching Schedule' : 'My Teaching Workspace';
  if (A.loading) return null;

  return (
    <div>
      <PageHeader title={title} icon={<BriefcaseBusiness />} accent="from-emerald-600 to-cyan-500"
        subtitle="Plan weekly teaching, lectures, tutorials, laboratory sessions, assignments, examinations and reminders."
        actions={<>
          <Segmented value={view} onChange={(v) => setQ('view', v === 'list' ? '' : v)} options={[
            { value: 'list', label: 'List', icon: <List size={13} /> }, { value: 'calendar', label: 'Calendar', icon: <CalendarDays size={13} /> }, { value: 'board', label: 'Board', icon: <Columns3 size={13} /> }]} />
          <Button variant="primary" onClick={() => setCreating(kind ? { kind: kind as PlanKind } : {})}><Plus size={16} />New plan</Button>
        </>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Select aria-label="Type" className="!w-auto !py-1.5 !text-xs" value={kind} onChange={(e) => setQ('kind', e.target.value)} options={[{ value: '', label: 'All types' }, ...PLAN_KINDS.map((k) => ({ value: k, label: k }))]} />
        <Select aria-label="Course" className="!w-auto !py-1.5 !text-xs" value={course} onChange={(e) => setCourse(e.target.value)} options={[{ value: '', label: 'All courses' }, ...A.courses.map((c) => ({ value: c.id, label: courseLabel(c) }))]} />
        <Select aria-label="Status" className="!w-auto !py-1.5 !text-xs" value={status} onChange={(e) => setStatus(e.target.value)} options={[{ value: '', label: 'All statuses' }, ...PLAN_STATUS.map((s) => ({ value: s.value, label: s.label }))]} />
        <div className="ml-auto flex items-center gap-3 text-xs">{PLAN_STATUS.map((s) => <span key={s.value} className="flex items-center gap-1"><Badge tone={planTone(s.value)}>{s.label}</Badge></span>)}</div>
      </div>

      {!plans.length && view === 'list' ? (
        <EmptyState icon={<BriefcaseBusiness />} title="Start your teaching plan" action={<Button variant="primary" onClick={() => setCreating({})}><Plus size={15} />Create the first plan</Button>}>
          Each plan records course, topic, date, duration, objectives, resources, teaching and student activities, assessment method and status.
        </EmptyState>
      ) : view === 'list' ? (
        <Grouped plans={list} onOpen={setEditing} />
      ) : view === 'calendar' ? (
        <Calendar plans={list} onOpen={setEditing} onNew={(date) => setCreating({ date, ...(kind ? { kind: kind as PlanKind } : {}) })} />
      ) : (
        <Board plans={list} onOpen={setEditing} />
      )}
      <PlanForm open={!!editing} onClose={() => setEditing(undefined)} plan={editing} />
      <PlanForm open={!!creating} onClose={() => setCreating(null)} defaults={creating ?? {}} />
    </div>
  );
}

function Grouped({ plans, onOpen }: { plans: TeachingPlan[]; onOpen: (p: TeachingPlan) => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const groups: [string, TeachingPlan[]][] = [
    ['Overdue / past', plans.filter((p) => p.date && p.date < today)],
    ['Upcoming', plans.filter((p) => p.date && p.date >= today)],
    ['No date', plans.filter((p) => !p.date)],
  ];
  return (
    <div className="space-y-6">
      {groups.filter(([, ps]) => ps.length).map(([name, ps]) => (
        <section key={name}><h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">{name} ({ps.length})</h2><PlanList plans={ps} onOpen={onOpen} /></section>
      ))}
      {!plans.length && <p className="text-sm text-slate-500">No plans match these filters.</p>}
    </div>
  );
}

function Calendar({ plans, onOpen, onNew }: { plans: TeachingPlan[]; onOpen: (p: TeachingPlan) => void; onNew: (date: string) => void }) {
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const days = useMemo(() => {
    const start = new Date(cursor); start.setDate(1 - ((cursor.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [cursor]);
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = iso(new Date());
  const toneCls: Record<PlanStatus, string> = {
    'not-started': 'bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200', 'in-progress': 'bg-blue-100 text-blue-800 dark:bg-blue-500/25 dark:text-blue-100',
    review: 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-100', ready: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-100',
  };
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-night-700">
        <h2 className="text-lg font-bold">{cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
        <div className="flex gap-1">
          <Button size="icon" aria-label="Previous month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}><ChevronLeft size={16} /></Button>
          <Button size="sm" onClick={() => { const d = new Date(); setCursor(new Date(d.getFullYear(), d.getMonth(), 1)); }}>Today</Button>
          <Button size="icon" aria-label="Next month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}><ChevronRight size={16} /></Button>
        </div>
      </div>
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50 text-center text-[11px] font-bold uppercase text-slate-500 dark:border-night-700 dark:bg-night-800">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="py-2">{d}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {days.map((d) => {
          const k = iso(d);
          const ps = plans.filter((p) => p.date === k);
          const other = d.getMonth() !== cursor.getMonth();
          return (
            <div key={k} className={cx('group min-h-[96px] border-b border-r border-slate-100 p-1.5 dark:border-night-700', other && 'bg-slate-50/60 dark:bg-night-900/60')}>
              <div className="flex items-center justify-between">
                <span className={cx('flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold', k === today ? 'bg-blue-600 text-white' : other ? 'text-slate-300 dark:text-slate-600' : 'text-slate-600 dark:text-slate-300')}>{d.getDate()}</span>
                <button type="button" aria-label={`Add plan on ${k}`} onClick={() => onNew(k)} className="rounded p-0.5 text-slate-400 opacity-0 hover:text-blue-600 group-hover:opacity-100 focus:opacity-100"><Plus size={14} /></button>
              </div>
              <div className="mt-1 space-y-1">
                {ps.map((p) => (
                  <button key={p.id} type="button" onClick={() => onOpen(p)} className={cx('block w-full truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-semibold', toneCls[p.status])} title={`${p.kind}: ${p.title}`}>
                    {p.time && <span className="opacity-70">{p.time} </span>}{p.title}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function Board({ plans, onOpen }: { plans: TeachingPlan[]; onOpen: (p: TeachingPlan) => void }) {
  const [drag, setDrag] = useState<string | null>(null);
  const colTone: Record<PlanStatus, string> = { 'not-started': 'border-t-slate-400', 'in-progress': 'border-t-blue-500', review: 'border-t-amber-500', ready: 'border-t-emerald-500' };
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {PLAN_STATUS.map((s) => {
        const ps = plans.filter((p) => p.status === s.value);
        return (
          <div key={s.value} className={cx('rounded-2xl border border-t-4 border-slate-200 bg-slate-50/70 p-3 dark:border-night-700 dark:bg-night-850/60', colTone[s.value])}
            onDragOver={(e) => e.preventDefault()} onDrop={async () => { if (drag) { await update('plans', drag, { status: s.value }); setDrag(null); } }}>
            <div className="mb-3 flex items-center justify-between"><PlanBadge s={s.value} /><span className="text-xs font-semibold text-slate-500">{ps.length}</span></div>
            <div className="min-h-[80px] space-y-2">
              {ps.map((p) => (
                <div key={p.id} draggable onDragStart={() => setDrag(p.id)} className="cursor-grab rounded-xl border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing dark:border-night-600 dark:bg-night-800">
                  <button type="button" onClick={() => onOpen(p)} className="text-left text-sm font-semibold hover:text-blue-600">{p.title}</button>
                  <div className="mt-1 text-[11px] text-slate-500">{p.kind}{p.date ? ` · ${fmtDate(p.date)}` : ''}</div>
                  <select aria-label="Move to status" value={p.status} onChange={(e) => update('plans', p.id, { status: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-[11px] dark:border-night-600">
                    {PLAN_STATUS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
                  </select>
                  {p.objectives && <div className="mt-2 line-clamp-3 text-[11px] text-slate-500"><MarkdownView content={p.objectives} compact /></div>}
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <p className="text-xs text-slate-500 md:col-span-2 xl:col-span-4">Drag cards between columns or use the status menu on each card. <Link to="/workspace" className="text-blue-600">Back to list</Link></p>
    </div>
  );
}
