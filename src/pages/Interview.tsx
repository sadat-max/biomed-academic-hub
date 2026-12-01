import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpenCheck, Brain, CheckCircle2, ChevronDown, ChevronsDownUp, ChevronsUpDown, Circle, Cpu, Eye, EyeOff, FlaskConical, GraduationCap, HeartPulse,
  Hospital, Landmark, Microscope, Pause, Pencil, Play, Plus, Presentation, RotateCcw, Scale, School, Search, StickyNote, Stethoscope, Trash2,
  UserRound, Wrench, X, Zap,
} from 'lucide-react';
import { useInterview, useMocks } from '../data/hooks';
import { create, remove, update } from '../data/repo';
import { INTERVIEW_CATEGORIES, PLAN_STATUS, type InterviewItem, type MockSession, type PlanStatus } from '../data/types';
import { courseLabel, useAcademic } from '../components/course';
import { MarkdownEditor, MarkdownView } from '../components/Markdown';
import { Button, Card, Field, Input, Modal, PageHeader, PlanBadge, Progress, Ring, Segmented, Select, Textarea, confirmDelete, cx, toast } from '../components/ui';

const CONF = ['Not prepared', 'Draft answer', 'Practised', 'Confident'];
const MOCK_TEMPLATE = `## Hook (1 min)\n\n## Learning objectives\n\n## Explanation (main content)\n\n## Worked example / demonstration\n\n## Check for understanding (questions to the class)\n\n## Summary\n`;

/** Colour and icon per interview category, so questions are easy to scan. */
const CAT_META: Record<string, { hex: string; icon: ReactNode }> = {
  'Biomedical Engineering technical': { hex: '#2563eb', icon: <Stethoscope size={14} /> },
  'Medical equipment operating principles': { hex: '#0891b2', icon: <HeartPulse size={14} /> },
  'Electronics and instrumentation': { hex: '#7c3aed', icon: <Cpu size={14} /> },
  'Equipment maintenance': { hex: '#ea580c', icon: <Wrench size={14} /> },
  'Calibration and electrical safety': { hex: '#dc2626', icon: <Zap size={14} /> },
  'Teaching methodology': { hex: '#059669', icon: <GraduationCap size={14} /> },
  'Laboratory supervision': { hex: '#d97706', icon: <FlaskConical size={14} /> },
  'Research methodology': { hex: '#4f46e5', icon: <Microscope size={14} /> },
  'Professional ethics': { hex: '#be185d', icon: <Scale size={14} /> },
  'General academic interview': { hex: '#0f766e', icon: <School size={14} /> },
  'Teaching demonstrations': { hex: '#16a34a', icon: <Presentation size={14} /> },
  'Personal and HR questions': { hex: '#db2777', icon: <UserRound size={14} /> },
  'Tanzania public service and general knowledge': { hex: '#0284c7', icon: <Landmark size={14} /> },
  'Tanzania health sector and regulation': { hex: '#10b981', icon: <Hospital size={14} /> },
};
const catMeta = (c: string) => CAT_META[c] ?? { hex: '#64748b', icon: <Brain size={14} /> };
const CONF_TONE = ['#94a3b8', '#3b82f6', '#f59e0b', '#10b981'];

function CategoryChip({ c }: { c: string }) {
  const m = catMeta(c);
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
      style={{ color: m.hex, background: `color-mix(in srgb, ${m.hex} 12%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${m.hex} 28%, transparent)` }}>
      {m.icon}<span className="truncate">{c}</span>
    </span>
  );
}

