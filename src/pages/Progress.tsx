import { Link } from 'react-router-dom';
import { BookOpen, ClipboardCheck, FlaskConical, GraduationCap, ListChecks, Target } from 'lucide-react';
import { useAssessments, useQuestions } from '../data/hooks';
import { update } from '../data/repo';
import { PREP_STATUS, type PrepStatus } from '../data/types';
import { levelAccent, useAcademic } from '../components/course';
import { Card, PageHeader, Progress, Ring, StatCard, VerificationBadge } from '../components/ui';
import { aggregateProgress } from '../lib/progress';

export function ProgressPage() {
  const A = useAcademic();
  const assessments = (useAssessments() ?? []).filter((a) => !a.archived);
  const questions = useQuestions() ?? [];
  if (A.loading) return null;
  const courses = A.courses.filter((c) => !c.archived);
  const g = aggregateProgress(courses, A.topics, A.lessons, A.practicals);
  const studied = A.topics.filter((t) => !t.archived && t.studied).length;
  return (
    <div>
      <PageHeader title="Curriculum Progress" icon={<Target />} accent="from-emerald-600 to-blue-600"
        subtitle="Teaching-material preparation and personal study are tracked separately. Everything is calculated from what you have marked." />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Courses remaining" value={courses.length - g.completedCourses} icon={<GraduationCap size={18} />} sub={`${g.completedCourses} completed · ${g.readyCourses} ready/completed`} />
        <StatCard label="Topics remaining" value={g.topics - g.topicsPrepared} icon={<ListChecks size={18} />} tone="purple" sub={`${g.topicsPrepared} of ${g.topics} prepared`} />
        <StatCard label="Lecture notes completed" value={`${g.lessonsCompleted}/${g.lessons}`} icon={<BookOpen size={18} />} tone="cyan" />
        <StatCard label="Practical manuals completed" value={`${g.practicalsReady}/${g.practicals}`} icon={<FlaskConical size={18} />} tone="amber" />
        <StatCard label="Assessments prepared" value={assessments.length} icon={<ClipboardCheck size={18} />} tone="rose" sub={`${questions.length} questions in bank`} />
        <StatCard label="Overall preparation" value={`${g.percent}%`} icon={<Target size={18} />} tone="emerald" sub={`Personal study: ${g.topics ? Math.round((studied / g.topics) * 100) : 0}% of topics`} />
      </div>
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        {A.levels.map((l) => {
          const cs = courses.filter((c) => c.levelId === l.id);
          const lg = aggregateProgress(cs, A.topics, A.lessons, A.practicals);
          const acc = levelAccent(l);
          return (
            <Card key={l.id} className="flex items-center gap-4 p-5">
              <Ring value={lg.percent} size={80} color={acc.hex} />
              <div><div className={`font-bold ${acc.text}`}>{l.name}</div><div className="text-xs text-slate-500">{cs.length} courses · {lg.topicsPrepared}/{lg.topics} topics · {lg.lessonsCompleted}/{lg.lessons} lessons</div></div>
            </Card>
          );
        })}
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500 dark:border-white/[.08] dark:bg-white/[.04]">
            <tr>{['Course', 'Level', 'Verification', 'Preparation status', 'Topics', 'Lessons', 'Practicals', 'Teaching prep', 'Personal study'].map((h) => <th key={h} className="px-3 py-2.5">{h}</th>)}</tr>
          </thead>
          <tbody>
            {courses.sort((a, b) => (A.levelOf(a.levelId)?.order ?? 0) - (A.levelOf(b.levelId)?.order ?? 0) || a.order - b.order).map((c) => {
              const p = A.progress.get(c.id)!;
              const acc = levelAccent(A.levelOf(c.levelId));
              return (
                <tr key={c.id} className="border-b border-slate-100 dark:border-white/[.08]">
                  <td className="px-3 py-2"><Link to={`/courses/${c.id}`} className="font-semibold hover:text-blue-600">{c.name}</Link><div className="font-mono text-[11px] text-slate-500">{c.code ?? '—'}</div></td>
                  <td className="px-3 py-2 text-xs">{A.levelOf(c.levelId)?.name}</td>
                  <td className="px-3 py-2"><VerificationBadge v={c.verification} /></td>
                  <td className="px-3 py-2"><select aria-label={`Status for ${c.name}`} value={c.prepStatus} onChange={(e) => update('courses', c.id, { prepStatus: e.target.value as PrepStatus })} className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-white/[.12]">
                    {PREP_STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></td>
                  <td className="px-3 py-2 text-center">{p.topicsPrepared}/{p.topics}</td>
                  <td className="px-3 py-2 text-center">{p.lessonsCompleted}/{p.lessons}</td>
                  <td className="px-3 py-2 text-center">{p.practicalsReady}/{p.practicals}</td>
                  <td className="w-32 px-3 py-2"><div className="text-xs font-semibold">{p.percent}%</div><Progress value={p.percent} color={acc.bg} /></td>
                  <td className="w-32 px-3 py-2"><div className="text-xs font-semibold">{p.studyPercent}%</div><Progress value={p.studyPercent} color="bg-emerald-500" /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
