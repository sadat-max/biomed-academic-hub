import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ArrowRight, BookOpen, CalendarClock, CheckCircle2, ClipboardCheck, FileQuestionMark, FlaskConical, GraduationCap, History, Layers,
  ListChecks, Plus, Rocket, ShieldCheck, Sparkles, Target, Trash2, Trophy, Upload,
} from 'lucide-react';
import { useBookmarks, useGoals, usePlans, useQuestions, useRecents, useResources } from '../data/hooks';
import { create, remove, update } from '../data/repo';
import { PLAN_STATUS, PREP_STATUS } from '../data/types';
import { HeroIllustration, LevelArt } from '../components/Brand';
import { levelAccent, useAcademic } from '../components/course';
import { Badge, Button, Card, CardHeader, Input, PlanBadge, Progress, Ring, StatCard, cx, fmtDate, timeAgo } from '../components/ui';
import { aggregateProgress } from '../lib/progress';
import { useTheme } from '../lib/theme';

export function Dashboard() {
  const A = useAcademic();
  const plans = usePlans() ?? [];
  const questions = useQuestions() ?? [];
  const recents = useRecents() ?? [];
  const resources = useResources() ?? [];
  const goals = useGoals() ?? [];
  const bookmarks = useBookmarks() ?? [];
  const nav = useNavigate();
  const { theme } = useTheme();
  const dark = theme === 'dark';

  const active = A.courses.filter((c) => !c.archived);
  const agg = useMemo(() => aggregateProgress(active, A.topics, A.lessons, A.practicals), [active, A.topics, A.lessons, A.practicals]);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = plans.filter((p) => !p.archived && p.date && p.date >= today).slice(0, 5);
  const recentlyUpdated = [...active].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);
  const verif = [
    { name: 'Verified', key: 'verified', value: active.filter((c) => c.verification === 'verified').length, color: '#059669' },
    { name: 'Pending Verification', key: 'pending', value: active.filter((c) => c.verification === 'pending').length, color: '#d97706' },
    { name: 'Supplementary', key: 'supplementary', value: active.filter((c) => c.verification === 'supplementary').length, color: '#7c3aed' },
  ];
  const levelChart = A.levels.map((l) => {
    const cs = active.filter((c) => c.levelId === l.id);
    const g = aggregateProgress(cs, A.topics, A.lessons, A.practicals);
    return { name: l.name.replace('NTA ', ''), percent: g.percent, fill: levelAccent(l).hex, topics: g.topics, prepared: g.topicsPrepared + g.lessonsCompleted };
  });

  if (A.loading) return null;
  const axis = dark ? '#94a3b8' : '#64748b';
  const grid = dark ? '#1c2a4a' : '#e2e8f0';

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1a3d] via-[#10295e] to-[#0c3b5a] p-6 text-white shadow-lift sm:p-8 animate-fadein">
        <div className="grid-bg absolute inset-0 opacity-60" />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <Badge tone="cyan" className="!bg-white/10 !text-cyan-200 !ring-white/20" icon={<Sparkles size={11} />}>Biomedical Equipment Engineering · NTA Levels 4–6</Badge>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome to BioMed Academic Hub</h1>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-blue-100/90">
              Your personal workspace for Biomedical Engineering education, academic preparation and practical training.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="primary" className="!bg-white !text-blue-800 hover:!bg-blue-50" onClick={() => nav('/explorer')}><Layers size={16} />Explore curriculum</Button>
              <Button className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20" onClick={() => nav('/workspace?new=1')}><Plus size={16} />Plan a session</Button>
            </div>
            <p className="mt-4 text-[11px] text-blue-200/70">Academic reference: Dar es Salaam Institute of Technology (DIT). Independent personal resource — not an official DIT website.</p>
          </div>
          <HeroIllustration className="mx-auto hidden w-full max-w-md text-white sm:block" />
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        <StatCard label="Academic Levels" value={A.levels.length} icon={<Layers size={18} />} tone="blue" to="/explorer" />
        <StatCard label="Total Courses" value={active.length} icon={<GraduationCap size={18} />} tone="cyan" to="/courses"
          sub={`${active.filter((c) => c.collection === 'core').length} core · ${active.filter((c) => c.collection === 'supplementary').length} supplementary`} />
        <StatCard label="Total Topics" value={agg.topics} icon={<ListChecks size={18} />} tone="purple" to="/manage/topics" sub={`${agg.topicsPrepared} prepared`} />
        <StatCard label="Completed Courses" value={agg.completedCourses} icon={<Trophy size={18} />} tone="emerald" to="/progress" sub="Marked Completed" />
        <StatCard label="Lecture Notes Prepared" value={`${agg.lessonsCompleted}/${agg.lessons}`} icon={<BookOpen size={18} />} tone="blue" to="/progress" sub="Lessons completed" />
        <StatCard label="Laboratory Activities" value={agg.practicals} icon={<FlaskConical size={18} />} tone="amber" to="/labs" sub={`${agg.practicalsReady} ready`} />
        <StatCard label="Question Bank" value={questions.filter((q) => !q.archived).length} icon={<FileQuestionMark size={18} />} tone="rose" to="/questions" />
        <StatCard label="Overall Preparation" value={`${agg.percent}%`} icon={<Target size={18} />} tone="emerald" to="/progress" sub="Topics + lessons prepared" />
      </section>

      {/* Levels */}
      <section className="grid gap-4 lg:grid-cols-3">
        {A.levels.map((l) => {
          const acc = levelAccent(l);
          const cs = active.filter((c) => c.levelId === l.id);
          const g = aggregateProgress(cs, A.topics, A.lessons, A.practicals);
          return (
            <Card key={l.id} className="card-hover group relative overflow-hidden p-5">
              <div className={cx('absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r', acc.grad)} />
              <div className="flex items-start justify-between">
                <div>
                  <div className={cx('text-xs font-bold uppercase tracking-widest', acc.text)}>{l.tagline}</div>
                  <h3 className="mt-1 text-xl font-bold text-ink dark:text-white">{l.name}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{l.description}</p>
                </div>
                <LevelArt level={l.code} className={cx('h-16 w-24 shrink-0 opacity-80', acc.text)} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[['Courses', cs.length], ['Topics', g.topics], ['Practicals', g.practicals]].map(([k, v]) => (
                  <div key={k} className={cx('rounded-xl py-2', acc.soft)}><div className="text-lg font-bold text-ink dark:text-white">{v}</div><div className="text-[11px] text-slate-500 dark:text-slate-400">{k}</div></div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-xs"><span className="text-slate-500">Content preparation</span><span className="font-semibold">{g.percent}%</span></div>
              <Progress value={g.percent} color={acc.bg} className="mt-1" />
              <Link to={`/levels/${l.id}`} className={cx('mt-4 inline-flex items-center gap-1.5 text-sm font-semibold focus-ring rounded', acc.text)}>
                Explore Courses <ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </Link>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        {/* Continue preparing */}
        <Card className="pb-3">
          <CardHeader title="Continue Preparing" icon={<History size={16} />} action={<Link to="/recent" className="text-xs font-semibold text-blue-600 dark:text-blue-400">All</Link>} />
          <div className="mt-3 space-y-1 px-3">
            {!recents.length && <p className="px-2 py-4 text-sm text-slate-500">Pages you open will appear here so you can pick up where you left off.</p>}
            {recents.slice(0, 6).map((r) => (
              <Link key={r.id} to={r.path} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50 dark:hover:bg-night-800">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">{r.kind === 'lesson' ? <BookOpen size={15} /> : <GraduationCap size={15} />}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{r.title}</span><span className="text-[11px] capitalize text-slate-500">{r.kind} · {timeAgo(r.viewedAt)}</span></span>
              </Link>
            ))}
          </div>
        </Card>

        {/* Course preparation chart */}
        <Card className="pb-4">
          <CardHeader title="Course Preparation Progress" icon={<Target size={16} />} subtitle="Share of topics and lessons marked prepared, by level" />
          <div className="mt-2 h-56 px-2" role="img" aria-label={levelChart.map((d) => `${d.name}: ${d.percent}%`).join(', ')}>
            <ResponsiveContainer>
              <BarChart data={levelChart} margin={{ top: 16, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={grid} />
                <XAxis dataKey="name" tick={{ fill: axis, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: axis, fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip cursor={{ fill: dark ? '#ffffff0d' : '#0f1d3a0a' }} contentStyle={{ borderRadius: 12, border: `1px solid ${grid}`, background: dark ? '#0e1830' : '#fff', color: dark ? '#e2e8f0' : '#0f1d3a', fontSize: 12 }}
                  formatter={(v, _n, p) => [`${v}% (${p.payload.prepared} of ${p.payload.topics} topics + lessons)`, 'Prepared']} />
                <Bar dataKey="percent" radius={[4, 4, 0, 0]} maxBarSize={44} label={{ position: 'top', fill: axis, fontSize: 11, formatter: (v: unknown) => `${v}%` }}>
                  {levelChart.map((d) => <Cell key={d.name} fill={d.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Verification */}
        <Card className="pb-4">
          <CardHeader title="Curriculum Verification Status" icon={<ShieldCheck size={16} />} action={<Link to="/explorer" className="text-xs font-semibold text-blue-600 dark:text-blue-400">Review</Link>} />
          <div className="mt-2 flex items-center gap-4 px-5">
            <div className="h-40 w-40 shrink-0">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={verif} dataKey="value" nameKey="name" innerRadius={44} outerRadius={70} paddingAngle={2} stroke={dark ? '#0e1830' : '#fff'} strokeWidth={2}
                    onClick={(d) => nav(`/explorer?verification=${(d as unknown as { key: string }).key}`)} className="cursor-pointer">
                    {verif.map((v) => <Cell key={v.key} fill={v.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, background: dark ? '#0e1830' : '#fff', border: `1px solid ${grid}`, color: dark ? '#e2e8f0' : '#0f1d3a' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="flex-1 space-y-2 text-sm">
              {verif.map((v) => (
                <li key={v.key}>
                  <Link to={`/explorer?verification=${v.key}`} className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-slate-50 dark:hover:bg-night-800">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: v.color }} />
                    <span className="flex-1 text-slate-600 dark:text-slate-300">{v.name}</span><b>{v.value}</b>
                  </Link>
                </li>
              ))}
              <li className="px-2 pt-1 text-[11px] text-slate-500">Imported transcript data starts as Pending or Supplementary. Mark a course Verified after checking an official DIT document.</li>
            </ul>
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        {/* Upcoming */}
        <Card className="pb-3">
          <CardHeader title="Upcoming Teaching Activities" icon={<CalendarClock size={16} />} action={<Link to="/workspace?view=calendar" className="text-xs font-semibold text-blue-600 dark:text-blue-400">Schedule</Link>} />
          <div className="mt-3 space-y-1 px-3">
            {!upcoming.length && (
              <div className="px-2 py-4 text-sm text-slate-500">No dated sessions yet. <Link to="/workspace?new=1" className="font-semibold text-blue-600 dark:text-blue-400">Plan a lecture, tutorial or lab</Link>.</div>
            )}
            {upcoming.map((p) => (
              <Link key={p.id} to={`/workspace?open=${p.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50 dark:hover:bg-night-800">
                <div className="w-12 shrink-0 rounded-lg bg-slate-100 py-1 text-center dark:bg-night-800">
                  <div className="text-[10px] font-bold uppercase text-slate-500">{new Date(p.date + 'T00:00').toLocaleDateString(undefined, { month: 'short' })}</div>
                  <div className="text-lg font-bold leading-none">{p.date.slice(8)}</div>
                </div>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{p.title}</div><div className="text-[11px] text-slate-500">{p.kind}{p.time ? ` · ${p.time}` : ''}</div></div>
                <PlanBadge s={p.status} />
              </Link>
            ))}
          </div>
        </Card>

        {/* Recently updated */}
        <Card className="pb-3">
          <CardHeader title="Recently Updated Courses" icon={<History size={16} />} />
          <div className="mt-3 space-y-1 px-3">
            {recentlyUpdated.map((c) => {
              const p = A.progress.get(c.id);
              return (
                <Link key={c.id} to={`/courses/${c.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50 dark:hover:bg-night-800">
                  <Ring value={p?.percent ?? 0} size={38} stroke={4} color={levelAccent(A.levelOf(c.levelId)).hex}><span className="text-[10px]">{p?.percent ?? 0}%</span></Ring>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{c.name}</div><div className="text-[11px] text-slate-500">{c.code ?? 'No code'} · updated {timeAgo(c.updatedAt)}</div></div>
                </Link>
              );
            })}
          </div>
        </Card>

        {/* Quick actions */}
        <Card className="pb-4">
          <CardHeader title="Quick Actions" icon={<Rocket size={16} />} />
          <div className="mt-3 grid grid-cols-2 gap-2 px-4">
            {([
              ['Add course', <GraduationCap size={18} />, '/manage/courses?new=1', 'text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-300'],
              ['Write lesson', <BookOpen size={18} />, '/manage/topics?newLesson=1', 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-300'],
              ['New practical', <FlaskConical size={18} />, '/labs?new=1', 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-300'],
              ['Add question', <FileQuestionMark size={18} />, '/questions?new=1', 'text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-300'],
              ['Build exam', <ClipboardCheck size={18} />, '/assessments?new=1', 'text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-300'],
              ['Upload resource', <Upload size={18} />, '/resources?new=1', 'text-cyan-600 bg-cyan-50 dark:bg-cyan-500/10 dark:text-cyan-300'],
            ] as [string, React.ReactNode, string, string][]).map(([l, icon, to, tone]) => (
              <Link key={l} to={to} className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-card focus-ring dark:border-night-700 dark:hover:border-blue-500/50">
                <span className={cx('flex h-8 w-8 items-center justify-center rounded-lg', tone)}>{icon}</span>{l}
              </Link>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="pb-3">
          <CardHeader title="Recently Added Resources" icon={<Upload size={16} />} action={<Link to="/resources" className="text-xs font-semibold text-blue-600 dark:text-blue-400">Library</Link>} />
          <div className="mt-3 space-y-1 px-3">
            {!resources.length && <p className="px-2 py-4 text-sm text-slate-500">No resources yet. <Link to="/resources?new=1" className="font-semibold text-blue-600 dark:text-blue-400">Upload a file or add a link</Link>.</p>}
            {resources.slice(0, 5).map((r) => (
              <Link key={r.id} to={`/resources#${r.id}`} className="flex items-center justify-between gap-2 rounded-xl px-2 py-2 hover:bg-slate-50 dark:hover:bg-night-800">
                <span className="truncate text-sm font-medium">{r.title}</span><Badge>{r.type}</Badge>
              </Link>
            ))}
          </div>
        </Card>
        <GoalsCard goals={goals} />
        <ReadinessCard plans={plans} courses={active} bookmarks={bookmarks.length} />
      </section>
    </div>
  );
}

function GoalsCard({ goals }: { goals: import('../data/types').Goal[] }) {
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const add = async () => { if (!title.trim()) return; await create('goals', { title: title.trim(), due, done: false }, 'goal'); setTitle(''); setDue(''); };
  const done = goals.filter((g) => g.done).length;
  return (
    <Card className="pb-4">
      <CardHeader title="Personal Study Goals" icon={<CheckCircle2 size={16} />} subtitle={goals.length ? `${done} of ${goals.length} achieved` : 'Set goals for your own study'} />
      <form className="mt-3 flex gap-2 px-4" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Revise ECG amplifier design" aria-label="New goal" />
        <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="!w-36" aria-label="Due date" />
        <Button type="submit" variant="primary" size="icon" aria-label="Add goal"><Plus size={16} /></Button>
      </form>
      <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto px-3">
        {goals.map((g) => (
          <li key={g.id} className="group flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-night-800">
            <input type="checkbox" checked={g.done} onChange={(e) => update('goals', g.id, { done: e.target.checked })} className="h-4 w-4 rounded accent-emerald-600" aria-label={`Mark ${g.title} done`} />
            <span className={cx('flex-1 text-sm', g.done && 'text-slate-400 line-through')}>{g.title}</span>
            {g.due && <span className="text-[11px] text-slate-500">{fmtDate(g.due)}</span>}
            <button type="button" aria-label="Delete goal" onClick={() => remove('goals', g.id)} className="text-slate-300 opacity-0 transition hover:text-rose-500 group-hover:opacity-100"><Trash2 size={14} /></button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ReadinessCard({ plans, courses, bookmarks }: { plans: import('../data/types').TeachingPlan[]; courses: import('../data/types').Course[]; bookmarks: number }) {
  const active = plans.filter((p) => !p.archived);
  return (
    <Card className="pb-4">
      <CardHeader title="Teaching Readiness Overview" icon={<ShieldCheck size={16} />} subtitle={`${active.length} teaching plans · ${bookmarks} bookmarks`} />
      <div className="mt-3 space-y-3 px-5">
        <div>
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Teaching plans by status</div>
          <div className="grid grid-cols-4 gap-1.5">
            {PLAN_STATUS.map((s) => {
              const n = active.filter((p) => p.status === s.value).length;
              const tone = { slate: 'bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300', blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300', amber: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300', emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' }[s.color];
              return <Link to="/workspace?view=board" key={s.value} className={cx('rounded-lg p-2 text-center', tone)}><div className="text-lg font-bold">{n}</div><div className="text-[10px] leading-tight">{s.label}</div></Link>;
            })}
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Courses by preparation status</div>
          {PREP_STATUS.map((s) => {
            const n = courses.filter((c) => c.prepStatus === s.value).length;
            return (
              <div key={s.value} className="flex items-center gap-2 py-0.5 text-xs">
                <span className="w-40 shrink-0 text-slate-600 dark:text-slate-300">{s.label}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-night-700"><div className="h-full rounded-full bg-blue-600 dark:bg-blue-400" style={{ width: `${courses.length ? (n / courses.length) * 100 : 0}%` }} /></div>
                <span className="w-6 text-right font-semibold">{n}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