function ItemCard({ it, n, expandAll }: { it: InterviewItem; n: number; expandAll: boolean }) {
  const [open, setOpen] = useState(expandAll);
  const [edit, setEdit] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => setOpen(expandAll), [expandAll]);
  const m = catMeta(it.category);
  return (
    <Card id={it.id} className="overflow-hidden p-0" glow="cyan">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1" style={{ background: `linear-gradient(${m.hex}, color-mix(in srgb, ${m.hex} 30%, transparent))` }} />
      <div className="flex items-start gap-3 p-4 pl-5">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-sm" style={{ background: `linear-gradient(135deg, ${m.hex}, color-mix(in srgb, ${m.hex} 60%, #00bfe8))` }}>{n}</span>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="min-w-0 flex-1 text-left focus-ring rounded-lg">
          <CategoryChip c={it.category} />
          <div className="mt-1.5 text-[15px] font-bold leading-snug text-ink dark:text-white">{it.question}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-medium">
            <span className={cx('inline-flex items-center gap-1', it.answer.trim() ? 'text-emerald-600 dark:text-emerald-300' : 'text-slate-400')}>
              {it.answer.trim() ? <CheckCircle2 size={12} /> : <Circle size={12} />}{it.answer.trim() ? 'Answer ready' : 'No answer yet'}
            </span>
            <span className="inline-flex items-center gap-1" style={{ color: CONF_TONE[it.confidence] }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: CONF_TONE[it.confidence] }} />{CONF[it.confidence]}</span>
          </div>
        </button>
        <ChevronDown size={18} className={cx('mt-2 shrink-0 text-slate-400 transition-transform', open && 'rotate-180')} />
      </div>

      {open && (
        <div className="border-t border-[color:var(--glass-border)] px-4 pb-4 pt-3 sm:px-5">
          {/* toolbar */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Segmented value={edit ? 'edit' : 'study'} onChange={(v) => setEdit(v === 'edit')}
              options={[{ value: 'study', label: 'Study view', icon: <BookOpenCheck size={13} /> }, { value: 'edit', label: 'Edit', icon: <Pencil size={13} /> }]} />
            {!edit && (
              <Button size="sm" variant={hidden ? 'primary' : 'ghost'} onClick={() => setHidden(!hidden)}>
                {hidden ? <><Eye size={14} />Reveal answer</> : <><EyeOff size={14} />Test yourself</>}
              </Button>
            )}
            <div className="ml-auto flex items-center gap-1">
              <span className="mr-1 hidden text-[11px] font-semibold text-slate-500 sm:inline">My confidence:</span>
              {CONF.map((c, i) => (
                <button key={c} type="button" title={c} aria-label={`Confidence: ${c}`} aria-pressed={it.confidence === i} onClick={() => update('interview', it.id, { confidence: i })}
                  className={cx('rounded-full px-2 py-1 text-[11px] font-semibold transition focus-ring', it.confidence === i ? 'text-white shadow-sm' : 'text-slate-500 hover:bg-white/70 dark:text-slate-400 dark:hover:bg-white/[.06]')}
                  style={it.confidence === i ? { background: CONF_TONE[i] } : undefined}>{c}</button>
              ))}
              <button type="button" aria-label="Delete question" onClick={async () => { if (confirmDelete('this interview question')) { await remove('interview', it.id); toast('Deleted'); } }} className="ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-600"><Trash2 size={15} /></button>
            </div>
          </div>

          {edit ? (
            <div className="space-y-3">
              <Field label="Question"><Input defaultValue={it.question} onBlur={(e) => update('interview', it.id, { question: e.target.value })} /></Field>
              <div><div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">My answer (Markdown)</div>
                <MarkdownEditor value={it.answer} onSave={(v) => update('interview', it.id, { answer: v })} minHeight={260} defaultMode="split" /></div>
              <Field label="Personal notes"><Textarea defaultValue={it.notes} onBlur={(e) => update('interview', it.id, { notes: e.target.value })} /></Field>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative">
                <div className={cx('reading-surface rounded-[18px] px-5 py-4 transition sm:px-6 sm:py-5', hidden && 'pointer-events-none select-none blur-md')}>
                  {it.answer.trim() ? <MarkdownView content={it.answer} study className="prose-sm sm:prose-base" />
                    : <p className="text-sm italic text-slate-400">No answer yet. Switch to <b>Edit</b> to write one.</p>}
                </div>
                {hidden && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[18px] text-center">
                    <p className="max-w-xs text-sm font-semibold text-ink dark:text-white">Answer hidden. Say your answer out loud first, then check it.</p>
                    <Button variant="primary" size="sm" onClick={() => setHidden(false)}><Eye size={14} />Reveal answer</Button>
                  </div>
                )}
              </div>
              {it.notes.trim() && (
                <div className="flex gap-2.5 rounded-[14px] border border-amber-400/30 bg-amber-300/10 px-4 py-3 text-sm">
                  <StickyNote size={16} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300" />
                  <div className="min-w-0 whitespace-pre-wrap"><b className="text-amber-700 dark:text-amber-200">My notes: </b>{it.notes}</div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function MockForm({ open, onClose, m }: { open: boolean; onClose: () => void; m?: MockSession }) {
  const A = useAcademic();
  const [f, setF] = useState<Partial<MockSession>>({});
  useEffect(() => { if (open) setF(m ? { ...m } : { title: '', courseId: null, topicId: null, durationMin: 10, audience: 'NTA Level 4 students', outline: MOCK_TEMPLATE, notes: '', status: 'not-started' }); }, [open, m]);
  const save = async () => {
    if (!f.title?.trim()) { toast('Title is required', 'err'); return; }
    if (m) await update('mocks', m.id, f); else await create('mocks', f, 'mock');
    toast('Mock session saved'); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} wide title={m ? 'Edit mock teaching session' : 'New mock teaching session'} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Session title" className="sm:col-span-2"><Input value={f.title ?? ''} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. 10-minute demo: Ohm's law" /></Field>
        <Field label="Course"><Select value={f.courseId ?? ''} onChange={(e) => setF({ ...f, courseId: e.target.value || null, topicId: null })} options={[{ value: '', label: '— Any —' }, ...A.courses.map((c) => ({ value: c.id, label: courseLabel(c) }))]} /></Field>
        <Field label="Topic"><Select value={f.topicId ?? ''} onChange={(e) => { const t = A.topics.find((x) => x.id === e.target.value); setF({ ...f, topicId: e.target.value || null, title: f.title || (t ? `Mock lesson: ${t.title}` : '') }); }}
          options={[{ value: '', label: '— Any —' }, ...A.topics.filter((t) => t.courseId === f.courseId).map((t) => ({ value: t.id, label: t.title }))]} /></Field>
        <Field label="Duration (minutes)"><Input type="number" value={f.durationMin ?? 10} onChange={(e) => setF({ ...f, durationMin: Number(e.target.value) })} /></Field>
        <Field label="Audience"><Input value={f.audience ?? ''} onChange={(e) => setF({ ...f, audience: e.target.value })} /></Field>
        <Field label="Status"><Select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as PlanStatus })} options={PLAN_STATUS.map((s) => ({ value: s.value, label: s.label }))} /></Field>
        <div className="sm:col-span-2"><div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Lesson outline</div>
          <MarkdownEditor value={f.outline ?? ''} autosave={false} onChange={(v) => setF((x) => ({ ...x, outline: v }))} minHeight={220} /></div>
        <Field label="Notes / feedback after practice" className="sm:col-span-2"><Textarea value={f.notes ?? ''} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}

function Presenter({ m, onClose }: { m: MockSession; onClose: () => void }) {
  const [sec, setSec] = useState(m.durationMin * 60);
  const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const t = setInterval(() => setSec((s) => s - 1), 1000); return () => clearInterval(t); }, [run]);
  const mm = Math.floor(Math.abs(sec) / 60), ss = Math.abs(sec) % 60;
  // Portalled to <body> so glass/tilt ancestors (which create containing blocks) can't trap the fullscreen view.
  return createPortal(
    <div className="fixed inset-0 z-[90] flex flex-col bg-white dark:bg-night-950">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3 dark:border-white/[.08]">
        <div><div className="text-xs text-slate-500">Mock teaching session · {m.audience}</div><div className="text-lg font-bold">{m.title}</div></div>
        <div className="flex items-center gap-3">
          <span className={cx('font-mono text-3xl font-bold', sec < 0 ? 'text-rose-600' : sec < 60 ? 'text-amber-500' : 'text-emerald-600')}>{sec < 0 ? '-' : ''}{mm}:{String(ss).padStart(2, '0')}</span>
          <Button onClick={() => setRun(!run)} variant="primary">{run ? <><Pause size={15} />Pause</> : <><Play size={15} />Start</>}</Button>
          <Button onClick={() => { setRun(false); setSec(m.durationMin * 60); }}><RotateCcw size={15} />Reset</Button>
          <Button onClick={onClose}><X size={15} />Close</Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-8"><div className="mx-auto max-w-3xl"><MarkdownView content={m.outline} /></div></div>
    </div>,
    document.body,
  );
}

export function InterviewPage() {
  const items = useInterview() ?? [];
  const mocks = useMocks() ?? [];
  const [sp, setSp] = useSearchParams();
  const [tab, setTab] = useState<'questions' | 'mock'>('questions');
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [expandAll, setExpandAll] = useState(false);
  const [newQ, setNewQ] = useState({ category: INTERVIEW_CATEGORIES[0] as string, question: '' });
  const [mockOpen, setMockOpen] = useState<MockSession | 'new' | null>(null);
  const [present, setPresent] = useState<MockSession | null>(null);
  useEffect(() => { if (sp.get('new')) { setTab('questions'); sp.delete('new'); setSp(sp, { replace: true }); setTimeout(() => document.getElementById('new-iq')?.focus(), 50); } }, [sp, setSp]);
  const avg = items.length ? Math.round((items.reduce((s, i) => s + i.confidence, 0) / (items.length * 3)) * 100) : 0;
  const ql = q.trim().toLowerCase();
  const shown = items
    .filter((i) => (!cat || i.category === cat) && (!ql || i.question.toLowerCase().includes(ql) || i.answer.toLowerCase().includes(ql)))
    .sort((a, b) => INTERVIEW_CATEGORIES.indexOf(a.category as never) - INTERVIEW_CATEGORIES.indexOf(b.category as never) || a.createdAt - b.createdAt);
  const add = async () => { if (!newQ.question.trim()) return; await create('interview', { ...newQ, question: newQ.question.trim(), answer: '', notes: '', confidence: 0 }, 'iv'); setNewQ({ ...newQ, question: '' }); toast('Question added'); };
  return (
    <div>
      <PageHeader title="Interview Preparation" icon={<Brain />} accent="from-amber-500 to-rose-500"
        subtitle="Prepare for the Tutorial Assistant interview and future academic interviews: technical questions, teaching methodology and mock teaching demonstrations."
        actions={<Segmented value={tab} onChange={setTab} options={[{ value: 'questions', label: 'Questions', icon: <Brain size={13} /> }, { value: 'mock', label: 'Mock Teaching', icon: <Presentation size={13} /> }]} />} />
      {tab === 'questions' ? (
        <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
          <div className="space-y-4">
            <Card className="p-4" glow="emerald">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">Overall readiness</div>
              <div className="mt-3 flex items-center gap-4">
                <Ring value={avg} size={84} stroke={9} color="#10b981"><span className="text-lg font-extrabold">{avg}%</span></Ring>
                <ul className="min-w-0 flex-1 space-y-1 text-[11px]">
                  {CONF.map((c, i) => (
                    <li key={c} className="flex items-center gap-1.5"><span className="h-2 w-2 shrink-0 rounded-full" style={{ background: CONF_TONE[i] }} /><span className="flex-1 truncate text-slate-600 dark:text-slate-300">{c}</span><b>{items.filter((x) => x.confidence === i).length}</b></li>
                  ))}
                </ul>
              </div>
              <Progress value={avg} color="bg-emerald-500" className="mt-3" label="Interview readiness" />
              <p className="mt-2 text-[11px] text-slate-500">Average of your self-rated confidence across {items.length} questions. Rate each answer as you revise.</p>
            </Card>
            <Card className="p-2">
              <button type="button" onClick={() => setCat('')} className={cx('w-full rounded-lg px-3 py-1.5 text-left text-sm', !cat ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-200' : 'hover:bg-slate-50 dark:hover:bg-white/[.05]')}>All categories ({items.length})</button>
              {INTERVIEW_CATEGORIES.map((c) => {
                const cs = items.filter((i) => i.category === c);
                const mt = catMeta(c);
                return (
                  <button key={c} type="button" onClick={() => setCat(c)} title={c}
                    className={cx('flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition', cat === c ? 'font-semibold' : 'hover:bg-white/60 dark:hover:bg-white/[.05]')}
                    style={cat === c ? { color: mt.hex, background: `color-mix(in srgb, ${mt.hex} 12%, transparent)` } : undefined}>
                    <span className="shrink-0" style={{ color: mt.hex }}>{mt.icon}</span>
                    <span className="min-w-0 flex-1 truncate">{c}</span><span className="text-xs text-slate-400">{cs.length}</span>
                  </button>
                );
              })}
            </Card>
          </div>
          <div className="space-y-3">
            <Card className="flex flex-wrap gap-2 p-3">
              <Select aria-label="Category" value={newQ.category} onChange={(e) => setNewQ({ ...newQ, category: e.target.value })} className="!w-auto !py-1.5 !text-xs" options={INTERVIEW_CATEGORIES.map((c) => ({ value: c, label: c }))} />
              <Input id="new-iq" value={newQ.question} onChange={(e) => setNewQ({ ...newQ, question: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Add an interview question…" className="flex-1 !py-1.5" aria-label="New interview question" />
              <Button variant="primary" onClick={add}><Plus size={15} />Add</Button>
            </Card>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions and answers…" className="!pl-9" aria-label="Search interview questions" />
              </div>
              <Button size="sm" onClick={() => setExpandAll(!expandAll)}>{expandAll ? <><ChevronsDownUp size={14} />Collapse all</> : <><ChevronsUpDown size={14} />Expand all</>}</Button>
              <span className="text-xs text-slate-500">{shown.length} question{shown.length === 1 ? '' : 's'}</span>
            </div>
            {shown.map((it, i) => <ItemCard key={it.id} it={it} n={i + 1} expandAll={expandAll} />)}
            {!shown.length && <p className="text-sm text-slate-500">No questions match.</p>}
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-4 flex items-center justify-between"><p className="text-sm text-slate-500">Organise short lecture demonstrations on any topic, then rehearse them with the built-in timer.</p><Button variant="primary" onClick={() => setMockOpen('new')}><Plus size={16} />New mock session</Button></div>
          {!mocks.length && <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-white/[.12]">No mock sessions yet.</p>}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {mocks.map((m) => (
              <Card key={m.id} className="p-5">
                <div className="flex items-start justify-between"><PlanBadge s={m.status} /><button type="button" aria-label="Delete" className="text-slate-400 hover:text-rose-600" onClick={async () => { if (confirmDelete(`“${m.title}”`)) await remove('mocks', m.id); }}><Trash2 size={15} /></button></div>
                <h3 className="mt-2 font-semibold">{m.title}</h3>
                <p className="text-xs text-slate-500">{m.durationMin} min · {m.audience}</p>
                <div className="mt-4 flex gap-2"><Button size="sm" variant="primary" onClick={() => setPresent(m)}><Play size={14} />Rehearse</Button><Button size="sm" onClick={() => setMockOpen(m)}>Edit</Button></div>
              </Card>
            ))}
          </div>
        </div>
      )}
      <MockForm open={!!mockOpen} onClose={() => setMockOpen(null)} m={mockOpen && mockOpen !== 'new' ? mockOpen : undefined} />
      {present && <Presenter m={present} onClose={() => setPresent(null)} />}
    </div>
  );
}
