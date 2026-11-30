import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, ClipboardCheck, FlaskConical, GraduationCap, Hammer, Plus, Users } from 'lucide-react';
import { useAssessments, usePlans, useQuestions } from '../data/hooks';
import { CourseCard, CourseForm, courseLabel, levelAccent, useAcademic } from '../components/course';
import { LevelArt } from '../components/Brand';
import { Badge, Button, Card, EmptyState, Progress, cx } from '../components/ui';
import { aggregateProgress } from '../lib/progress';
import { NotFound } from './NotFound';
import { PracticalCard } from './Labs';
import { PlanForm, PlanList } from './Workspace';

const SECTIONS: Record<string, { label: string; icon: React.ReactNode }> = {
  '': { label: 'Courses', icon: <GraduationCap size={15} /> },
  notes: { label: 'Lecture Notes', icon: <BookOpen size={15} /> },
  tutorials: { label: 'Tutorials', icon: <Users size={15} /> },
  labs: { label: 'Laboratory Activities', icon: <FlaskConical size={15} /> },
  assessments: { label: 'Assessments', icon: <ClipboardCheck size={15} /> },
  projects: { label: 'Projects', icon: <Hammer size={15} /> },
};

export function LevelPage() {
  const { levelId, section = '' } = useParams();
  const [sp] = useSearchParams();
  const semester = sp.get('semester') ?? '';
  const A = useAcademic();
  const plans = usePlans() ?? [];
  const assessments = useAssessments() ?? [];
  const questions = useQuestions() ?? [];
  const [adding, setAdding] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  if (A.loading) return null;
  const level = A.levelOf(levelId!);
  if (!level || !(section in SECTIONS)) return <NotFound />;
  const acc = levelAccent(level);
  const sems = A.semesters.filter((s) => s.levelId === level.id);
  const all = A.courses.filter((c) => c.levelId === level.id && !c.archived).sort((a, b) => a.order - b.order);
  const courses = semester ? all.filter((c) => c.semesterId === semester) : all;
  const ids = new Set(all.map((c) => c.id));
  const g = aggregateProgress(all, A.topics, A.lessons, A.practicals);
  const base = `/levels/${level.id}`;
  const tabs = Object.entries(SECTIONS).filter(([k]) => k !== 'projects' || sems.length);

  return (
    <div className="animate-fadein">
      <Card className="relative mb-5 overflow-hidden p-6">
        <div className={cx('absolute inset-0 bg-gradient-to-br opacity-[.07] dark:opacity-[.15]', acc.grad)} />
        <div className="relative flex flex-wrap items-center gap-5">
          <span className={cx('flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-lg', acc.bg)}>L{level.code}</span>
          <div className="min-w-0 flex-1">
            <div className={cx('text-xs font-bold uppercase tracking-widest', acc.text)}>{level.tagline}</div>
            <h1 className="text-2xl font-bold">{level.name}{semester && ` · ${sems.find((s) => s.id === semester)?.name ?? ''}`}</h1>
            <p className="text-sm text-slate-500">{level.description}</p>
            <div className="mt-3 flex max-w-md items-center gap-3"><Progress value={g.percent} color={acc.bg} /><span className="text-sm font-semibold">{g.percent}%</span></div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[['Courses', all.length], ['Topics', g.topics], ['Practicals', g.practicals]].map(([k, v]) => <div key={k} className="rounded-xl bg-white/70 px-4 py-2 dark:bg-night-800/70"><div className="text-xl font-bold">{v}</div><div className="text-[11px] text-slate-500">{k}</div></div>)}
          </div>
          <LevelArt level={level.code} className={cx('hidden h-20 w-28 lg:block', acc.text)} />
        </div>
        <div className="relative mt-5 flex flex-wrap gap-1.5">
          {tabs.map(([k, s]) => (
            <Link key={k} to={k ? `${base}/${k}` : base} className={cx('inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition', section === k ? cx(acc.bg, 'text-white') : 'bg-white/70 text-slate-600 hover:bg-white dark:bg-night-800/70 dark:text-slate-300')}>{s.icon}{s.label}</Link>
          ))}
          {section === '' && sems.map((s) => (
            <Link key={s.id} to={`${base}?semester=${s.id}`} className={cx('inline-flex items-center rounded-xl px-3 py-1.5 text-sm font-semibold ring-1 ring-inset', semester === s.id ? cx(acc.text, 'ring-current') : 'text-slate-500 ring-slate-200 dark:ring-night-600')}>{s.name}</Link>
          ))}
        </div>
      </Card>

      {section === '' && (
        <>
          <div className="mb-3 flex justify-between"><h2 className="font-semibold">{courses.length} courses</h2><Button variant="primary" size="sm" onClick={() => setAdding(true)}><Plus size={14} />Add course to {level.name}</Button></div>
          {courses.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{courses.map((c) => <CourseCard key={c.id} course={c} level={level} semester={A.semesterOf(c.semesterId)} p={A.progress.get(c.id)} />)}</div>
            : <EmptyState icon={<GraduationCap />} title="No courses here yet" />}
          <CourseForm open={adding} onClose={() => setAdding(false)} defaultLevelId={level.id} />
        </>
      )}

      {section === 'notes' && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {all.map((c) => {
            const ls = A.lessons.filter((l) => l.courseId === c.id && !l.archived);
            return (
              <Card key={c.id} className="p-4">
                <Link to={`/courses/${c.id}?tab=notes`} className="font-semibold hover:text-blue-600">{courseLabel(c)}</Link>
                <div className="mt-1 text-xs text-slate-500">{ls.length} lessons · {ls.filter((l) => l.completed).length} complete · {A.progress.get(c.id)?.topics ?? 0} topics</div>
                <ul className="mt-2 space-y-1">{ls.slice(0, 5).map((l) => <li key={l.id}><Link to={`/courses/${c.id}/lessons/${l.id}`} className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-600 dark:text-slate-300"><BookOpen size={13} />{l.title}</Link></li>)}</ul>
                {!ls.length && <p className="mt-2 text-xs italic text-slate-400">No lecture notes yet.</p>}
              </Card>
            );
          })}
        </div>
      )}

      {section === 'tutorials' && (
        <Card className="p-5">
          <div className="mb-3 flex justify-between"><h2 className="font-semibold">Tutorial sessions</h2><Button size="sm" variant="primary" onClick={() => setPlanOpen(true)}><Plus size={14} />Plan tutorial</Button></div>
          {(() => { const ps = plans.filter((p) => p.kind === 'Tutorial' && p.courseId && ids.has(p.courseId) && !p.archived); return ps.length ? <PlanList plans={ps} /> : <p className="text-sm text-slate-500">No tutorials planned for {level.name} courses yet.</p>; })()}
          <PlanForm open={planOpen} onClose={() => setPlanOpen(false)} defaults={{ kind: 'Tutorial', courseId: all[0]?.id ?? null }} />
        </Card>
      )}

      {section === 'labs' && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {A.practicals.filter((p) => ids.has(p.courseId) && !p.archived).map((p) => <PracticalCard key={p.id} p={p} />)}
          <Link to="/labs?new=1" className="flex items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 p-6 text-sm font-semibold text-slate-500 hover:border-blue-400 hover:text-blue-600 dark:border-white/[.12]"><Plus size={16} className="mr-1" />New practical</Link>
        </div>
      )}

      {section === 'assessments' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="p-5">
            <div className="mb-3 flex justify-between"><h2 className="font-semibold">Assessment papers</h2><Link to="/assessments?new=1"><Button size="sm" variant="primary"><Plus size={14} />Build</Button></Link></div>
            {assessments.filter((a) => a.courseId && ids.has(a.courseId)).map((a) => <Link key={a.id} to={`/assessments?open=${a.id}`} className="flex justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-white/[.05]"><span>{a.title}</span><Badge>{a.kind}</Badge></Link>)}
            {!assessments.some((a) => a.courseId && ids.has(a.courseId)) && <p className="text-sm text-slate-500">None yet.</p>}
          </Card>
          <Card className="p-5">
            <div className="mb-3 flex justify-between"><h2 className="font-semibold">Question bank by course</h2><Link to="/questions?new=1"><Button size="sm"><Plus size={14} />Question</Button></Link></div>
            {all.map((c) => { const n = questions.filter((q) => q.courseId === c.id).length; return <Link key={c.id} to={`/courses/${c.id}?tab=exams`} className="flex justify-between rounded-lg px-2 py-1 text-sm hover:bg-slate-50 dark:hover:bg-white/[.05]"><span className="truncate">{courseLabel(c)}</span><Badge tone={n ? 'purple' : 'slate'}>{n}</Badge></Link>; })}
          </Card>
        </div>
      )}

      {section === 'projects' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {all.filter((c) => ['Projects', 'Industrial Training'].includes(c.category)).map((c) => <CourseCard key={c.id} course={c} level={level} semester={A.semesterOf(c.semesterId)} p={A.progress.get(c.id)} />)}
        </div>
      )}
    </div>
  );
}
