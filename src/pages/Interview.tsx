import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { Brain, Pause, Play, Plus, Presentation, RotateCcw, Trash2, X } from 'lucide-react';
import { useInterview, useMocks } from '../data/hooks';
import { create, remove, update } from '../data/repo';
import { INTERVIEW_CATEGORIES, PLAN_STATUS, type InterviewItem, type MockSession, type PlanStatus } from '../data/types';
import { courseLabel, useAcademic } from '../components/course';
import { MarkdownEditor, MarkdownView } from '../components/Markdown';
import { Button, Card, Field, Input, Modal, PageHeader, PlanBadge, Progress, Segmented, Select, Textarea, confirmDelete, cx, toast } from '../components/ui';

const CONF = ['Not prepared', 'Draft answer', 'Practised', 'Confident'];
const MOCK_TEMPLATE = `## Hook (1 min)\n\n## Learning objectives\n\n## Explanation (main content)\n\n## Worked example / demonstration\n\n## Check for understanding (questions to the class)\n\n## Summary\n`;

function ItemCard({ it }: { it: InterviewItem }) {
  const [open, setOpen] = useState(false);
  return (
    <Card id={it.id} className="p-4">
      <div className="flex items-start gap-3">
        <button type="button" onClick={() => setOpen(!open)} className="min-w-0 flex-1 text-left">
          <div className="font-semibold">{it.question}</div>
          <div className="mt-1 text-xs text-slate-500">{it.category} · {it.answer ? 'Answer drafted' : 'No answer yet'}</div>
        </button>
        <Select aria-label="Confidence" value={String(it.confidence)} onChange={(e) => update('interview', it.id, { confidence: Number(e.target.value) })} className="!w-auto !py-1 !text-xs"
          options={CONF.map((c, i) => ({ value: String(i), label: c }))} />
        <button type="button" aria-label="Delete question" onClick={async () => { if (confirmDelete('this interview question')) { await remove('interview', it.id); toast('Deleted'); } }} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 size={15} /></button>
      </div>
      <div className="mt-2 flex gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className={cx('h-1.5 flex-1 rounded-full', i < it.confidence ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-white/[.07]')} />)}</div>
      {open && (
        <div className="mt-4 space-y-3">
          <Field label="Question"><Input defaultValue={it.question} onBlur={(e) => update('interview', it.id, { question: e.target.value })} /></Field>
          <div><div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">My answer</div>
            <MarkdownEditor value={it.answer} onSave={(v) => update('interview', it.id, { answer: v })} minHeight={140} defaultMode="write" /></div>
          <Field label="Personal notes"><Textarea defaultValue={it.notes} onBlur={(e) => update('interview', it.id, { notes: e.target.value })} /></Field>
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
  const [newQ, setNewQ] = useState({ category: INTERVIEW_CATEGORIES[0] as string, question: '' });
  const [mockOpen, setMockOpen] = useState<MockSession | 'new' | null>(null);
  const [present, setPresent] = useState<MockSession | null>(null);
  useEffect(() => { if (sp.get('new')) { setTab('questions'); sp.delete('new'); setSp(sp, { replace: true }); setTimeout(() => document.getElementById('new-iq')?.focus(), 50); } }, [sp, setSp]);
  const avg = items.length ? Math.round((items.reduce((s, i) => s + i.confidence, 0) / (items.length * 3)) * 100) : 0;
  const shown = items.filter((i) => !cat || i.category === cat);
  const add = async () => { if (!newQ.question.trim()) return; await create('interview', { ...newQ, question: newQ.question.trim(), answer: '', notes: '', confidence: 0 }, 'iv'); setNewQ({ ...newQ, question: '' }); toast('Question added'); };
  return (
    <div>
      <PageHeader title="Interview Preparation" icon={<Brain />} accent="from-amber-500 to-rose-500"
        subtitle="Prepare for the Tutorial Assistant interview and future academic interviews: technical questions, teaching methodology and mock teaching demonstrations."
        actions={<Segmented value={tab} onChange={setTab} options={[{ value: 'questions', label: 'Questions', icon: <Brain size={13} /> }, { value: 'mock', label: 'Mock Teaching', icon: <Presentation size={13} /> }]} />} />
      {tab === 'questions' ? (
        <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
          <div className="space-y-4">
            <Card className="p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">Overall readiness</div>
              <div className="mt-2 text-3xl font-bold">{avg}%</div>
              <Progress value={avg} color="bg-emerald-500" className="mt-2" />
              <p className="mt-2 text-[11px] text-slate-500">Average of your self-rated confidence across {items.length} questions.</p>
            </Card>
            <Card className="p-2">
              <button type="button" onClick={() => setCat('')} className={cx('w-full rounded-lg px-3 py-1.5 text-left text-sm', !cat ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-200' : 'hover:bg-slate-50 dark:hover:bg-white/[.05]')}>All categories ({items.length})</button>
              {INTERVIEW_CATEGORIES.map((c) => {
                const cs = items.filter((i) => i.category === c);
                return <button key={c} type="button" onClick={() => setCat(c)} className={cx('flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm', cat === c ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-200' : 'hover:bg-slate-50 dark:hover:bg-white/[.05]')}><span className="truncate">{c}</span><span className="text-xs text-slate-400">{cs.length}</span></button>;
              })}
            </Card>
          </div>
          <div className="space-y-3">
            <Card className="flex flex-wrap gap-2 p-3">
              <Select aria-label="Category" value={newQ.category} onChange={(e) => setNewQ({ ...newQ, category: e.target.value })} className="!w-auto !py-1.5 !text-xs" options={INTERVIEW_CATEGORIES.map((c) => ({ value: c, label: c }))} />
              <Input id="new-iq" value={newQ.question} onChange={(e) => setNewQ({ ...newQ, question: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Add an interview question…" className="flex-1 !py-1.5" aria-label="New interview question" />
              <Button variant="primary" onClick={add}><Plus size={15} />Add</Button>
            </Card>
            {shown.map((it) => <ItemCard key={it.id} it={it} />)}
            {!shown.length && <p className="text-sm text-slate-500">No questions in this category yet.</p>}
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
