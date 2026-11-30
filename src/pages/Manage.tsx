import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Archive, ArrowDown, ArrowUp, CalendarPlus, FolderKanban, ListTree, Pencil, Plus, Trash2, Layers } from 'lucide-react';
import { create, createLesson, deleteCourse, remove, reorder, update } from '../data/repo';
import type { Course, Level } from '../data/types';
import { CourseForm, courseLabel, levelAccent, useAcademic } from '../components/course';
import { TopicForm, TopicTree } from '../components/TopicTree';
import { Badge, Button, Card, Field, IconButton, Input, Modal, PageHeader, PrepBadge, Select, VerificationBadge, confirmDelete, cx, toast } from '../components/ui';

function LevelForm({ open, onClose, level, count }: { open: boolean; onClose: () => void; level?: Level; count: number }) {
  const [f, setF] = useState<Partial<Level>>({});
  useEffect(() => { if (open) setF(level ? { ...level } : { code: '', name: '', tagline: '', description: '', color: 'amber' }); }, [open, level]);
  const save = async () => {
    if (!f.name?.trim()) { toast('Name is required', 'err'); return; }
    if (level) await update('levels', level.id, f); else await create('levels', { ...f, order: count + 1 }, 'level');
    toast('Level saved'); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={level ? 'Edit academic level' : 'Add academic level'} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name"><Input value={f.name ?? ''} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. NTA Level 7" /></Field>
        <Field label="Short code"><Input value={f.code ?? ''} onChange={(e) => setF({ ...f, code: e.target.value })} placeholder="7" /></Field>
        <Field label="Tagline" className="sm:col-span-2"><Input value={f.tagline ?? ''} onChange={(e) => setF({ ...f, tagline: e.target.value })} /></Field>
        <Field label="Description" className="sm:col-span-2"><Input value={f.description ?? ''} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <Field label="Accent colour"><Select value={f.color} onChange={(e) => setF({ ...f, color: e.target.value as Level['color'] })} options={['blue', 'emerald', 'purple', 'amber', 'cyan', 'rose'].map((c) => ({ value: c, label: c }))} /></Field>
      </div>
    </Modal>
  );
}

