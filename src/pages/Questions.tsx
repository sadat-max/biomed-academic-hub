import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, FileQuestionMark, GraduationCap, Pencil, Plus, ShieldQuestion, Trash2, Copy } from 'lucide-react';
import { useQuestions } from '../data/hooks';
import { create, remove, update } from '../data/repo';
import { QUESTION_TYPES, type Difficulty, type Question, type QuestionType } from '../data/types';
import { courseLabel, useAcademic } from '../components/course';
import { MarkdownView } from '../components/Markdown';
import { Badge, Button, Card, EmptyState, Field, IconButton, Input, Modal, PageHeader, Segmented, Select, Textarea, confirmDelete, toast } from '../components/ui';

const blank = (): Partial<Question> => ({
  levelId: null, courseId: null, topicId: null, type: 'Short answer', difficulty: 'Medium', marks: 5, text: '', options: [], answer: '',
  explanation: '', markingScheme: '', reference: '', archived: false,
});

export function QuestionForm({ open, onClose, question, defaults }: { open: boolean; onClose: () => void; question?: Question; defaults?: Partial<Question> }) {
  const A = useAcademic();
  const [f, setF] = useState<Partial<Question>>(blank());
  const [dirty, setDirty] = useState(false);
  useEffect(() => { if (open) { setF(question ? { ...question } : { ...blank(), ...defaults }); setDirty(false); } }, [open, question]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = <K extends keyof Question>(k: K, v: Question[K]) => { setF((x) => ({ ...x, [k]: v })); setDirty(true); };
  const courses = A.courses.filter((c) => !c.archived && (!f.levelId || c.levelId === f.levelId));
  const topics = A.topics.filter((t) => t.courseId === f.courseId);
  const isMcq = f.type === 'Multiple choice';
  const save = async () => {
    if (!f.text?.trim()) { toast('Question text is required', 'err'); return; }
    const data = { ...f, options: isMcq ? (f.options ?? []).filter((o) => o.trim()) : [] };
    if (question) await update('questions', question.id, data); else await create('questions', data, 'q');
    toast(question ? 'Question updated' : 'Question added'); setDirty(false); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} dirty={dirty} wide title={question ? 'Edit question' : 'Add question'}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save question</Button></>}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Academic level"><Select value={f.levelId ?? ''} onChange={(e) => { s('levelId', e.target.value || null); }} options={[{ value: '', label: 'Any' }, ...A.levels.map((l) => ({ value: l.id, label: l.name }))]} /></Field>
        <Field label="Course"><Select value={f.courseId ?? ''} onChange={(e) => { const c = A.courses.find((x) => x.id === e.target.value); s('courseId', e.target.value || null); s('topicId', null); if (c) s('levelId', c.levelId); }} options={[{ value: '', label: '— None —' }, ...courses.map((c) => ({ value: c.id, label: courseLabel(c) }))]} /></Field>
        <Field label="Topic"><Select value={f.topicId ?? ''} onChange={(e) => s('topicId', e.target.value || null)} options={[{ value: '', label: '— None —' }, ...topics.map((t) => ({ value: t.id, label: t.title }))]} /></Field>
        <Field label="Question type"><Select value={f.type} onChange={(e) => s('type', e.target.value as QuestionType)} options={QUESTION_TYPES.map((t) => ({ value: t, label: t }))} /></Field>
        <Field label="Difficulty"><Select value={f.difficulty} onChange={(e) => s('difficulty', e.target.value as Difficulty)} options={['Easy', 'Medium', 'Hard'].map((d) => ({ value: d, label: d }))} /></Field>
        <Field label="Marks"><Input type="number" min={0} value={f.marks ?? 0} onChange={(e) => s('marks', Number(e.target.value))} /></Field>
        <Field label="Question (Markdown + LaTeX)" className="sm:col-span-3"><Textarea rows={4} value={f.text ?? ''} onChange={(e) => s('text', e.target.value)} placeholder="Calculate the current through a 220 Ω resistor connected to a 5 V supply." /></Field>
        {isMcq && (
          <div className="sm:col-span-3">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Options</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {[0, 1, 2, 3, 4].map((i) => <Input key={i} value={f.options?.[i] ?? ''} placeholder={`Option ${String.fromCharCode(65 + i)}`} onChange={(e) => { const o = [...(f.options ?? [])]; o[i] = e.target.value; s('options', o); }} />)}
            </div>
          </div>
        )}
        {f.type === 'True / False' && <Field label="Correct answer" className="sm:col-span-3"><Select value={f.answer || ''} onChange={(e) => s('answer', e.target.value)} options={[{ value: '', label: 'Select…' }, { value: 'True', label: 'True' }, { value: 'False', label: 'False' }]} /></Field>}
        {f.type !== 'True / False' && <Field label={isMcq ? 'Correct answer (e.g. B)' : 'Correct answer / model answer'} className="sm:col-span-3"><Textarea value={f.answer ?? ''} onChange={(e) => s('answer', e.target.value)} /></Field>}
        <Field label="Explanation" className="sm:col-span-3"><Textarea value={f.explanation ?? ''} onChange={(e) => s('explanation', e.target.value)} /></Field>
        <Field label="Marking scheme" className="sm:col-span-2"><Textarea value={f.markingScheme ?? ''} onChange={(e) => s('markingScheme', e.target.value)} placeholder="1 mark: correct formula; 2 marks: substitution…" /></Field>
        <Field label="Reference"><Textarea value={f.reference ?? ''} onChange={(e) => s('reference', e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

export function QuestionCard({ q, n, mode, onEdit, selectable }: { q: Question; n?: number; mode: 'learning' | 'assessment'; onEdit?: () => void; selectable?: React.ReactNode }) {
  const A = useAcademic();
  const [reveal, setReveal] = useState(false);
  const show = mode === 'learning' || reveal;
  const c = A.courses.find((x) => x.id === q.courseId);
  const t = A.topics.find((x) => x.id === q.topicId);
  return (
    <Card id={q.id} className="p-4">
      <div className="flex items-start gap-3">
        {selectable}
        {n != null && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">{n}</span>}
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap gap-1.5">
            <Badge tone="purple">{q.type}</Badge>
            <Badge tone={q.difficulty === 'Easy' ? 'emerald' : q.difficulty === 'Hard' ? 'rose' : 'amber'}>{q.difficulty}</Badge>
            <Badge>{q.marks} marks</Badge>
            {c && <Badge tone="blue">{c.code ?? c.name}</Badge>}
            {t && <Badge tone="cyan">{t.title}</Badge>}
          </div>
          <MarkdownView content={q.text} compact />
          {q.options.length > 0 && <ol className="mt-2 grid gap-1 text-sm sm:grid-cols-2">{q.options.map((o, i) => <li key={i} className="rounded-lg bg-slate-50 px-2 py-1 dark:bg-white/[.04]"><b>{String.fromCharCode(65 + i)}.</b> {o}</li>)}</ol>}
          {show ? (
            <div className="mt-3 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <div><b className="text-emerald-700 dark:text-emerald-300">Answer:</b> {q.answer ? <MarkdownView content={q.answer} compact /> : <i className="text-slate-400">Not provided</i>}</div>
              {q.explanation && <div><b>Explanation:</b> <MarkdownView content={q.explanation} compact /></div>}
              {q.markingScheme && <div><b>Marking scheme:</b> <MarkdownView content={q.markingScheme} compact /></div>}
              {q.reference && <div className="text-xs text-slate-500">Reference: {q.reference}</div>}
            </div>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          {mode === 'assessment' && <IconButton label={reveal ? 'Hide answer' : 'Reveal answer'} onClick={() => setReveal(!reveal)}>{reveal ? <EyeOff size={16} /> : <Eye size={16} />}</IconButton>}
          {onEdit && <IconButton label="Edit question" onClick={onEdit}><Pencil size={16} /></IconButton>}
          {onEdit && <IconButton label="Duplicate question" onClick={async () => { const { id: _i, ...rest } = q; await create('questions', rest, 'q'); toast('Question duplicated'); }}><Copy size={16} /></IconButton>}
          {onEdit && <IconButton label="Delete question" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete('this question')) { await remove('questions', q.id); toast('Question deleted'); } }}><Trash2 size={16} /></IconButton>}
        </div>
      </div>
    </Card>
  );
}

export function QuestionsPage() {
  const A = useAcademic();
  const qs = useQuestions() ?? [];
  const [sp, setSp] = useSearchParams();
  const [mode, setMode] = useState<'learning' | 'assessment'>('assessment');
  const [filters, setFilters] = useState({ level: '', course: '', type: '', difficulty: '', q: '' });
  const [editing, setEditing] = useState<Question | undefined>();
  const [creating, setCreating] = useState(false);
  useEffect(() => { if (sp.get('new')) { setCreating(true); sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);
  const set = (k: keyof typeof filters, v: string) => setFilters((f) => ({ ...f, [k]: v }));
  const list = qs.filter((q) => !q.archived && (!filters.level || q.levelId === filters.level) && (!filters.course || q.courseId === filters.course) && (!filters.type || q.type === filters.type)
    && (!filters.difficulty || q.difficulty === filters.difficulty) && (!filters.q || (q.text + q.answer).toLowerCase().includes(filters.q.toLowerCase())));
  const totalMarks = list.reduce((s, q) => s + (q.marks || 0), 0);
  if (A.loading) return null;
  return (
    <div>
      <PageHeader title="Question Bank" icon={<FileQuestionMark />} accent="from-rose-500 to-purple-600"
        subtitle={`${list.length} questions · ${totalMarks} marks. Learning Mode shows answers; Assessment Mode hides them until you reveal.`}
        actions={<>
          <Segmented value={mode} onChange={setMode} options={[{ value: 'learning', label: 'Learning Mode', icon: <GraduationCap size={13} /> }, { value: 'assessment', label: 'Assessment Mode', icon: <ShieldQuestion size={13} /> }]} />
          <Button variant="primary" onClick={() => setCreating(true)}><Plus size={16} />Add question</Button>
        </>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input value={filters.q} onChange={(e) => set('q', e.target.value)} placeholder="Search questions…" className="!w-56 !py-1.5" aria-label="Search questions" />
        <Select aria-label="Level" className="!w-auto !py-1.5 !text-xs" value={filters.level} onChange={(e) => set('level', e.target.value)} options={[{ value: '', label: 'All levels' }, ...A.levels.map((l) => ({ value: l.id, label: l.name }))]} />
        <Select aria-label="Course" className="!w-auto !max-w-xs !py-1.5 !text-xs" value={filters.course} onChange={(e) => set('course', e.target.value)} options={[{ value: '', label: 'All courses' }, ...A.courses.map((c) => ({ value: c.id, label: courseLabel(c) }))]} />
        <Select aria-label="Type" className="!w-auto !py-1.5 !text-xs" value={filters.type} onChange={(e) => set('type', e.target.value)} options={[{ value: '', label: 'All types' }, ...QUESTION_TYPES.map((t) => ({ value: t, label: t }))]} />
        <Select aria-label="Difficulty" className="!w-auto !py-1.5 !text-xs" value={filters.difficulty} onChange={(e) => set('difficulty', e.target.value)} options={[{ value: '', label: 'Any difficulty' }, ...['Easy', 'Medium', 'Hard'].map((d) => ({ value: d, label: d }))]} />
      </div>
      {!qs.length ? (
        <EmptyState icon={<FileQuestionMark />} title="Your question bank is empty" action={<Button variant="primary" onClick={() => setCreating(true)}><Plus size={15} />Add the first question</Button>}>
          Supports multiple choice, true/false, short answer, essay, numerical, circuit analysis, troubleshooting, practical, case study and oral questions.
        </EmptyState>
      ) : <div className="space-y-3">{list.map((q, i) => <QuestionCard key={q.id} q={q} n={i + 1} mode={mode} onEdit={() => setEditing(q)} />)}</div>}
      <QuestionForm open={creating} onClose={() => setCreating(false)} defaults={{ levelId: filters.level || null, courseId: filters.course || null }} />
      <QuestionForm open={!!editing} onClose={() => setEditing(undefined)} question={editing} />
    </div>
  );
}
