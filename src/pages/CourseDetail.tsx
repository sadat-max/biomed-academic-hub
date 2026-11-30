import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Archive, BookOpen, ClipboardCheck, ClipboardList, FileQuestionMark, FlaskConical, Image as ImageIcon, Info, LayoutDashboard,
  Library, ListTree, MonitorPlay, NotebookPen, Pencil, Plus, Printer, Trash2, Users,
} from 'lucide-react';
import { useAssessments, useCourse, useCourseLessons, useCourseTopics, usePlans, usePracticals, useQuestions, useResources } from '../data/hooks';
import { deleteCourse, recordRecent, update } from '../data/repo';
import { PREP_STATUS, type Course, type PrepStatus } from '../data/types';
import { CourseCover, CourseForm, LevelPill, courseLabel, levelAccent, useAcademic } from '../components/course';
import { MarkdownEditor, MarkdownView } from '../components/Markdown';
import { TopicTree } from '../components/TopicTree';
import { Badge, BookmarkButton, Button, Card, EmptyState, PrepBadge, Progress, Ring, Select, VerificationBadge, confirmDelete, cx, toast } from '../components/ui';
import { NotFound } from './NotFound';
import { PlanForm, PlanList } from './Workspace';
import { PracticalCard, NewPracticalForm } from './Labs';
import { QuestionCard, QuestionForm } from './Questions';
import { ResourceForm, ResourceList } from './Resources';

const TABS: { id: string; label: string; icon: ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={15} /> },
  { id: 'topics', label: 'Topics', icon: <ListTree size={15} /> },
  { id: 'notes', label: 'Lecture Notes', icon: <BookOpen size={15} /> },
  { id: 'tutorials', label: 'Tutorials', icon: <Users size={15} /> },
  { id: 'labs', label: 'Laboratory & Practicals', icon: <FlaskConical size={15} /> },
  { id: 'diagrams', label: 'Diagrams & Illustrations', icon: <ImageIcon size={15} /> },
  { id: 'simulations', label: 'Simulations', icon: <MonitorPlay size={15} /> },
  { id: 'assignments', label: 'Assignments', icon: <ClipboardList size={15} /> },
  { id: 'quizzes', label: 'Quizzes', icon: <ClipboardCheck size={15} /> },
  { id: 'exams', label: 'Examination Questions', icon: <FileQuestionMark size={15} /> },
  { id: 'references', label: 'References', icon: <Library size={15} /> },
  { id: 'teaching', label: 'Teaching Notes', icon: <NotebookPen size={15} /> },
];

const OVERVIEW_FIELDS: { key: keyof Course; label: string; hint: string }[] = [
  { key: 'description', label: 'Course description', hint: 'Summarise the module once the official description is available.' },
  { key: 'objectives', label: 'Course objectives', hint: 'Add from the official module specification.' },
  { key: 'outcomes', label: 'Learning outcomes', hint: 'Official learning outcomes have not been entered. Do not rely on placeholders.' },
  { key: 'prerequisites', label: 'Prerequisites', hint: 'No official prerequisites recorded.' },
  { key: 'textbooks', label: 'Recommended textbooks', hint: 'List recommended texts (title, author, edition).' },
  { key: 'labEquipment', label: 'Required laboratory equipment', hint: 'Equipment and consumables needed for practicals.' },
  { key: 'teachingMethods', label: 'Teaching methods', hint: 'Lectures, tutorials, demonstrations, group work…' },
  { key: 'assessmentMethods', label: 'Assessment methods', hint: 'Official assessment weightings have not been entered.' },
];

