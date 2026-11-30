import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FlaskConical, ListChecks, Layers } from 'lucide-react';
import { useCourses, useLessons, useLevels, usePracticals, useSemesters, useTopics } from '../data/hooks';
import { create, update } from '../data/repo';
import { PREP_STATUS, type Course, type Level, type Semester, type Verification } from '../data/types';
import { CATEGORY_NAMES, LEVEL_ACCENT, categoryMeta, type LevelColor } from '../lib/categories';
import { courseProgress, type CourseProgress } from '../lib/progress';
import { Badge, BookmarkButton, Button, Card, Field, Input, Modal, PrepBadge, Progress, Select, Textarea, VerificationBadge, cx, toast } from './ui';

export function useAcademic() {
  const levels = useLevels();
  const semesters = useSemesters();
  const courses = useCourses();
  const topics = useTopics();
  const lessons = useLessons();
  const practicals = usePracticals();
  const loading = !levels || !semesters || !courses || !topics || !lessons || !practicals;
  const progress = useMemo(() => {
    const m = new Map<string, CourseProgress>();
    if (loading) return m;
    for (const c of courses!) m.set(c.id, courseProgress(c.id, topics!, lessons!, practicals!));
    return m;
  }, [loading, courses, topics, lessons, practicals]);
  return {
    loading,
    levels: levels ?? [], semesters: semesters ?? [], courses: courses ?? [], topics: topics ?? [], lessons: lessons ?? [], practicals: practicals ?? [],
    progress,
    levelOf: (id: string) => levels?.find((l) => l.id === id),
    semesterOf: (id: string | null) => (id ? semesters?.find((s) => s.id === id) : undefined),
  };
}

export const courseLabel = (c: Course) => (c.code ? `${c.code} — ${c.name}` : c.name);
export const levelAccent = (l?: Level) => LEVEL_ACCENT[(l?.color as LevelColor) ?? 'blue'] ?? LEVEL_ACCENT.blue;

export function CourseCover({ course, level, className, small }: { course: Course; level?: Level; className?: string; small?: boolean }) {
  const meta = categoryMeta(course.category);
  const Icon = meta.icon;
  return (
    <div className={cx('relative overflow-hidden rounded-xl bg-gradient-to-br', meta.from, meta.to, className)}>
      <div className="grid-bg absolute inset-0" />
      <svg className="absolute -bottom-2 left-0 w-full text-white/25" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 28 H60 L68 16 L76 34 L86 6 L96 28 H200" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <div className="relative flex h-full items-center justify-center">
        <span className={cx('flex items-center justify-center rounded-2xl bg-white/20 text-white shadow-lg ring-1 ring-white/40 backdrop-blur-sm', small ? 'h-10 w-10' : 'h-14 w-14')}>
          <Icon size={small ? 20 : 28} strokeWidth={1.8} />
        </span>
      </div>
      {level && !small && (
        <span className="absolute left-3 top-3 rounded-lg bg-white/90 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm">{level.name}</span>
      )}
    </div>
  );
}

