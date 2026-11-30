import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown, ArrowUp, BookOpen, Check, ChevronRight, Copy, CornerDownRight, Eye, EyeOff, FilePlus2, GraduationCap, Pencil, Plus, Trash2,
} from 'lucide-react';
import { create, createLesson, deleteTopic, duplicateLesson, remove, reorder, update } from '../data/repo';
import type { Course, Lesson, Topic, Verification } from '../data/types';
import { Badge, Button, Field, IconButton, Input, Modal, Select, Textarea, VerificationBadge, confirmDelete, cx, toast } from './ui';

export function TopicForm({ open, onClose, courseId, parentId, topic, siblings }: { open: boolean; onClose: () => void; courseId: string; parentId: string | null; topic?: Topic; siblings: number }) {
  const [title, setTitle] = useState(topic?.title ?? '');
  const [summary, setSummary] = useState(topic?.summary ?? '');
  const [ver, setVer] = useState<Verification>(topic?.verification ?? 'pending');
  const [key, setKey] = useState('');
  const k = `${open}-${topic?.id}-${parentId}`;
  if (k !== key) { setKey(k); setTitle(topic?.title ?? ''); setSummary(topic?.summary ?? ''); setVer(topic?.verification ?? 'pending'); }
  const dirty = title !== (topic?.title ?? '') || summary !== (topic?.summary ?? '');
  const save = async () => {
    if (!title.trim()) { toast('Title is required', 'err'); return; }
    if (topic) await update('topics', topic.id, { title: title.trim(), summary, verification: ver });
    else {
      await create<Partial<Topic>>('topics', { courseId, parentId, title: title.trim(), summary, order: siblings + 1, prepared: false, studied: false, verification: ver, archived: false }, 'top');
      await update('courses', courseId, { topicsPending: false });
    }
    toast(topic ? 'Topic updated' : parentId ? 'Subtopic added' : 'Topic added');
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} dirty={dirty} title={topic ? 'Edit topic' : parentId ? 'Add subtopic' : 'Add topic'}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}>
      <div className="space-y-4">
        <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} /></Field>
        <Field label="Summary"><Textarea value={summary} onChange={(e) => setSummary(e.target.value)} /></Field>
        <Field label="Verification"><Select value={ver} onChange={(e) => setVer(e.target.value as Verification)} options={[{ value: 'pending', label: 'Pending Verification' }, { value: 'verified', label: 'Verified' }, { value: 'supplementary', label: 'Supplementary' }]} /></Field>
      </div>
    </Modal>
  );
}

export function NewLessonForm({ open, onClose, topic }: { open: boolean; onClose: () => void; topic?: Topic }) {
  const [title, setTitle] = useState('');
  const nav = useNavigate();
  const save = async () => {
    if (!topic || !title.trim()) { toast('Lesson title is required', 'err'); return; }
    const id = await createLesson(topic, title.trim());
    toast('Lesson created from the standard template');
    setTitle(''); onClose();
    nav(`/courses/${topic.courseId}/lessons/${id}?edit=1`);
  };
  return (
    <Modal open={open} onClose={onClose} dirty={!!title} title={`New lesson${topic ? ` in “${topic.title}”` : ''}`}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Create and open editor</Button></>}>
      <Field label="Lesson title" hint="The lesson starts from the standard template: introduction, objectives, terminology, principles, derivations, worked examples, applications, safety, summary, review questions and references.">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} placeholder="e.g. Lesson 1 — Voltage, current and resistance" />
      </Field>
    </Modal>
  );
}

