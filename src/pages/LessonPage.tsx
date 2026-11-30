import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronRight, Copy, Eye, GraduationCap, ListTree, PanelLeftClose, PanelLeftOpen,
  PanelRightClose, PanelRightOpen, Pencil, Printer, Trash2,
} from 'lucide-react';
import { useCourse, useCourseLessons, useCourseTopics, useLesson } from '../data/hooks';
import { duplicateLesson, recordRecent, remove, update } from '../data/repo';
import type { Lesson, LessonStatus } from '../data/types';
import { MarkdownEditor, MarkdownView, extractHeadings } from '../components/Markdown';
import { courseLabel } from '../components/course';
import { Badge, BookmarkButton, Button, Card, Field, Input, Segmented, Textarea, confirmDelete, cx, toast } from '../components/ui';
import { NotFound } from './NotFound';

export function LessonPage() {
  const { courseId, lessonId } = useParams();
  const course = useCourse(courseId);
  const lesson = useLesson(lessonId);
  const topics = useCourseTopics(courseId) ?? [];
  const lessons = (useCourseLessons(courseId) ?? []).filter((l) => !l.archived);
  const [sp, setSp] = useSearchParams();
  const editing = sp.get('edit') === '1';
  const [left, setLeft] = useState(true);
  const [right, setRight] = useState(true);
  const nav = useNavigate();

  useEffect(() => { if (lesson && course) recordRecent('lesson', `${lesson.title} · ${course.code ?? course.name}`, `/courses/${course.id}/lessons/${lesson.id}`); }, [lesson?.id, course?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lessons ordered by topic tree order (depth-first), then lesson order.
  const ordered = useMemo(() => {
    const out: Lesson[] = [];
    const walk = (pid: string | null) => topics.filter((t) => t.parentId === pid && !t.archived).sort((a, b) => a.order - b.order).forEach((t) => {
      out.push(...lessons.filter((l) => l.topicId === t.id).sort((a, b) => a.order - b.order));
      walk(t.id);
    });
    walk(null);
    return out;
  }, [topics, lessons]);

  if (course === undefined || lesson === undefined) return null;
  if (!course || !lesson) return <NotFound />;
  const idx = ordered.findIndex((l) => l.id === lesson.id);
  const prev = ordered[idx - 1];
  const next = ordered[idx + 1];
  const topic = topics.find((t) => t.id === lesson.topicId);
  const headings = extractHeadings(lesson.content);
  const related = topics.filter((t) => t.id !== topic?.id && t.parentId === (topic?.parentId ?? null) && !t.archived).slice(0, 6);
  const setEdit = (v: boolean) => { const n = new URLSearchParams(sp); if (v) n.set('edit', '1'); else n.delete('edit'); setSp(n, { replace: true }); };

  return (
    <div className="animate-fadein">
      {/* Lesson header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link to={`/courses/${course.id}?tab=topics`} className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">{courseLabel(course)}</Link>
          <h1 className="text-2xl font-bold tracking-tight">{lesson.title}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {topic && <span>Topic: {topic.title}</span>}
            <Badge tone={lesson.status === 'published' ? 'emerald' : lesson.status === 'review' ? 'amber' : 'slate'}>{lesson.status === 'published' ? 'Ready' : lesson.status === 'review' ? 'Under review' : 'Draft'}</Badge>
            {lesson.completed && <Badge tone="emerald" icon={<CheckCircle2 size={11} />}>Preparation complete</Badge>}
          </div>
        </div>
        <div className="no-print flex flex-wrap items-center gap-1.5">
          <IconToggle on={left} label={left ? 'Hide outline' : 'Show outline'} onClick={() => setLeft(!left)} icons={[<PanelLeftClose size={16} />, <PanelLeftOpen size={16} />]} />
          <IconToggle on={right} label={right ? 'Hide side panel' : 'Show side panel'} onClick={() => setRight(!right)} icons={[<PanelRightClose size={16} />, <PanelRightOpen size={16} />]} />
          <Segmented value={editing ? 'edit' : 'read'} onChange={(v) => setEdit(v === 'edit')} options={[{ value: 'read', label: 'Read', icon: <Eye size={13} /> }, { value: 'edit', label: 'Edit', icon: <Pencil size={13} /> }]} />
          <BookmarkButton kind="lesson" entityId={lesson.id} title={lesson.title} path={`/courses/${course.id}/lessons/${lesson.id}`} />
          <Button size="icon" aria-label="Print lecture notes" title="Print lecture notes" onClick={() => window.print()}><Printer size={16} /></Button>
          <Button size="icon" aria-label="Duplicate lesson" title="Duplicate lesson" onClick={async () => { const id = await duplicateLesson(lesson.id); toast('Lesson duplicated'); if (id) nav(`/courses/${course.id}/lessons/${id}?edit=1`); }}><Copy size={16} /></Button>
          <Button size="icon" aria-label="Delete lesson" title="Delete lesson" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`lesson “${lesson.title}”`)) { await remove('lessons', lesson.id); toast('Lesson deleted'); nav(`/courses/${course.id}?tab=notes`); } }}><Trash2 size={16} /></Button>
        </div>
      </div>

      <div className={cx('grid gap-5', left && right ? 'xl:grid-cols-[260px_minmax(0,1fr)_280px]' : left ? 'xl:grid-cols-[260px_minmax(0,1fr)]' : right ? 'xl:grid-cols-[minmax(0,1fr)_280px]' : '')}>
        {/* Left: course outline */}
        {left && (
          <aside className="no-print xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto scroll-thin">
            <Card className="p-3">
              <div className="mb-2 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wide text-slate-500"><ListTree size={14} />Course outline</div>
              <Outline topics={topics} lessons={lessons} current={lesson.id} courseId={course.id} />
            </Card>
          </aside>
        )}

        {/* Center */}
        <article className="min-w-0">
          {editing ? <LessonEditor lesson={lesson} /> : (
            <Card solid className="px-6 py-6 sm:px-10 sm:py-8">
              {lesson.objectives && (
                <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-500/30 dark:bg-blue-500/10">
                  <div className="mb-1 text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">Learning objectives</div>
                  <MarkdownView content={lesson.objectives} compact />
                </div>
              )}
              <MarkdownView content={lesson.content} />
            </Card>
          )}
          <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3">
            {prev ? <Link to={`/courses/${course.id}/lessons/${prev.id}`}><Button><ArrowLeft size={15} /><span className="max-w-[12rem] truncate">Previous: {prev.title}</span></Button></Link> : <span />}
            <div className="flex gap-2">
              <Button variant={lesson.completed ? 'success' : 'secondary'} onClick={() => update('lessons', lesson.id, { completed: !lesson.completed })}>
                <Check size={15} />{lesson.completed ? 'Preparation complete' : 'Mark preparation complete'}
              </Button>
              <Button variant={lesson.studied ? 'primary' : 'secondary'} onClick={() => update('lessons', lesson.id, { studied: !lesson.studied })}>
                <GraduationCap size={15} />{lesson.studied ? 'Studied' : 'Mark studied'}
              </Button>
            </div>
            {next ? <Link to={`/courses/${course.id}/lessons/${next.id}`}><Button variant="primary"><span className="max-w-[12rem] truncate">Next: {next.title}</span><ArrowRight size={15} /></Button></Link> : <span />}
          </div>
        </article>

        {/* Right panel */}
        {right && (
          <aside className="no-print space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto scroll-thin">
            <Card className="p-4">
              <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">On this page</div>
              {headings.length ? (
                <ul className="space-y-1 text-sm">
                  {headings.map((h, i) => (
                    <li key={h.id + i} style={{ paddingLeft: (h.level - 2) * 12 }}>
                      <a href={`#/courses/${course.id}/lessons/${lesson.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' }); }}
                        className="block truncate rounded px-1 py-0.5 text-slate-600 hover:bg-slate-50 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-white/[.05]">{h.text}</a>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-xs text-slate-400">Add ## headings to build this navigation.</p>}
            </Card>
            <SideNote title="Quick notes" value={lesson.quickNotes} onSave={(v) => update('lessons', lesson.id, { quickNotes: v })} />
            <SideNote title="Important formulas" value={lesson.formulas} onSave={(v) => update('lessons', lesson.id, { formulas: v })} placeholder="$$ V = IR $$" />
            <SideNote title="References" value={lesson.references} onSave={(v) => update('lessons', lesson.id, { references: v })} />
            {related.length > 0 && (
              <Card className="p-4">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Related topics</div>
                <ul className="space-y-1 text-sm">{related.map((t) => <li key={t.id}><Link to={`/courses/${course.id}?tab=topics#${t.id}`} className="flex items-center gap-1 text-slate-600 hover:text-blue-600 dark:text-slate-300"><ChevronRight size={13} />{t.title}</Link></li>)}</ul>
              </Card>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

function IconToggle({ on, label, onClick, icons }: { on: boolean; label: string; onClick: () => void; icons: [React.ReactNode, React.ReactNode] }) {
  return <Button size="icon" aria-label={label} title={label} onClick={onClick} className="hidden xl:inline-flex">{on ? icons[0] : icons[1]}</Button>;
}

function Outline({ topics, lessons, current, courseId }: { topics: import('../data/types').Topic[]; lessons: Lesson[]; current: string; courseId: string }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const curTopic = lessons.find((l) => l.id === current)?.topicId;
  const render = (pid: string | null, depth: number): React.ReactNode =>
    topics.filter((t) => t.parentId === pid && !t.archived).sort((a, b) => a.order - b.order).map((t) => {
      const ls = lessons.filter((l) => l.topicId === t.id).sort((a, b) => a.order - b.order);
      const subs = topics.some((x) => x.parentId === t.id);
      const isOpen = open[t.id] ?? (t.id === curTopic || ls.some((l) => l.id === current));
      return (
        <div key={t.id}>
          <button type="button" onClick={() => setOpen((s) => ({ ...s, [t.id]: !isOpen }))} className="flex w-full items-center gap-1.5 rounded-lg px-1 py-1 text-left text-[13px] hover:bg-slate-50 dark:hover:bg-white/[.05]" style={{ paddingLeft: depth * 12 + 4 }}>
            <ChevronRight size={13} className={cx('shrink-0 text-slate-400 transition', isOpen && 'rotate-90', !(ls.length || subs) && 'invisible')} />
            <span className={cx('h-2 w-2 shrink-0 rounded-full', t.prepared ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-white/[.15]')} title={t.prepared ? 'Prepared' : 'Not prepared'} />
            <span className="truncate font-medium">{t.title}</span>
          </button>
          {isOpen && (
            <div>
              {ls.map((l) => (
                <Link key={l.id} to={`/courses/${courseId}/lessons/${l.id}`} className={cx('flex items-center gap-1.5 rounded-lg py-1 pr-1 text-[12.5px]', l.id === current ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-200' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-white/[.05]')} style={{ paddingLeft: depth * 12 + 26 }}>
                  {l.completed ? <CheckCircle2 size={13} className="shrink-0 text-emerald-500" /> : <BookOpen size={13} className="shrink-0" />}<span className="truncate">{l.title}</span>
                </Link>
              ))}
              {render(t.id, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  return <div>{render(null, 0)}</div>;
}

function SideNote({ title, value, onSave, placeholder }: { title: string; value: string; onSave: (v: string) => void; placeholder?: string }) {
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <Card solid className="p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</span>
        <button type="button" className="text-xs font-semibold text-blue-600 dark:text-blue-400" onClick={() => { if (edit) onSave(v); setEdit(!edit); }}>{edit ? 'Save' : 'Edit'}</button>
      </div>
      {edit ? <Textarea rows={5} value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} onBlur={() => onSave(v)} />
        : value ? <MarkdownView content={value} compact /> : <p className="text-xs text-slate-400">Empty.</p>}
    </Card>
  );
}

function LessonEditor({ lesson }: { lesson: Lesson }) {
  const [title, setTitle] = useState(lesson.title);
  useEffect(() => setTitle(lesson.title), [lesson.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-4">
      <Card className="grid gap-4 p-4 sm:grid-cols-[1fr_200px]">
        <Field label="Lesson title"><Input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => title.trim() && title !== lesson.title && update('lessons', lesson.id, { title: title.trim() })} /></Field>
        <Field label="Draft status">
          <select className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/[.12] dark:bg-night-900" value={lesson.status}
            onChange={(e) => update('lessons', lesson.id, { status: e.target.value as LessonStatus })}>
            <option value="draft">Draft</option><option value="review">Under review</option><option value="published">Ready to teach</option>
          </select>
        </Field>
      </Card>
      <div>
        <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">Learning objectives</div>
        <MarkdownEditor value={lesson.objectives} onSave={(v) => update('lessons', lesson.id, { objectives: v })} minHeight={100} defaultMode="write" placeholder="- By the end of this lesson, students should be able to…" />
      </div>
      <div>
        <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">Lesson content (autosaves)</div>
        <MarkdownEditor value={lesson.content} onSave={(v) => update('lessons', lesson.id, { content: v })} minHeight={520} />
      </div>
    </div>
  );
}