export function CourseCard({ course, level, semester, p }: { course: Course; level?: Level; semester?: Semester; p?: CourseProgress }) {
  const acc = levelAccent(level);
  return (
    <Card tilt className="group flex h-full flex-col p-3">
      <Link to={`/courses/${course.id}`} className="block rounded-xl focus-ring" aria-label={`Open ${course.name}`}>
        <CourseCover course={course} level={level} className="h-32" />
      </Link>
      <div className="flex flex-1 flex-col px-1.5 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">{course.code ?? 'No module code'}</div>
            <Link to={`/courses/${course.id}`} className="line-clamp-2 font-semibold leading-snug text-ink hover:text-blue-700 dark:text-white dark:hover:text-blue-300">{course.name}</Link>
          </div>
          <BookmarkButton kind="course" entityId={course.id} title={courseLabel(course)} path={`/courses/${course.id}`} className="-mr-1 -mt-1 shrink-0" />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <VerificationBadge v={course.verification} />
          <Badge tone="slate">{course.category}</Badge>
          {course.topicsPending && <Badge tone="rose">Topics Pending</Badge>}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] text-slate-500 dark:text-slate-400">
          <div className="rounded-lg bg-slate-50 py-1.5 dark:bg-white/[.04]"><div className="text-sm font-bold text-ink dark:text-white">{p?.topics ?? 0}</div>Topics</div>
          <div className="rounded-lg bg-slate-50 py-1.5 dark:bg-white/[.04]"><div className="text-sm font-bold text-ink dark:text-white">{p?.practicals ?? 0}</div>Practicals</div>
          <div className="rounded-lg bg-slate-50 py-1.5 dark:bg-white/[.04]"><div className="text-sm font-bold text-ink dark:text-white">{course.credits ?? '—'}</div>Credits</div>
        </div>
        <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
          {level?.name}{semester ? ` · ${semester.name}` : ' · Semester not specified'}
        </div>
        <div className="mt-auto pt-3">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <PrepBadge s={course.prepStatus} />
            <span className="font-semibold text-slate-600 dark:text-slate-300">{p?.percent ?? 0}% prepared</span>
          </div>
          <Progress value={p?.percent ?? 0} color={acc.bg} label={`${course.name} preparation`} />
          <Link to={`/courses/${course.id}`} className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 transition group-hover:border-blue-500 group-hover:bg-blue-600 group-hover:text-white focus-ring dark:border-white/[.12] dark:text-slate-200">
            Open Course <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </Card>
  );
}

export function CourseRow({ course, level, semester, p }: { course: Course; level?: Level; semester?: Semester; p?: CourseProgress }) {
  const acc = levelAccent(level);
  return (
    <Card className="card-hover flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
      <CourseCover course={course} small className="h-16 w-full shrink-0 sm:w-20" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-semibold text-slate-500">{course.code ?? 'No code'}</span>
          <VerificationBadge v={course.verification} />
          {course.topicsPending && <Badge tone="rose">Topics Pending</Badge>}
        </div>
        <Link to={`/courses/${course.id}`} className="font-semibold text-ink hover:text-blue-700 dark:text-white">{course.name}</Link>
        <div className="text-xs text-slate-500">{level?.name}{semester ? ` · ${semester.name}` : ''} · {course.category}{course.credits ? ` · ${course.credits} credits` : ''}</div>
      </div>
      <div className="flex items-center gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1"><ListChecks size={14} />{p?.topics ?? 0}</span>
        <span className="flex items-center gap-1"><FlaskConical size={14} />{p?.practicals ?? 0}</span>
        <div className="w-32"><div className="mb-1 text-right font-semibold">{p?.percent ?? 0}%</div><Progress value={p?.percent ?? 0} color={acc.bg} /></div>
        <BookmarkButton kind="course" entityId={course.id} title={courseLabel(course)} path={`/courses/${course.id}`} />
      </div>
    </Card>
  );
}

// ─── Course create/edit form ───
const blankCourse = (levelId: string): Partial<Course> => ({
  name: '', code: null, levelId, semesterId: null, credits: null, category: 'Biomedical Equipment', collection: 'core', verification: 'pending',
  prepStatus: 'not-started', hasPractical: null, practicalSummary: '', aliases: [], sourceNotes: '', topicsPending: true,
  description: '', objectives: '', outcomes: '', prerequisites: '', textbooks: '', labEquipment: '', teachingMethods: '', assessmentMethods: '', teachingNotes: '',
  sourceId: null, archived: false,
});