export function ManageCourses() {
  const A = useAcademic();
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const [courseForm, setCourseForm] = useState<{ course?: Course; levelId?: string } | null>(null);
  const [levelForm, setLevelForm] = useState<{ level?: Level } | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  useEffect(() => { if (sp.get('new')) { setCourseForm({}); setSp({}, { replace: true }); } }, [sp, setSp]);
  if (A.loading) return null;

  const move = async (list: Course[], i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const ids = list.map((c) => c.id); [ids[i], ids[j]] = [ids[j], ids[i]];
    await reorder('courses', ids);
  };
  const addSemester = async (lv: Level) => {
    const name = prompt(`New semester name for ${lv.name}:`, `Semester ${['I', 'II', 'III', 'IV'][A.semesters.filter((s) => s.levelId === lv.id).length] ?? ''}`);
    if (name?.trim()) { await create('semesters', { levelId: lv.id, name: name.trim(), order: A.semesters.filter((s) => s.levelId === lv.id).length + 1 }, 'sem'); toast('Semester added'); }
  };

  return (
    <div>
      <PageHeader title="Manage Courses" icon={<FolderKanban />} subtitle="Add levels, semesters and courses; edit names and codes; reorder; archive; update verification."
        actions={<>
          <Button onClick={() => setShowArchived(!showArchived)}><Archive size={15} />{showArchived ? 'Hide archived' : 'Show archived'}</Button>
          <Button onClick={() => setLevelForm({})}><Layers size={15} />Add level</Button>
          <Button variant="primary" onClick={() => setCourseForm({})}><Plus size={16} />Add course</Button>
        </>} />
      <div className="space-y-6">
        {A.levels.map((lv) => {
          const acc = levelAccent(lv);
          const list = A.courses.filter((c) => c.levelId === lv.id && (showArchived || !c.archived)).sort((a, b) => a.order - b.order);
          const sems = A.semesters.filter((s) => s.levelId === lv.id);
          return (
            <Card key={lv.id} className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-3 dark:border-white/[.08]">
                <span className={cx('flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white', acc.bg)}>L{lv.code}</span>
                <div className="flex-1"><div className="font-semibold">{lv.name}</div><div className="text-xs text-slate-500">{list.length} courses · Semesters: {sems.map((s) => s.name).join(', ') || 'none defined'}</div></div>
                <Button size="sm" onClick={() => addSemester(lv)}><CalendarPlus size={14} />Add semester</Button>
                <Button size="sm" onClick={() => setCourseForm({ levelId: lv.id })}><Plus size={14} />Course</Button>
                <IconButton label="Edit level" onClick={() => setLevelForm({ level: lv })}><Pencil size={15} /></IconButton>
                <IconButton label="Delete level" className="hover:!text-rose-600" onClick={async () => {
                  if (list.length || A.courses.some((c) => c.levelId === lv.id)) { toast('Move or delete this level’s courses first', 'err'); return; }
                  if (confirmDelete(`level “${lv.name}”`)) { await remove('levels', lv.id); toast('Level deleted'); }
                }}><Trash2 size={15} /></IconButton>
              </div>
              {sems.length > 0 && (
                <div className="flex flex-wrap gap-2 border-b border-slate-100 px-5 py-2 text-xs dark:border-white/[.08]">
                  {sems.map((s) => (
                    <span key={s.id} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-white/[.04]">{s.name}
                      <button type="button" aria-label={`Rename ${s.name}`} onClick={async () => { const n = prompt('Rename semester', s.name); if (n?.trim()) await update('semesters', s.id, { name: n.trim() }); }}><Pencil size={11} /></button>
                      <button type="button" aria-label={`Delete ${s.name}`} onClick={async () => { if (A.courses.some((c) => c.semesterId === s.id)) { toast('Courses are assigned to this semester', 'err'); return; } if (confirmDelete(s.name)) await remove('semesters', s.id); }}><Trash2 size={11} /></button>
                    </span>
                  ))}
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <tbody>
                    {list.map((c, i) => (
                      <tr key={c.id} className={cx('border-b border-slate-100 last:border-0 dark:border-white/[.08]', c.archived && 'opacity-50')}>
                        <td className="w-16 px-3 py-2"><div className="flex"><IconButton label="Move up" className="!h-7 !w-7" onClick={() => move(list, i, -1)}><ArrowUp size={14} /></IconButton><IconButton label="Move down" className="!h-7 !w-7" onClick={() => move(list, i, 1)}><ArrowDown size={14} /></IconButton></div></td>
                        <td className="w-28 px-2 py-2 font-mono text-xs">{c.code ?? '—'}</td>
                        <td className="px-2 py-2"><Link to={`/courses/${c.id}`} className="font-semibold hover:text-blue-600">{c.name}</Link>{c.collection === 'supplementary' && <Badge tone="purple" className="ml-2">Supplementary</Badge>}{c.archived && <Badge className="ml-2">Archived</Badge>}</td>
                        <td className="px-2 py-2 text-xs">{A.semesterOf(c.semesterId)?.name ?? '—'}</td>
                        <td className="px-2 py-2 text-xs">{c.credits ?? '—'} cr</td>
                        <td className="px-2 py-2"><PrepBadge s={c.prepStatus} /></td>
                        <td className="px-2 py-2">
                          <select aria-label={`Verification of ${c.name}`} value={c.verification} onChange={(e) => update('courses', c.id, { verification: e.target.value })} className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-white/[.12]">
                            <option value="verified">Verified</option><option value="pending">Pending Verification</option><option value="supplementary">Supplementary</option>
                          </select>
                        </td>
                        <td className="w-40 px-2 py-2 text-right">
                          <IconButton label="Edit course" onClick={() => setCourseForm({ course: c })}><Pencil size={15} /></IconButton>
                          <IconButton label="Manage topics" onClick={() => nav(`/manage/topics?course=${c.id}`)}><ListTree size={15} /></IconButton>
                          <IconButton label={c.archived ? 'Restore' : 'Archive'} onClick={() => update('courses', c.id, { archived: !c.archived })}><Archive size={15} /></IconButton>
                          <IconButton label="Delete course" className="hover:!text-rose-600" onClick={async () => { if (confirmDelete(`“${c.name}” with all its topics, lessons and practicals`)) { await deleteCourse(c.id); toast('Course deleted'); } }}><Trash2 size={15} /></IconButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          );
        })}
      </div>
      <CourseForm open={!!courseForm} onClose={() => setCourseForm(null)} course={courseForm?.course} defaultLevelId={courseForm?.levelId} />
      <LevelForm open={!!levelForm} onClose={() => setLevelForm(null)} level={levelForm?.level} count={A.levels.length} />
      <p className="mt-4 text-xs text-slate-500"><VerificationBadge v="verified" /> should be used only after checking an official DIT curriculum document.</p>
    </div>
  );
}

export function ManageTopics() {
  const A = useAcademic();
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const courseId = sp.get('course') ?? '';
  const [newTopic, setNewTopic] = useState(false);
  const [quick, setQuick] = useState<{ course: string; topic: string; title: string } | null>(null);
  useEffect(() => {
    if (sp.get('new')) { setNewTopic(true); sp.delete('new'); setSp(sp, { replace: true }); }
    if (sp.get('newLesson')) { setQuick({ course: courseId, topic: '', title: '' }); sp.delete('newLesson'); setSp(sp, { replace: true }); }
  }, [sp]); // eslint-disable-line react-hooks/exhaustive-deps
  if (A.loading) return null;
  const course = A.courses.find((c) => c.id === courseId);
  const setCourse = (id: string) => { if (id) sp.set('course', id); else sp.delete('course'); setSp(sp, { replace: true }); };
  const createQuick = async () => {
    const t = A.topics.find((x) => x.id === quick?.topic);
    if (!t || !quick?.title.trim()) { toast('Choose a course, topic and title', 'err'); return; }
    const id = await createLesson(t, quick.title.trim());
    setQuick(null); toast('Lesson created'); nav(`/courses/${t.courseId}/lessons/${id}?edit=1`);
  };
  return (
    <div>
      <PageHeader title="Manage Topics" icon={<ListTree />} subtitle="Topics, unlimited subtopics and lessons for any course. Reorder, archive and mark preparation progress."
        actions={<>
          <Button onClick={() => setQuick({ course: courseId, topic: '', title: '' })}><Plus size={15} />New lesson</Button>
          <Button variant="primary" disabled={!course} onClick={() => setNewTopic(true)}><Plus size={16} />Add topic</Button>
        </>} />
      <Card className="mb-5 p-4">
        <Field label="Course">
          <Select value={courseId} onChange={(e) => setCourse(e.target.value)} options={[{ value: '', label: 'Select a course…' }, ...A.levels.flatMap((l) =>
            A.courses.filter((c) => c.levelId === l.id && !c.archived).sort((a, b) => a.order - b.order).map((c) => ({ value: c.id, label: `${l.name.replace('NTA ', '')} · ${courseLabel(c)} (${A.progress.get(c.id)?.topics ?? 0} topics)` })))]} />
        </Field>
      </Card>
      {course ? <TopicTree course={course} topics={A.topics.filter((t) => t.courseId === course.id)} lessons={A.lessons.filter((l) => l.courseId === course.id)} />
        : <p className="text-sm text-slate-500">Select a course to manage its topics.</p>}
      {course && <TopicForm open={newTopic} onClose={() => setNewTopic(false)} courseId={course.id} parentId={null} siblings={A.topics.filter((t) => t.courseId === course.id && !t.parentId).length} />}
      <Modal open={!!quick} onClose={() => setQuick(null)} title="New lesson" footer={<><Button onClick={() => setQuick(null)}>Cancel</Button><Button variant="primary" onClick={createQuick}>Create and edit</Button></>}>
        {quick && (
          <div className="space-y-4">
            <Field label="Course"><Select value={quick.course} onChange={(e) => setQuick({ ...quick, course: e.target.value, topic: '' })} options={[{ value: '', label: 'Select…' }, ...A.courses.filter((c) => !c.archived).map((c) => ({ value: c.id, label: courseLabel(c) }))]} /></Field>
            <Field label="Topic" hint={quick.course && !A.topics.some((t) => t.courseId === quick.course) ? 'This course has no topics yet — add one first.' : undefined}>
              <Select value={quick.topic} onChange={(e) => setQuick({ ...quick, topic: e.target.value })} options={[{ value: '', label: 'Select…' }, ...A.topics.filter((t) => t.courseId === quick.course && !t.archived).map((t) => ({ value: t.id, label: (t.parentId ? '— ' : '') + t.title }))]} />
            </Field>
            <Field label="Lesson title"><Input value={quick.title} onChange={(e) => setQuick({ ...quick, title: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
