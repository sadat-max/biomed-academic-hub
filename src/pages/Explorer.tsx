import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, FileText, FolderTree, GitBranch, LayoutGrid, Route, Table2 } from 'lucide-react';
import { CourseCard, levelAccent, useAcademic } from '../components/course';
import { FilterBar, useCourseFilters } from '../components/filters';
import { Badge, Card, EmptyState, PageHeader, PrepBadge, Progress, Segmented, VerificationBadge, cx } from '../components/ui';
import { categoryMeta } from '../lib/categories';
import type { Course } from '../data/types';

type View = 'cards' | 'table' | 'tree' | 'roadmap';

export function Explorer() {
  const A = useAcademic();
  const f = useCourseFilters();
  const [sp, setSp] = useSearchParams();
  const view = (sp.get('view') as View) || 'cards';
  const setView = (v: View) => { const n = new URLSearchParams(sp); n.set('view', v); setSp(n, { replace: true }); };
  if (A.loading) return null;
  const list = f.apply(A.courses);
  const byLevel = A.levels.map((l) => ({ level: l, courses: list.filter((c) => c.levelId === l.id).sort((a, b) => a.order - b.order) }));

  return (
    <div>
      <PageHeader title="Curriculum Explorer" icon={<Route />} subtitle="Academic Level → Semester → Course → Topic → Subtopic → Lesson → Resources"
        actions={<Segmented value={view} onChange={setView} options={[
          { value: 'cards', label: 'Cards', icon: <LayoutGrid size={13} /> },
          { value: 'table', label: 'Table', icon: <Table2 size={13} /> },
          { value: 'tree', label: 'Tree', icon: <FolderTree size={13} /> },
          { value: 'roadmap', label: 'Roadmap', icon: <GitBranch size={13} /> },
        ]} />} />
      <div className="mb-5"><FilterBar levels={A.levels} semesters={A.semesters} courses={A.courses} f={f} /></div>
      {!list.length && <EmptyState icon={<Route />} title="No courses match these filters" />}

      {view === 'cards' && byLevel.map(({ level, courses }) => courses.length > 0 && (
        <section key={level.id} className="mb-8">
          <LevelHeading level={level} count={courses.length} />
          {groupBySemester(courses, A.semesters.filter((s) => s.levelId === level.id)).map(([sem, cs]) => (
            <div key={sem} className="mb-4">
              {A.semesters.some((s) => s.levelId === level.id) && <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-500">{sem}</h3>}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {cs.map((c) => <CourseCard key={c.id} course={c} level={level} semester={A.semesterOf(c.semesterId)} p={A.progress.get(c.id)} />)}
              </div>
            </div>
          ))}
        </section>
      ))}

      {view === 'table' && list.length > 0 && (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500 dark:border-night-700 dark:bg-night-800">
              <tr>{['Code', 'Course', 'Level', 'Semester', 'Credits', 'Category', 'Topics', 'Practicals', 'Preparation', 'Verification', 'Progress'].map((h) => <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {byLevel.flatMap(({ courses }) => courses).map((c) => {
                const p = A.progress.get(c.id);
                return (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-blue-50/40 dark:border-night-700 dark:hover:bg-night-800">
                    <td className="px-3 py-2 font-mono text-xs">{c.code ?? '—'}</td>
                    <td className="px-3 py-2"><Link to={`/courses/${c.id}`} className="font-semibold hover:text-blue-600">{c.name}</Link>{c.topicsPending && <Badge tone="rose" className="ml-2">Topics Pending</Badge>}</td>
                    <td className="px-3 py-2 text-xs">{A.levelOf(c.levelId)?.name}</td>
                    <td className="px-3 py-2 text-xs">{A.semesterOf(c.semesterId)?.name ?? '—'}</td>
                    <td className="px-3 py-2 text-center">{c.credits ?? '—'}</td>
                    <td className="px-3 py-2 text-xs">{c.category}</td>
                    <td className="px-3 py-2 text-center">{p?.topics}</td>
                    <td className="px-3 py-2 text-center">{p?.practicals}</td>
                    <td className="px-3 py-2"><PrepBadge s={c.prepStatus} /></td>
                    <td className="px-3 py-2"><VerificationBadge v={c.verification} /></td>
                    <td className="w-28 px-3 py-2"><div className="text-xs font-semibold">{p?.percent}%</div><Progress value={p?.percent ?? 0} color={levelAccent(A.levelOf(c.levelId)).bg} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      {view === 'tree' && list.length > 0 && <TreeView A={A} byLevel={byLevel} />}
      {view === 'roadmap' && list.length > 0 && <Roadmap A={A} byLevel={byLevel} />}
    </div>
  );
}

function groupBySemester(courses: Course[], sems: { id: string; name: string }[]): [string, Course[]][] {
  if (!sems.length) return [['All courses', courses]];
  const out: [string, Course[]][] = sems.map((s) => [s.name, courses.filter((c) => c.semesterId === s.id)]);
  const none = courses.filter((c) => !c.semesterId);
  if (none.length) out.push(['Semester not specified / supplementary', none]);
  return out.filter(([, cs]) => cs.length);
}

function LevelHeading({ level, count }: { level: import('../data/types').Level; count: number }) {
  const acc = levelAccent(level);
  return (
    <div className="mb-3 flex items-center gap-3">
      <span className={cx('flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white shadow', acc.bg)}>L{level.code}</span>
      <div><h2 className="text-lg font-bold">{level.name} <span className="font-normal text-slate-500">· {level.tagline}</span></h2><p className="text-xs text-slate-500">{count} courses shown</p></div>
    </div>
  );
}

type AcademicT = ReturnType<typeof useAcademic>;
function TreeView({ A, byLevel }: { A: AcademicT; byLevel: { level: import('../data/types').Level; courses: Course[] }[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const t = (id: string) => setOpen((s) => ({ ...s, [id]: !s[id] }));
  const Row = ({ id, depth, label, children, extra, href }: { id: string; depth: number; label: React.ReactNode; children?: React.ReactNode; extra?: React.ReactNode; href?: string }) => (
    <div>
      <div className="flex items-center gap-1.5 rounded-lg py-1 pr-2 hover:bg-slate-50 dark:hover:bg-night-800" style={{ paddingLeft: depth * 20 + 6 }}>
        {children ? (
          <button type="button" onClick={() => t(id)} aria-expanded={!!open[id]} className="rounded p-0.5 text-slate-400 focus-ring"><ChevronRight size={15} className={cx('transition', open[id] && 'rotate-90')} /></button>
        ) : <span className="w-5" />}
        {href ? <Link to={href} className="text-sm hover:text-blue-600">{label}</Link> : <button type="button" onClick={() => t(id)} className="text-left text-sm">{label}</button>}
        <span className="ml-auto flex items-center gap-1.5">{extra}</span>
      </div>
      {children && open[id] && <div>{children}</div>}
    </div>
  );
  return (
    <Card className="p-3">
      {byLevel.filter((g) => g.courses.length).map(({ level, courses }) => (
        <Row key={level.id} id={level.id} depth={0} label={<b className={levelAccent(level).text}>{level.name}</b>} extra={<Badge>{courses.length} courses</Badge>}>
          {groupBySemester(courses, A.semesters.filter((s) => s.levelId === level.id)).map(([sem, cs]) => (
            <Row key={sem} id={level.id + sem} depth={1} label={<span className="font-semibold">{sem}</span>}>
              {cs.map((c) => {
                const tps = A.topics.filter((x) => x.courseId === c.id && !x.parentId && !x.archived);
                return (
                  <Row key={c.id} id={c.id} depth={2} href={`/courses/${c.id}`} label={<span><span className="font-mono text-xs text-slate-500">{c.code ?? '—'}</span> {c.name}</span>}
                    extra={<>{c.topicsPending && <Badge tone="rose">Topics Pending</Badge>}<VerificationBadge v={c.verification} /></>}>
                    {tps.length ? tps.map((tp) => <TopicNode key={tp.id} A={A} topicId={tp.id} depth={3} Row={Row} />) : <div className="py-1 text-xs italic text-slate-400" style={{ paddingLeft: 3 * 20 + 30 }}>No topics yet</div>}
                  </Row>
                );
              })}
            </Row>
          ))}
        </Row>
      ))}
    </Card>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function TopicNode({ A, topicId, depth, Row }: { A: AcademicT; topicId: string; depth: number; Row: any }) {
  const tp = A.topics.find((x) => x.id === topicId)!;
  const subs = A.topics.filter((x) => x.parentId === tp.id && !x.archived);
  const ls = A.lessons.filter((l) => l.topicId === tp.id && !l.archived);
  const has = subs.length + ls.length > 0;
  return (
    <Row id={tp.id} depth={depth} href={`/courses/${tp.courseId}?tab=topics#${tp.id}`} label={<span>{tp.title}</span>}
      extra={tp.prepared ? <Badge tone="emerald">Prepared</Badge> : null}>
      {has ? <>
        {subs.map((s) => <TopicNode key={s.id} A={A} topicId={s.id} depth={depth + 1} Row={Row} />)}
        {ls.map((l) => (
          <Row key={l.id} id={l.id} depth={depth + 1} href={`/courses/${l.courseId}/lessons/${l.id}`} label={<span className="flex items-center gap-1.5"><FileText size={13} className="text-emerald-500" />{l.title}</span>}
            extra={l.completed ? <Badge tone="emerald">Complete</Badge> : <Badge>{l.status}</Badge>} />
        ))}
      </> : undefined}
    </Row>
  );
}

function Roadmap({ A, byLevel }: { A: AcademicT; byLevel: { level: import('../data/types').Level; courses: Course[] }[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const shown = byLevel.filter((g) => g.courses.length);
  return (
    <div>
      <p className="mb-4 rounded-xl bg-blue-50 px-4 py-2.5 text-xs text-blue-800 dark:bg-blue-500/10 dark:text-blue-200">
        The roadmap shows progression from foundational to advanced levels. Lines connect levels only; they are <b>not</b> official prerequisite relationships. Hover a course to highlight courses in the same category across levels.
      </p>
      <div className="relative grid gap-6 lg:grid-cols-3">
        <div className="pointer-events-none absolute left-0 right-0 top-6 hidden h-1 rounded-full bg-gradient-to-r from-blue-500 via-emerald-500 to-purple-500 opacity-40 lg:block" />
        {shown.map(({ level, courses }, i) => {
          const acc = levelAccent(level);
          const cats = [...new Set(courses.map((c) => c.category))];
          return (
            <div key={level.id} className="relative">
              <div className="relative z-10 mb-4 flex items-center gap-3">
                <span className={cx('flex h-12 w-12 items-center justify-center rounded-2xl text-base font-extrabold text-white shadow-lg ring-4 ring-[#eef3fa] dark:ring-night-900', acc.bg)}>L{level.code}</span>
                <div className="rounded-lg bg-[#eef3fa] pr-3 dark:bg-night-900"><div className="font-bold">{level.name}</div><div className="text-xs text-slate-500">Stage {i + 1} · {level.tagline}</div></div>
              </div>
              <div className="space-y-3">
                {cats.map((cat) => {
                  const Icon = categoryMeta(cat).icon;
                  return (
                    <Card key={cat} className={cx('p-3 transition', hover && hover !== cat && 'opacity-40', hover === cat && 'ring-2 ring-blue-500')}>
                      <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500"><Icon size={14} />{cat}</div>
                      <div className="space-y-1">
                        {courses.filter((c) => c.category === cat).map((c) => (
                          <Link key={c.id} to={`/courses/${c.id}`} onMouseEnter={() => setHover(cat)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(cat)} onBlur={() => setHover(null)}
                            className="flex items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 text-sm hover:border-slate-200 hover:bg-slate-50 focus-ring dark:hover:border-night-600 dark:hover:bg-night-800">
                            <span className={cx('h-2 w-2 shrink-0 rounded-full', c.collection === 'supplementary' ? 'bg-purple-400' : acc.dot)} />
                            <span className="min-w-0 flex-1 truncate">{c.name}</span>
                            <span className="font-mono text-[10px] text-slate-400">{c.code ?? 'supp.'}</span>
                          </Link>
                        ))}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