export function CourseDetail() {
  const { courseId } = useParams();
  const course = useCourse(courseId);
  const topics = useCourseTopics(courseId) ?? [];
  const lessons = useCourseLessons(courseId) ?? [];
  const A = useAcademic();
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') ?? 'overview';
  const [editing, setEditing] = useState(false);
  const nav = useNavigate();

  useEffect(() => { if (course) recordRecent('course', courseLabel(course), `/courses/${course.id}`); }, [course?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (A.loading || course === undefined) return null;
  if (!course) return <NotFound />;
  const level = A.levelOf(course.levelId);
  const sem = A.semesterOf(course.semesterId);
  const p = A.progress.get(course.id);
  const acc = levelAccent(level);
  const setTab = (t: string) => { const n = new URLSearchParams(sp); n.set('tab', t); setSp(n, { replace: true }); };

  return (
    <div className="animate-fadein">
      {/* Header */}
      <Card className="relative mb-5 overflow-hidden">
        <div className={cx('absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r', acc.grad)} />
        <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center">
          <CourseCover course={course} className="h-28 w-full shrink-0 md:w-44" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <LevelPill level={level} />
              <VerificationBadge v={course.verification} />
              <PrepBadge s={course.prepStatus} />
              {course.collection === 'supplementary' && <Badge tone="purple">Supplementary collection</Badge>}
              {course.archived && <Badge tone="rose">Archived</Badge>}
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-[28px]">
              {course.code && <span className="mr-2 font-mono text-[0.8em] text-slate-500 dark:text-slate-400">{course.code} —</span>}{course.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {level?.name} | {sem?.name ?? 'Semester not specified'} | {course.credits != null ? `${course.credits} Credits` : 'Credits not specified'} | {course.category}
              {course.aliases.length > 0 && <> | Also listed as: {course.aliases.join('; ')}</>}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <Ring value={p?.percent ?? 0} size={72} color={acc.hex} />
              <div className="mt-1 text-[11px] text-slate-500">Prepared</div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex gap-1">
                <BookmarkButton kind="course" entityId={course.id} title={courseLabel(course)} path={`/courses/${course.id}`} />
                <Button size="icon" aria-label="Edit course" title="Edit course" onClick={() => setEditing(true)}><Pencil size={16} /></Button>
                <Button size="icon" aria-label="Print course outline" title="Print course outline" onClick={() => window.print()}><Printer size={16} /></Button>
              </div>
              <div className="flex gap-1">
                <Button size="icon" aria-label={course.archived ? 'Restore course' : 'Archive course'} title={course.archived ? 'Restore course' : 'Archive course'}
                  onClick={async () => { await update('courses', course.id, { archived: !course.archived }); toast(course.archived ? 'Course restored' : 'Course archived'); }}><Archive size={16} /></Button>
                <Button size="icon" aria-label="Delete course" title="Delete course" className="hover:!text-rose-600"
                  onClick={async () => { if (confirmDelete(`“${course.name}” with all its topics, lessons and practicals`)) { await deleteCourse(course.id); toast('Course deleted'); nav('/courses'); } }}><Trash2 size={16} /></Button>
              </div>
            </div>
          </div>
        </div>
        <div className="no-print scroll-thin flex gap-1 overflow-x-auto border-t border-slate-100 px-3 dark:border-white/[.08]" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={cx('relative flex shrink-0 items-center gap-1.5 px-3 py-3 text-[13px] font-semibold transition focus-ring',
                tab === t.id ? 'text-blue-700 dark:text-blue-300' : 'text-slate-500 hover:text-ink dark:hover:text-white')}>
              {t.icon}{t.label}
              {tab === t.id && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-blue-600 dark:bg-blue-400" />}
            </button>
          ))}
        </div>
      </Card>

      {tab === 'overview' && <OverviewTab course={course} p={p} topics={topics.length} lessons={lessons.length} />}
      {tab === 'topics' && <TopicTree course={course} topics={topics} lessons={lessons} />}
      {tab === 'notes' && <NotesTab course={course} topics={topics} lessons={lessons} />}
      {tab === 'tutorials' && <PlansTab course={course} kinds={['Tutorial']} title="Tutorial sessions" />}
      {tab === 'labs' && <LabsTab course={course} />}
      {tab === 'diagrams' && <ResourcesTab course={course} types={['Image']} title="Diagrams & illustrations" />}
      {tab === 'simulations' && <SimulationsTab course={course} />}
      {tab === 'assignments' && <><PlansTab course={course} kinds={['Assignment']} title="Assignments" /><div className="mt-6"><AssessTab course={course} kinds={['Assignment']} /></div></>}
      {tab === 'quizzes' && <AssessTab course={course} kinds={['Quiz', 'Test']} />}
      {tab === 'exams' && <><QuestionsTab course={course} /><div className="mt-6"><AssessTab course={course} kinds={['Examination']} /></div></>}
      {tab === 'references' && <ReferencesTab course={course} />}
      {tab === 'teaching' && (
        <Card className="p-5">
          <h2 className="mb-1 font-semibold">Teaching notes</h2>
          <p className="mb-3 text-xs text-slate-500">Private notes for delivering this course: pacing, examples that worked, common student difficulties.</p>
          <MarkdownEditor value={course.teachingNotes} onSave={(v) => update('courses', course.id, { teachingNotes: v })} />
        </Card>
      )}
      <CourseForm open={editing} onClose={() => setEditing(false)} course={course} />
    </div>
  );
}

function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-semibold">{title}</h2>{action}</div>
      {children}
    </Card>
  );
}

