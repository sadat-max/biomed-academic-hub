import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ClipboardCheck, FileText, Pencil, Plus, Printer, Trash2, X } from 'lucide-react';
import { useAssessments, useQuestions } from '../data/hooks';
import { create, remove, update } from '../data/repo';
import type { Assessment, Question } from '../data/types';
import { courseLabel, useAcademic } from '../components/course';
import { MarkdownView } from '../components/Markdown';
import { Badge, Button, Card, EmptyState, Field, IconButton, Input, Modal, PageHeader, Select, Textarea, confirmDelete, toast } from '../components/ui';
import { NotFound } from './NotFound';

const KINDS: Assessment['kind'][] = ['Quiz', 'Test', 'Examination', 'Assignment'];

function Builder({ open, onClose, a, defaults }: { open: boolean; onClose: () => void; a?: Assessment; defaults?: Partial<Assessment> }) {
  const A = useAcademic();
  const qs = useQuestions() ?? [];
  const [f, setF] = useState<Partial<Assessment>>({});
  const [filter, setFilter] = useState({ course: '', q: '' });
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (open) {
      const init = a ? { ...a } : { title: '', kind: 'Quiz' as const, courseId: null, instructions: 'Answer ALL questions.', durationMin: 60, questionIds: [], archived: false, ...defaults };
      setF(init); setFilter({ course: init.courseId ?? '', q: '' }); setDirty(false);
    }
  }, [open, a]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = <K extends keyof Assessment>(k: K, v: Assessment[K]) => { setF((x) => ({ ...x, [k]: v })); setDirty(true); };
  const ids = f.questionIds ?? [];
  const selected = ids.map((id) => qs.find((q) => q.id === id)).filter(Boolean) as Question[];
  const pool = qs.filter((q) => !q.archived && !ids.includes(q.id) && (!filter.course || q.courseId === filter.course) && (!filter.q || q.text.toLowerCase().includes(filter.q.toLowerCase())));
  const move = (i: number, d: number) => { const n = [...ids]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; s('questionIds', n); };
  const save = async () => {
    if (!f.title?.trim()) { toast('Title is required', 'err'); return; }
    if (a) await update('assessments', a.id, f); else await create('assessments', f, 'asmt');
    toast('Assessment saved'); setDirty(false); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} dirty={dirty} wide="xl" title={a ? 'Edit assessment' : 'Assessment builder'}
      footer={<><span className="mr-auto self-center text-sm text-slate-500">{selected.length} questions · {selected.reduce((t, q) => t + q.marks, 0)} marks</span><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Title" className="sm:col-span-2"><Input value={f.title ?? ''} onChange={(e) => s('title', e.target.value)} placeholder="e.g. BET 04112 Quiz 1 — DC circuits" /></Field>
        <Field label="Type"><Select value={f.kind} onChange={(e) => s('kind', e.target.value as Assessment['kind'])} options={KINDS.map((k) => ({ value: k, label: k }))} /></Field>
        <Field label="Duration (min)"><Input type="number" value={f.durationMin ?? ''} onChange={(e) => s('durationMin', e.target.value ? Number(e.target.value) : null)} /></Field>
        <Field label="Course" className="sm:col-span-2"><Select value={f.courseId ?? ''} onChange={(e) => { s('courseId', e.target.value || null); setFilter((x) => ({ ...x, course: e.target.value })); }} options={[{ value: '', label: '— None —' }, ...A.courses.map((c) => ({ value: c.id, label: courseLabel(c) }))]} /></Field>
        <Field label="Instructions" className="sm:col-span-2"><Textarea rows={2} value={f.instructions ?? ''} onChange={(e) => s('instructions', e.target.value)} /></Field>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-bold">Question bank</h3>
          <div className="mb-2 flex gap-2">
            <Input value={filter.q} onChange={(e) => setFilter((x) => ({ ...x, q: e.target.value }))} placeholder="Search…" className="!py-1.5" aria-label="Search bank" />
            <Select aria-label="Course filter" value={filter.course} onChange={(e) => setFilter((x) => ({ ...x, course: e.target.value }))} className="!py-1.5 !text-xs" options={[{ value: '', label: 'All courses' }, ...A.courses.map((c) => ({ value: c.id, label: c.code ?? c.name }))]} />
          </div>
          <div className="max-h-80 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-white/[.08]">
            {!pool.length && <p className="p-3 text-sm text-slate-500">No more questions. <Link to="/questions?new=1" className="text-blue-600">Add questions to the bank</Link>.</p>}
            {pool.map((q) => (
              <button key={q.id} type="button" onClick={() => s('questionIds', [...ids, q.id])} className="flex w-full items-start gap-2 rounded-lg p-2 text-left text-sm hover:bg-blue-50 dark:hover:bg-white/[.05]">
                <Plus size={15} className="mt-0.5 shrink-0 text-blue-600" /><span className="line-clamp-2 flex-1">{q.text}</span><Badge>{q.marks}m</Badge>
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-bold">Selected questions (in paper order)</h3>
          <div className="max-h-[22rem] space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-white/[.08]">
            {!selected.length && <p className="p-3 text-sm text-slate-500">Click questions on the left to add them.</p>}
            {selected.map((q, i) => (
              <div key={q.id} className="flex items-start gap-2 rounded-lg bg-slate-50 p-2 text-sm dark:bg-white/[.04]">
                <b className="w-6 shrink-0">{i + 1}.</b><span className="line-clamp-2 flex-1">{q.text}</span><Badge>{q.marks}m</Badge>
                <IconButton label="Move up" className="!h-7 !w-7" onClick={() => move(i, -1)}><ArrowUp size={14} /></IconButton>
                <IconButton label="Move down" className="!h-7 !w-7" onClick={() => move(i, 1)}><ArrowDown size={14} /></IconButton>
                <IconButton label="Remove" className="!h-7 !w-7" onClick={() => s('questionIds', ids.filter((x) => x !== q.id))}><X size={14} /></IconButton>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export function AssessmentsPage() {
  const A = useAcademic();
  const list = (useAssessments() ?? []).filter((a) => !a.archived);
  const qs = useQuestions() ?? [];
  const [sp, setSp] = useSearchParams();
  const [editing, setEditing] = useState<Assessment | undefined>();
  const [creating, setCreating] = useState<Partial<Assessment> | null>(null);
  useEffect(() => {
    if (sp.get('new')) { setCreating({ courseId: sp.get('course'), kind: (sp.get('kind') as Assessment['kind']) ?? 'Quiz' }); setSp({}, { replace: true }); }
    const o = sp.get('open'); if (o && list.length) { setEditing(list.find((x) => x.id === o)); setSp({}, { replace: true }); }
  }, [sp, list.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <PageHeader title="Assessment Builder" icon={<ClipboardCheck />} accent="from-purple-600 to-indigo-500"
        subtitle="Create quizzes, tests, examinations and assignments by selecting questions from the question bank. Print the paper and a separate marking scheme."
        actions={<Button variant="primary" onClick={() => setCreating({})}><Plus size={16} />New assessment</Button>} />
      {!list.length ? (
        <EmptyState icon={<ClipboardCheck />} title="No assessments yet" action={<Button variant="primary" onClick={() => setCreating({})}><Plus size={15} />Build one</Button>}>
          {qs.length ? `You have ${qs.length} questions in the bank to choose from.` : 'Start by adding questions to the Question Bank.'}
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => {
            const c = A.courses.find((x) => x.id === a.courseId);
            const marks = a.questionIds.reduce((t, id) => t + (qs.find((q) => q.id === id)?.marks ?? 0), 0);
            return (
              <Card key={a.id} className="card-hover p-5">
                <div className="flex items-start justify-between"><Badge tone="purple">{a.kind}</Badge>
                  <div className="flex"><IconButton label="Edit" onClick={() => setEditing(a)}><Pencil size={15} /></IconButton>
                    <IconButton label="Delete" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`“${a.title}”`)) { await remove('assessments', a.id); toast('Deleted'); } }}><Trash2 size={15} /></IconButton></div>
                </div>
                <h3 className="mt-2 font-semibold">{a.title}</h3>
                <p className="text-xs text-slate-500">{c ? courseLabel(c) : 'No course'} · {a.questionIds.length} questions · {marks} marks{a.durationMin ? ` · ${a.durationMin} min` : ''}</p>
                <div className="mt-4 flex gap-2">
                  <Link to={`/assessments/${a.id}/print`}><Button size="sm"><Printer size={14} />Question paper</Button></Link>
                  <Link to={`/assessments/${a.id}/print?scheme=1`}><Button size="sm"><FileText size={14} />Marking scheme</Button></Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <Builder open={!!creating} onClose={() => setCreating(null)} defaults={creating ?? {}} />
      <Builder open={!!editing} onClose={() => setEditing(undefined)} a={editing} />
    </div>
  );
}

export function AssessmentPrint() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const scheme = sp.get('scheme') === '1';
  const list = useAssessments();
  const qs = useQuestions() ?? [];
  const A = useAcademic();
  if (!list || A.loading) return null;
  const a = list.find((x) => x.id === id);
  if (!a) return <NotFound />;
  const c = A.courses.find((x) => x.id === a.courseId);
  const items = a.questionIds.map((qid) => qs.find((q) => q.id === qid)).filter(Boolean) as Question[];
  const marks = items.reduce((t, q) => t + q.marks, 0);
  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap gap-2">
        <Link to="/assessments"><Button>Back</Button></Link>
        <Link to={`/assessments/${a.id}/print${scheme ? '' : '?scheme=1'}`}><Button>{scheme ? 'Show question paper' : 'Show marking scheme'}</Button></Link>
        <Button variant="primary" onClick={() => window.print()}><Printer size={15} />Print</Button>
      </div>
      <Card className="mx-auto max-w-3xl p-8 sm:p-12">
        <div className="border-b-2 border-slate-800 pb-4 text-center dark:border-slate-300">
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">{c ? A.levelOf(c.levelId)?.name : ''}</div>
          <h1 className="mt-1 text-xl font-bold">{c ? courseLabel(c) : ''}</h1>
          <h2 className="text-lg font-semibold">{a.title}{scheme ? ' — MARKING SCHEME' : ''}</h2>
          <div className="mt-2 flex justify-center gap-6 text-sm"><span>Total marks: <b>{marks}</b></span>{a.durationMin && <span>Time: <b>{a.durationMin} minutes</b></span>}</div>
        </div>
        {!scheme && a.instructions && <div className="mt-4 text-sm"><b>Instructions:</b> <MarkdownView content={a.instructions} compact /></div>}
        {!scheme && <div className="mt-3 grid grid-cols-2 gap-4 text-sm"><div>Name: ________________________</div><div>Registration No.: ______________</div></div>}
        <ol className="mt-6 space-y-6">
          {items.map((q, i) => (
            <li key={q.id} className="print-avoid">
              <div className="flex gap-3"><b>{i + 1}.</b><div className="flex-1"><MarkdownView content={q.text} compact />
                {q.options.length > 0 && <ol className="mt-1 list-none space-y-0.5 text-sm">{q.options.map((o, k) => <li key={k}>({String.fromCharCode(97 + k)}) {o}</li>)}</ol>}
                {scheme && (
                  <div className="mt-2 rounded-lg border border-slate-300 p-3 text-sm dark:border-white/[.12]">
                    <div><b>Answer:</b> <MarkdownView content={q.answer || '—'} compact /></div>
                    {q.markingScheme && <div className="mt-1"><b>Marking:</b> <MarkdownView content={q.markingScheme} compact /></div>}
                  </div>
                )}
              </div><span className="shrink-0 text-sm font-semibold">[{q.marks}]</span></div>
            </li>
          ))}
        </ol>
        {!items.length && <p className="mt-6 text-center text-sm text-slate-500">No questions selected yet.</p>}
      </Card>
    </div>
  );
}