export function TopicTree({ course, topics, lessons, editable = true }: { course: Course; topics: Topic[]; lessons: Lesson[]; editable?: boolean }) {
  const [form, setForm] = useState<{ parentId: string | null; topic?: Topic } | null>(null);
  const [lessonFor, setLessonFor] = useState<Topic | undefined>();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [showArchived, setShowArchived] = useState(false);
  const visible = topics.filter((t) => showArchived || !t.archived);
  const children = (pid: string | null) => visible.filter((t) => t.parentId === pid).sort((a, b) => a.order - b.order);
  const roots = children(null);

  const move = async (t: Topic, dir: -1 | 1) => {
    const sib = children(t.parentId);
    const i = sib.findIndex((x) => x.id === t.id);
    const j = i + dir;
    if (j < 0 || j >= sib.length) return;
    const ids = sib.map((x) => x.id);
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await reorder('topics', ids);
  };

  const Node = ({ t, depth, index }: { t: Topic; depth: number; index: string }) => {
    const subs = children(t.id);
    const ls = lessons.filter((l) => l.topicId === t.id && (showArchived || !l.archived)).sort((a, b) => a.order - b.order);
    const isCol = collapsed[t.id];
    return (
      <div id={t.id} className={cx(depth === 0 && 'rounded-2xl border border-slate-200 bg-white dark:border-night-700 dark:bg-night-850', t.archived && 'opacity-60')}>
        <div className={cx('group flex flex-wrap items-start gap-2 px-3 py-2.5', depth > 0 && 'border-t border-slate-100 dark:border-night-700')} style={{ paddingLeft: 12 + depth * 22 }}>
          <button type="button" onClick={() => setCollapsed((s) => ({ ...s, [t.id]: !isCol }))} aria-label={isCol ? 'Expand' : 'Collapse'} className={cx('mt-0.5 rounded p-0.5 text-slate-400 focus-ring', !(subs.length + ls.length) && 'invisible')}>
            <ChevronRight size={16} className={cx('transition', !isCol && 'rotate-90')} />
          </button>
          <span className="mt-0.5 w-9 shrink-0 font-mono text-[11px] font-semibold text-slate-400">{index}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cx('font-semibold', depth === 0 ? 'text-[15px]' : 'text-sm', t.prepared && 'text-emerald-700 dark:text-emerald-400')}>{t.title}</span>
              {t.verification !== 'verified' && depth === 0 && <VerificationBadge v={t.verification} />}
              {t.archived && <Badge>Archived</Badge>}
            </div>
            {t.summary && <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">{t.summary}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button type="button" onClick={() => update('topics', t.id, { prepared: !t.prepared })} aria-pressed={t.prepared} title="Teaching material prepared"
              className={cx('inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ring-1 ring-inset transition focus-ring', t.prepared ? 'bg-emerald-600 text-white ring-emerald-600' : 'text-slate-500 ring-slate-200 hover:ring-emerald-400 dark:ring-night-600')}>
              <Check size={12} />{t.prepared ? 'Prepared' : 'Mark prepared'}
            </button>
            <button type="button" onClick={() => update('topics', t.id, { studied: !t.studied })} aria-pressed={t.studied} title="Personal study progress"
              className={cx('inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ring-1 ring-inset transition focus-ring', t.studied ? 'bg-blue-600 text-white ring-blue-600' : 'text-slate-500 ring-slate-200 hover:ring-blue-400 dark:ring-night-600')}>
              <GraduationCap size={12} />{t.studied ? 'Studied' : 'Studied?'}
            </button>
            {editable && (
              <div className="flex items-center opacity-70 transition group-hover:opacity-100">
                <IconButton label="Add lesson" onClick={() => setLessonFor(t)}><FilePlus2 size={15} /></IconButton>
                <IconButton label="Add subtopic" onClick={() => setForm({ parentId: t.id })}><CornerDownRight size={15} /></IconButton>
                <IconButton label="Edit topic" onClick={() => setForm({ parentId: t.parentId, topic: t })}><Pencil size={15} /></IconButton>
                <IconButton label="Move up" onClick={() => move(t, -1)}><ArrowUp size={15} /></IconButton>
                <IconButton label="Move down" onClick={() => move(t, 1)}><ArrowDown size={15} /></IconButton>
                <IconButton label={t.archived ? 'Restore' : 'Archive'} onClick={() => update('topics', t.id, { archived: !t.archived })}>{t.archived ? <Eye size={15} /> : <EyeOff size={15} />}</IconButton>
                <IconButton label="Delete topic" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`“${t.title}” with its subtopics and lessons`)) { await deleteTopic(t.id); toast('Topic deleted'); } }}><Trash2 size={15} /></IconButton>
              </div>
            )}
          </div>
        </div>
        {!isCol && (
          <>
            {ls.map((l) => (
              <div key={l.id} className="group flex items-center gap-2 border-t border-slate-100 py-2 pr-3 dark:border-night-700" style={{ paddingLeft: 12 + (depth + 1) * 22 + 28 }}>
                <BookOpen size={14} className={l.completed ? 'text-emerald-500' : 'text-slate-400'} />
                <Link to={`/courses/${course.id}/lessons/${l.id}`} className="min-w-0 flex-1 truncate text-sm font-medium hover:text-blue-600">{l.title}</Link>
                <Badge tone={l.status === 'published' ? 'emerald' : l.status === 'review' ? 'amber' : 'slate'}>{l.status === 'published' ? 'Ready' : l.status === 'review' ? 'Review' : 'Draft'}</Badge>
                {l.completed && <Badge tone="emerald">Complete</Badge>}
                {editable && <span className="flex opacity-60 group-hover:opacity-100">
                  <IconButton label="Duplicate lesson" onClick={async () => { await duplicateLesson(l.id); toast('Lesson duplicated'); }}><Copy size={14} /></IconButton>
                  <IconButton label="Delete lesson" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`lesson “${l.title}”`)) { await remove('lessons', l.id); toast('Lesson deleted'); } }}><Trash2 size={14} /></IconButton>
                </span>}
              </div>
            ))}
            {subs.map((s, i) => <Node key={s.id} t={s} depth={depth + 1} index={`${index}.${i + 1}`} />)}
          </>
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">“Prepared” tracks your teaching material; “Studied” tracks personal study. Neither is set automatically.</p>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setShowArchived(!showArchived)}>{showArchived ? <EyeOff size={14} /> : <Eye size={14} />}{showArchived ? 'Hide archived' : 'Show archived'}</Button>
          {editable && <Button size="sm" variant="primary" onClick={() => setForm({ parentId: null })}><Plus size={14} />Add topic</Button>}
        </div>
      </div>
      {!roots.length ? (
        <div className="rounded-2xl border border-dashed border-rose-300 bg-rose-50/50 p-8 text-center dark:border-rose-500/30 dark:bg-rose-500/5">
          <Badge tone="rose">Topics Pending</Badge>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">The source transcript gave no topic outline for this course. Add topics from the official module description when available.</p>
          {editable && <Button className="mt-4" variant="primary" onClick={() => setForm({ parentId: null })}><Plus size={15} />Add first topic</Button>}
        </div>
      ) : (
        <div className="space-y-2">{roots.map((t, i) => <Node key={t.id} t={t} depth={0} index={String(i + 1)} />)}</div>
      )}
      <TopicForm open={!!form} onClose={() => setForm(null)} courseId={course.id} parentId={form?.parentId ?? null} topic={form?.topic}
        siblings={form ? children(form.parentId).length : 0} />
      <NewLessonForm open={!!lessonFor} onClose={() => setLessonFor(undefined)} topic={lessonFor} />
    </div>
  );
}