function EditableBlock({ course, field, label, hint }: { course: Course; field: keyof Course; label: string; hint: string }) {
  const [edit, setEdit] = useState(false);
  const value = String(course[field] ?? '');
  return (
    <Card solid className="print-avoid p-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold">{label}</h3>
        <Button size="sm" variant={edit ? 'primary' : 'ghost'} onClick={() => setEdit(!edit)}>{edit ? 'Done' : <><Pencil size={13} />Edit</>}</Button>
      </div>
      {edit ? <MarkdownEditor value={value} onSave={(v) => update('courses', course.id, { [field]: v })} minHeight={140} defaultMode="write" />
        : value.trim() ? <MarkdownView content={value} compact />
          : <p className="rounded-xl border border-dashed border-slate-200 px-3 py-3 text-sm italic text-slate-400 dark:border-white/[.12]">{hint}</p>}
    </Card>
  );
}

function OverviewTab({ course, p, topics, lessons }: { course: Course; p?: import('../lib/progress').CourseProgress; topics: number; lessons: number }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="grid gap-4 md:grid-cols-2">
        {OVERVIEW_FIELDS.map((f) => <EditableBlock key={f.key} course={course} field={f.key} label={f.label} hint={f.hint} />)}
      </div>
      <div className="space-y-4">
        <Section title="Course preparation progress">
          <Select aria-label="Preparation status" value={course.prepStatus} onChange={(e) => update('courses', course.id, { prepStatus: e.target.value as PrepStatus })}
            options={PREP_STATUS.map((s) => ({ value: s.value, label: s.label }))} />
          <div className="mt-4 space-y-3 text-sm">
            <ProgressLine label="Teaching preparation" value={p?.percent ?? 0} detail={`${(p?.topicsPrepared ?? 0) + (p?.lessonsCompleted ?? 0)} of ${topics + lessons} topics + lessons`} color="bg-blue-600" />
            <ProgressLine label="Personal study" value={p?.studyPercent ?? 0} detail={`${p?.topicsStudied ?? 0} of ${topics} topics studied`} color="bg-emerald-600" />
            <ProgressLine label="Practical manuals ready" value={p?.practicals ? Math.round((p.practicalsReady / p.practicals) * 100) : 0} detail={`${p?.practicalsReady ?? 0} of ${p?.practicals ?? 0}`} color="bg-amber-500" />
          </div>
          <p className="mt-3 text-[11px] text-slate-500">The status is set by you. Imported outlines never count as completed.</p>
        </Section>
        <Section title="Practical / laboratory work">
          <div className="mb-2"><Badge tone={course.hasPractical ? 'amber' : course.hasPractical === false ? 'slate' : 'rose'}>
            {course.hasPractical ? 'Has practical work' : course.hasPractical === false ? 'Theory only (per source)' : 'Practical information not provided'}</Badge></div>
          {course.practicalSummary && <p className="text-sm text-slate-600 dark:text-slate-300">“{course.practicalSummary}”</p>}
        </Section>
        <Section title="Source and verification">
          <div className="mb-2 flex items-center gap-2"><VerificationBadge v={course.verification} /></div>
          <Select aria-label="Verification status" value={course.verification} onChange={(e) => update('courses', course.id, { verification: e.target.value })}
            options={[{ value: 'verified', label: 'Verified (official document)' }, { value: 'pending', label: 'Pending Verification' }, { value: 'supplementary', label: 'Supplementary' }]} />
          {course.sourceNotes ? <div className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200"><Info size={14} className="mt-0.5 shrink-0" /><div className="space-y-2 whitespace-pre-line">{course.sourceNotes}</div></div>
            : <p className="mt-3 text-xs text-slate-500">No source notes.</p>}
        </Section>
      </div>
    </div>
  );
}

