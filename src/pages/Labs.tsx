import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Copy, Download, FlaskConical, Pencil, Plus, Printer, ShieldAlert, Trash2 } from 'lucide-react';
import { usePractical, usePracticals } from '../data/hooks';
import { create, recordRecent, remove, update } from '../data/repo';
import { PRACTICAL_FIELDS, type Practical, type PracticalStatus } from '../data/types';
import { CourseCover, LevelPill, courseLabel, useAcademic } from '../components/course';
import { MarkdownEditor, MarkdownView } from '../components/Markdown';
import { Badge, BookmarkButton, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, VerificationBadge, confirmDelete, cx, download, toast } from '../components/ui';
import { NotFound } from './NotFound';

const ORIGIN: Record<Practical['origin'], { label: string; tone: 'amber' | 'purple' | 'blue' | 'emerald' }> = {
  transcript: { label: 'From transcript', tone: 'amber' },
  suggested: { label: 'Suggested — not a verified DIT practical', tone: 'purple' },
  user: { label: 'My practical', tone: 'blue' },
  official: { label: 'Official DIT practical', tone: 'emerald' },
};
const STATUS: { value: PracticalStatus; label: string }[] = [
  { value: 'placeholder', label: 'Placeholder' }, { value: 'drafting', label: 'Drafting' }, { value: 'review', label: 'Needs review' }, { value: 'ready', label: 'Ready for lab' },
];

export function PracticalCard({ p }: { p: Practical }) {
  const A = useAcademic();
  const c = A.courses.find((x) => x.id === p.courseId);
  const filled = PRACTICAL_FIELDS.filter((f) => p[f.key]?.trim()).length;
  return (
    <Link to={`/labs/${p.id}`} className="card-hover block rounded-2xl border border-slate-200 bg-white p-4 dark:border-night-700 dark:bg-night-850">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300"><FlaskConical size={18} /></span>
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[11px] text-slate-500">Practical {p.number} · {c?.code ?? c?.name}</div>
          <div className="font-semibold leading-snug">{p.title}</div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5"><Badge tone={ORIGIN[p.origin].tone}>{ORIGIN[p.origin].label}</Badge><Badge tone={p.status === 'ready' ? 'emerald' : 'slate'}>{STATUS.find((s) => s.value === p.status)?.label}</Badge></div>
      <div className="mt-3 text-[11px] text-slate-500">{filled} of {PRACTICAL_FIELDS.length} template sections written</div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-night-700"><div className="h-full rounded-full bg-amber-500" style={{ width: `${(filled / PRACTICAL_FIELDS.length) * 100}%` }} /></div>
    </Link>
  );
}

export function NewPracticalForm({ open, onClose, courseId }: { open: boolean; onClose: () => void; courseId?: string }) {
  const A = useAcademic();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState(courseId ?? '');
  const [number, setNumber] = useState('');
  const [origin, setOrigin] = useState<Practical['origin']>('user');
  useEffect(() => { if (open) { setTitle(''); setCourse(courseId ?? ''); setNumber(''); setOrigin('user'); } }, [open, courseId]);
  const save = async () => {
    if (!title.trim() || !course) { toast('Title and course are required', 'err'); return; }
    const empty = Object.fromEntries(PRACTICAL_FIELDS.map((f) => [f.key, '']));
    const id = await create('practicals', { ...empty, courseId: course, title: title.trim(), number: number || String(A.practicals.filter((p) => p.courseId === course).length + 1), origin, verification: origin === 'official' ? 'verified' : origin === 'suggested' ? 'supplementary' : 'pending', status: 'drafting', archived: false }, 'prac');
    toast('Practical created'); onClose(); nav(`/labs/${id}?edit=1`);
  };
  return (
    <Modal open={open} onClose={onClose} dirty={!!title} title="New laboratory practical" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Create</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Practical title" className="sm:col-span-2"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Verification of Ohm's Law" /></Field>
        <Field label="Course"><Select value={course} onChange={(e) => setCourse(e.target.value)} options={[{ value: '', label: 'Select course…' }, ...A.courses.filter((c) => !c.archived).map((c) => ({ value: c.id, label: courseLabel(c) }))]} /></Field>
        <Field label="Practical number"><Input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="auto" /></Field>
        <Field label="Origin" className="sm:col-span-2"><Select value={origin} onChange={(e) => setOrigin(e.target.value as Practical['origin'])}
          options={[{ value: 'user', label: 'My own practical' }, { value: 'official', label: 'Official DIT practical (from an official manual)' }, { value: 'suggested', label: 'Suggested / idea (not verified)' }]} /></Field>
      </div>
    </Modal>
  );
}