export function CourseForm({ open, onClose, course, defaultLevelId, onSaved }: { open: boolean; onClose: () => void; course?: Course; defaultLevelId?: string; onSaved?: (id: string) => void }) {
  const { levels, semesters, courses } = useAcademic();
  const [f, setF] = useState<Partial<Course>>({});
  const [dirty, setDirty] = useState(false);
  useEffect(() => { if (open) { setF(course ? { ...course } : blankCourse(defaultLevelId ?? levels[0]?.id ?? 'level-4')); setDirty(false); } }, [open, course, defaultLevelId, levels]);
  const s = <K extends keyof Course>(k: K, v: Course[K]) => { setF((x) => ({ ...x, [k]: v })); setDirty(true); };
  const sems = semesters.filter((x) => x.levelId === f.levelId);
  const dupe = f.name && courses.find((c) => c.id !== course?.id && (c.name.toLowerCase() === f.name!.trim().toLowerCase() || (f.code && c.code === f.code.trim())));

  const save = async () => {
    if (!f.name?.trim()) { toast('Course name is required', 'err'); return; }
    const data = { ...f, name: f.name.trim(), code: f.code?.trim() || null };
    if (course) { await update('courses', course.id, data); toast('Course updated'); onSaved?.(course.id); }
    else {
      const order = courses.filter((c) => c.levelId === f.levelId).length + 1;
      const id = await create('courses', { ...data, order }, 'course');
      toast('Course created'); onSaved?.(id);
    }
    setDirty(false); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} dirty={dirty} wide title={course ? `Edit course` : 'Add course'}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>{course ? 'Save changes' : 'Create course'}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Course name" className="sm:col-span-2"><Input value={f.name ?? ''} onChange={(e) => s('name', e.target.value)} placeholder="e.g. Medical Electronics" /></Field>
        {dupe && <p className="sm:col-span-2 -mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">Possible duplicate of “{courseLabel(dupe)}”. You can still save it, or record the name as an alias instead.</p>}
        <Field label="Module code" hint="Leave empty if no official code is known."><Input value={f.code ?? ''} onChange={(e) => s('code', e.target.value)} placeholder="e.g. BET 05111" /></Field>
        <Field label="Credits" hint="Leave empty if unknown."><Input type="number" min={0} value={f.credits ?? ''} onChange={(e) => s('credits', e.target.value === '' ? null : Number(e.target.value))} /></Field>
        <Field label="Academic level"><Select value={f.levelId ?? ''} onChange={(e) => { s('levelId', e.target.value); s('semesterId', null); }} options={levels.map((l) => ({ value: l.id, label: l.name }))} /></Field>
        <Field label="Semester"><Select value={f.semesterId ?? ''} onChange={(e) => s('semesterId', e.target.value || null)} options={[{ value: '', label: 'Not specified' }, ...sems.map((x) => ({ value: x.id, label: x.name }))]} /></Field>
        <Field label="Category">
          <Input list="cat-list" value={f.category ?? ''} onChange={(e) => s('category', e.target.value)} />
          <datalist id="cat-list">{CATEGORY_NAMES.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Collection"><Select value={f.collection ?? 'core'} onChange={(e) => s('collection', e.target.value as Course['collection'])} options={[{ value: 'core', label: 'Core module list' }, { value: 'supplementary', label: 'Supplementary' }]} /></Field>
        <Field label="Verification status"><Select value={f.verification ?? 'pending'} onChange={(e) => s('verification', e.target.value as Verification)} options={[{ value: 'verified', label: 'Verified (official document)' }, { value: 'pending', label: 'Pending Verification' }, { value: 'supplementary', label: 'Supplementary' }]} /></Field>
        <Field label="Preparation status"><Select value={f.prepStatus ?? 'not-started'} onChange={(e) => s('prepStatus', e.target.value as Course['prepStatus'])} options={PREP_STATUS.map((p) => ({ value: p.value, label: p.label }))} /></Field>
        <Field label="Theory / practical"><Select value={f.hasPractical === null || f.hasPractical === undefined ? '' : f.hasPractical ? 'yes' : 'no'} onChange={(e) => s('hasPractical', e.target.value === '' ? null : e.target.value === 'yes')}
          options={[{ value: '', label: 'Unknown' }, { value: 'yes', label: 'Has practical / lab work' }, { value: 'no', label: 'Theory only' }]} /></Field>
        <Field label="Aliases" hint="Comma-separated alternative titles."><Input value={(f.aliases ?? []).join(', ')} onChange={(e) => s('aliases', e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} /></Field>
        <Field label="Practical summary (from source)" className="sm:col-span-2"><Input value={f.practicalSummary ?? ''} onChange={(e) => s('practicalSummary', e.target.value)} /></Field>
        <Field label="Source notes and conflicts" className="sm:col-span-2"><Textarea value={f.sourceNotes ?? ''} onChange={(e) => s('sourceNotes', e.target.value)} placeholder="Where this information came from; duplicate or conflicting names." /></Field>
      </div>
    </Modal>
  );
}

export function LevelPill({ level }: { level?: Level }) {
  const acc = levelAccent(level);
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold', acc.soft, acc.text)}><Layers size={11} />{level?.name ?? 'Unknown level'}</span>;
}