function ProgressLine({ label, value, detail, color }: { label: string; value: number; detail: string; color: string }) {
  return <div><div className="mb-1 flex justify-between text-xs"><span className="font-medium">{label}</span><span className="font-semibold">{value}%</span></div><Progress value={value} color={color} /><div className="mt-0.5 text-[11px] text-slate-500">{detail}</div></div>;
}

function NotesTab({ course, topics, lessons }: { course: Course; topics: import('../data/types').Topic[]; lessons: import('../data/types').Lesson[] }) {
  const live = lessons.filter((l) => !l.archived);
  if (!topics.length) return <EmptyState icon={<BookOpen />} title="Add topics first" action={<Link to={`/courses/${course.id}?tab=topics`}><Button variant="primary">Go to Topics</Button></Link>}>Lecture notes (lessons) are organised under topics.</EmptyState>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">{live.length} lessons · {live.filter((l) => l.completed).length} complete. Use the <b>file+</b> icon on a topic to start a new lesson from the standard template.</p>
      {!live.length && <EmptyState icon={<BookOpen />} title="No lecture notes yet">Open the Topics tab and add a lesson to any topic.</EmptyState>}
      {topics.filter((t) => live.some((l) => l.topicId === t.id)).map((t) => (
        <Card key={t.id} className="p-4">
          <h3 className="mb-2 text-sm font-bold text-slate-500">{t.title}</h3>
          <div className="grid gap-2 md:grid-cols-2">
            {live.filter((l) => l.topicId === t.id).map((l) => (
              <Link key={l.id} to={`/courses/${course.id}/lessons/${l.id}`} className="card-hover flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-white/[.08]">
                <BookOpen size={18} className={l.completed ? 'text-emerald-500' : 'text-blue-500'} />
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{l.title}</span><span className="text-[11px] text-slate-500">{l.content.split(/\s+/).filter(Boolean).length} words · {l.status}</span></span>
                {l.completed && <Badge tone="emerald">Complete</Badge>}
              </Link>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function PlansTab({ course, kinds, title }: { course: Course; kinds: import('../data/types').PlanKind[]; title: string }) {
  const plans = (usePlans() ?? []).filter((p) => p.courseId === course.id && kinds.includes(p.kind) && !p.archived);
  const [open, setOpen] = useState(false);
  return (
    <Section title={title} action={<Button size="sm" variant="primary" onClick={() => setOpen(true)}><Plus size={14} />Add {kinds[0].toLowerCase()}</Button>}>
      {plans.length ? <PlanList plans={plans} /> : <p className="text-sm text-slate-500">No {title.toLowerCase()} planned for this course yet.</p>}
      <PlanForm open={open} onClose={() => setOpen(false)} defaults={{ courseId: course.id, kind: kinds[0] }} />
    </Section>
  );
}

function LabsTab({ course }: { course: Course }) {
  const list = (usePracticals() ?? []).filter((p) => p.courseId === course.id && !p.archived).sort((a, b) => a.number.localeCompare(b.number));
  const [open, setOpen] = useState(false);
  return (
    <Section title="Laboratory & practical activities" action={<Button size="sm" variant="primary" onClick={() => setOpen(true)}><Plus size={14} />New practical</Button>}>
      {course.practicalSummary && <p className="mb-3 rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-white/[.04]">Source: “{course.practicalSummary}”</p>}
      {list.length ? <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{list.map((p) => <PracticalCard key={p.id} p={p} />)}</div>
        : <p className="text-sm text-slate-500">No practical activities recorded for this course.</p>}
      <NewPracticalForm open={open} onClose={() => setOpen(false)} courseId={course.id} />
    </Section>
  );
}

function ResourcesTab({ course, types, title }: { course: Course; types?: string[]; title: string }) {
  const list = (useResources() ?? []).filter((r) => r.courseIds.includes(course.id) && !r.archived && (!types || types.includes(r.type)));
  const [open, setOpen] = useState(false);
  return (
    <Section title={title} action={<Button size="sm" variant="primary" onClick={() => setOpen(true)}><Plus size={14} />Add</Button>}>
      {list.length ? <ResourceList resources={list} /> : <p className="text-sm text-slate-500">Nothing attached yet. Upload diagrams (PNG, JPG, SVG) or link them from the library.</p>}
      <ResourceForm open={open} onClose={() => setOpen(false)} defaults={{ courseIds: [course.id], levelIds: [course.levelId], type: (types?.[0] ?? 'PDF document') as never }} />
    </Section>
  );
}

function SimulationsTab({ course }: { course: Course }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Section title="Simulation plan for this course">
        <MarkdownEditor value={course.extra?.simulations ?? ''} onSave={(v) => update('courses', course.id, { extra: { ...(course.extra ?? {}), simulations: v } })}
          placeholder="List simulations to use (e.g. circuit simulator files, online interactive models) and how they fit each topic." />
      </Section>
      <Section title="Interactive simulations">
        <p className="mb-3 text-sm text-slate-500">Built-in interactive tools you can use in class.</p>
        <Link to="/simulations"><Button variant="soft" className="w-full"><MonitorPlay size={16} />Open simulations library</Button></Link>
      </Section>
    </div>
  );
}

function AssessTab({ course, kinds }: { course: Course; kinds: string[] }) {
  const list = (useAssessments() ?? []).filter((a) => a.courseId === course.id && kinds.includes(a.kind) && !a.archived);
  return (
    <Section title={`${kinds.join(' / ')} papers`} action={<Link to={`/assessments?new=1&course=${course.id}&kind=${kinds[0]}`}><Button size="sm" variant="primary"><Plus size={14} />Build {kinds[0].toLowerCase()}</Button></Link>}>
      {!list.length ? <p className="text-sm text-slate-500">None yet. Build one by selecting questions from the question bank.</p> : (
        <div className="grid gap-2 md:grid-cols-2">
          {list.map((a) => (
            <Link key={a.id} to={`/assessments?open=${a.id}`} className="card-hover flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-white/[.08]">
              <ClipboardCheck size={18} className="text-purple-500" /><span className="flex-1 font-semibold">{a.title}</span><Badge>{a.questionIds.length} questions</Badge>
            </Link>
          ))}
        </div>
      )}
    </Section>
  );
}

function QuestionsTab({ course }: { course: Course }) {
  const qs = (useQuestions() ?? []).filter((q) => q.courseId === course.id && !q.archived);
  const [open, setOpen] = useState(false);
  const [reveal, setReveal] = useState(false);
  return (
    <Section title={`Examination questions (${qs.length})`} action={<div className="flex gap-2"><Button size="sm" onClick={() => setReveal(!reveal)}>{reveal ? 'Hide answers' : 'Learning mode'}</Button><Button size="sm" variant="primary" onClick={() => setOpen(true)}><Plus size={14} />Add question</Button></div>}>
      {qs.length ? <div className="space-y-3">{qs.map((q, i) => <QuestionCard key={q.id} q={q} n={i + 1} mode={reveal ? 'learning' : 'assessment'} />)}</div>
        : <p className="text-sm text-slate-500">No questions for this course yet.</p>}
      <QuestionForm open={open} onClose={() => setOpen(false)} defaults={{ courseId: course.id, levelId: course.levelId }} />
    </Section>
  );
}

function ReferencesTab({ course }: { course: Course }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <EditableBlock course={course} field="textbooks" label="Recommended textbooks and references" hint="Add references (author, year, title, edition, publisher). Only list materials you are authorised to use." />
      <ResourcesTab course={course} types={['Textbook reference', 'Research article', 'PDF document', 'External link', 'Service manual', 'Datasheet']} title="Linked reference resources" />
    </div>
  );
}