export function LabsPage() {
  const A = useAcademic();
  const all = usePracticals() ?? [];
  const [sp, setSp] = useSearchParams();
  const [level, setLevel] = useState(sp.get('level') ?? '');
  const [origin, setOrigin] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => { if (sp.get('new')) { setOpen(true); sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);
  if (A.loading) return null;
  const list = all.filter((p) => {
    const c = A.courses.find((x) => x.id === p.courseId);
    return !p.archived && c && !c.archived && (!level || c.levelId === level) && (!origin || p.origin === origin) && (!q || (p.title + ' ' + c.name + ' ' + (c.code ?? '')).toLowerCase().includes(q.toLowerCase()));
  });
  const courses = A.courses.filter((c) => list.some((p) => p.courseId === c.id));
  return (
    <div>
      <PageHeader title="Laboratory Manuals" icon={<FlaskConical />} accent="from-amber-500 to-orange-500"
        subtitle="Reusable practical templates for every course. Transcript statements, suggested placeholders and your own practicals are labelled separately."
        actions={<Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} />New practical</Button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search practicals…" className="!w-64 !py-1.5" aria-label="Search practicals" />
        <Select aria-label="Level" className="!w-auto !py-1.5 !text-xs" value={level} onChange={(e) => setLevel(e.target.value)} options={[{ value: '', label: 'All levels' }, ...A.levels.map((l) => ({ value: l.id, label: l.name }))]} />
        <Select aria-label="Origin" className="!w-auto !py-1.5 !text-xs" value={origin} onChange={(e) => setOrigin(e.target.value)} options={[{ value: '', label: 'All origins' }, ...Object.entries(ORIGIN).map(([k, v]) => ({ value: k, label: v.label }))]} />
      </div>
      <div className="mb-5 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
        <ShieldAlert size={20} className="shrink-0" />
        <p>Clinical equipment practicals must be supervised and use simulators or training units — never live patients. Servicing of radiation-producing equipment (X-ray, CT, LINAC) is restricted to authorised personnel; related practicals here are familiarisation only.</p>
      </div>
      {!list.length ? <EmptyState icon={<FlaskConical />} title="No practicals found" /> : courses.map((c) => (
        <section key={c.id} className="mb-6">
          <div className="mb-2 flex items-center gap-2"><LevelPill level={A.levelOf(c.levelId)} /><Link to={`/courses/${c.id}?tab=labs`} className="font-semibold hover:text-blue-600">{courseLabel(c)}</Link></div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{list.filter((p) => p.courseId === c.id).map((p) => <PracticalCard key={p.id} p={p} />)}</div>
        </section>
      ))}
      <NewPracticalForm open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export function practicalToMarkdown(p: Practical, courseName: string, levelName: string) {
  return [`# Practical ${p.number}: ${p.title}`, `**Course:** ${courseName}  \n**Level:** ${levelName}  \n**Origin:** ${ORIGIN[p.origin].label}`, '',
    ...PRACTICAL_FIELDS.map((f) => `## ${f.label}\n\n${p[f.key]?.trim() || '_To be completed._'}\n`)].join('\n');
}

export function LabDetail() {
  const { id } = useParams();
  const p = usePractical(id);
  const A = useAcademic();
  const [sp, setSp] = useSearchParams();
  const editing = sp.get('edit') === '1';
  const nav = useNavigate();
  useEffect(() => { if (p) recordRecent('practical', p.title, `/labs/${p.id}`); }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (p === undefined || A.loading) return null;
  if (!p) return <NotFound />;
  const c = A.courses.find((x) => x.id === p.courseId);
  const lv = c ? A.levelOf(c.levelId) : undefined;
  const setEdit = (v: boolean) => { if (v) sp.set('edit', '1'); else sp.delete('edit'); setSp(sp, { replace: true }); };
  return (
    <div className="animate-fadein">
      <Card className="mb-5 flex flex-col gap-4 p-5 md:flex-row md:items-center">
        {c && <CourseCover course={c} small className="hidden h-20 w-24 shrink-0 md:block" />}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2"><LevelPill level={lv} /><Badge tone={ORIGIN[p.origin].tone}>{ORIGIN[p.origin].label}</Badge><VerificationBadge v={p.verification} /></div>
          <h1 className="mt-2 text-2xl font-bold">Practical {p.number}: {p.title}</h1>
          {c && <Link to={`/courses/${c.id}?tab=labs`} className="text-sm text-blue-600 hover:underline dark:text-blue-400">{courseLabel(c)}</Link>}
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          <Select aria-label="Status" value={p.status} onChange={(e) => update('practicals', p.id, { status: e.target.value })} className="!w-auto !py-1.5 !text-xs" options={STATUS} />
          <Select aria-label="Origin" value={p.origin} onChange={(e) => update('practicals', p.id, { origin: e.target.value, verification: e.target.value === 'official' ? 'verified' : p.verification })} className="!w-auto !py-1.5 !text-xs"
            options={Object.entries(ORIGIN).map(([k, v]) => ({ value: k, label: v.label.split(' —')[0] }))} />
          <Button variant={editing ? 'primary' : 'secondary'} onClick={() => setEdit(!editing)}><Pencil size={15} />{editing ? 'Done editing' : 'Edit'}</Button>
          <BookmarkButton kind="practical" entityId={p.id} title={p.title} path={`/labs/${p.id}`} />
          <Button size="icon" aria-label="Print laboratory manual" title="Print laboratory manual" onClick={() => window.print()}><Printer size={16} /></Button>
          <Button size="icon" aria-label="Export as Markdown" title="Export as Markdown" onClick={() => download(`practical-${p.number}-${p.title.replace(/\W+/g, '-')}.md`, practicalToMarkdown(p, c ? courseLabel(c) : '', lv?.name ?? ''), 'text/markdown')}><Download size={16} /></Button>
          <Button size="icon" aria-label="Duplicate practical" title="Duplicate practical" onClick={async () => { const { id: _i, ...rest } = p; const nid = await create('practicals', { ...rest, title: `${p.title} (copy)`, origin: 'user', status: 'drafting' }, 'prac'); toast('Duplicated'); nav(`/labs/${nid}`); }}><Copy size={16} /></Button>
          <Button size="icon" aria-label="Delete practical" title="Delete practical" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`practical “${p.title}”`)) { await remove('practicals', p.id); toast('Deleted'); nav('/labs'); } }}><Trash2 size={16} /></Button>
        </div>
      </Card>
      {p.origin === 'suggested' && (
        <div className="mb-4 flex gap-2 rounded-xl bg-purple-50 px-4 py-3 text-sm text-purple-900 dark:bg-purple-500/10 dark:text-purple-100"><AlertTriangle size={16} className="mt-0.5 shrink-0" />This is a suggested placeholder, not a verified DIT practical. Check it against the official laboratory manual before use.</div>
      )}
      {editing && <div className="mb-3 flex items-center gap-3"><Field label="Title" className="flex-1"><Input defaultValue={p.title} onBlur={(e) => e.target.value.trim() && update('practicals', p.id, { title: e.target.value.trim() })} /></Field><Field label="Number" className="w-32"><Input defaultValue={p.number} onBlur={(e) => update('practicals', p.id, { number: e.target.value })} /></Field></div>}
      <div className="space-y-4">
        {PRACTICAL_FIELDS.map((f, i) => (
          <Card key={f.key} className={cx('print-avoid p-5', f.key === 'safety' && 'border-rose-200 dark:border-rose-500/30')}>
            <h2 className={cx('mb-2 flex items-center gap-2 font-semibold', f.key === 'safety' && 'text-rose-700 dark:text-rose-300')}>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-500 dark:bg-night-700">{i + 1}</span>{f.label}
            </h2>
            {editing ? <MarkdownEditor value={p[f.key]} onSave={(v) => update('practicals', p.id, { [f.key]: v })} minHeight={120} defaultMode="write" />
              : p[f.key]?.trim() ? <MarkdownView content={p[f.key]} compact /> : <p className="text-sm italic text-slate-400">To be completed.</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}
