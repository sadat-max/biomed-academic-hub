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
import { LevelArt } from '../components/Brand';
import { motion } from 'framer-motion';
import heroLg from '../assets/hero-lab.webp';
import heroSm from '../assets/hero-lab-720.webp';
import { levelAccent, useAcademic } from '../components/course';
import { AnimatedNumber, Badge, Button, Card, CardHeader, Input, KineticText, PlanBadge, Progress, Ring, StatCard, cx, fmtDate, timeAgo } from '../components/ui';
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
  const grid = dark ? 'rgba(140,200,255,.12)' : '#e2e8f0';
  const tip = { borderRadius: 14, border: `1px solid ${dark ? 'rgba(140,200,255,.22)' : 'rgba(20,60,140,.12)'}`, background: dark ? 'rgba(10,20,40,.92)' : 'rgba(255,255,255,.95)', color: dark ? '#f5f8ff' : '#08152d', fontSize: 12, backdropFilter: 'blur(12px)' };
  const linkCls = 'text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-cyan-300 dark:hover:text-cyan-200';
  const rowCls = 'flex items-center gap-3 rounded-[14px] px-2 py-2 transition hover:translate-x-[2px] hover:bg-white/60 dark:hover:bg-white/[.04]';
  const coreCount = active.filter((c) => c.collection === 'core').length;
  const suppCount = active.filter((c) => c.collection === 'supplementary').length;
  const activeQuestions = questions.filter((q) => !q.archived).length;

  return (
    <div className="space-y-5">
      <Hero onExplore={() => nav('/explorer')} onPlan={() => nav('/workspace?new=1')} courses={active.length} percent={agg.percent} topics={agg.topics} />

      {/* Stats bento: every number is computed live from stored data. */}
      <section aria-label="Statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-[1.35fr_repeat(4,1fr)]">
        <Link to="/progress" className="col-span-2 block rounded-[20px] focus-ring sm:col-span-4 xl:col-span-1 xl:row-span-2">
          <Card tilt glow="emerald" className="flex h-full flex-row items-center justify-center gap-4 p-5 text-left xl:flex-col xl:text-center">
            <div data-depth="14" className="shrink-0"><Ring value={agg.percent} size={124} stroke={12} color={dark ? '#00E6A0' : '#009E65'}><span className="text-2xl font-extrabold"><AnimatedNumber value={agg.percent} />%</span></Ring></div>
            <div>
              <div className="text-sm font-bold text-ink dark:text-white">Overall Preparation</div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Topics + lessons prepared</div>
              <div className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">{agg.topicsPrepared + agg.lessonsCompleted} of {agg.topics + agg.lessons} items</div>
            </div>
          </Card>
        </Link>
        <StatCard label="Academic Levels" value={A.levels.length} icon={<Layers size={18} />} tone="blue" to="/explorer" />
        <StatCard label="Total Courses" value={active.length} icon={<GraduationCap size={18} />} tone="cyan" to="/courses" sub={`${coreCount} core · ${suppCount} supplementary`} />
        <StatCard label="Total Topics" value={agg.topics} icon={<ListChecks size={18} />} tone="purple" to="/manage/topics" sub={`${agg.topicsPrepared} prepared`} />
        <StatCard label="Completed Courses" value={agg.completedCourses} icon={<Trophy size={18} />} tone="green" to="/progress" sub="Marked Completed" />
        <Link to="/progress" className="col-span-2 block rounded-[20px] focus-ring">
          <Card tilt glow="blue" className="h-full p-4">
            <div className="flex items-start justify-between gap-3" data-depth="10">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50/80 text-blue-700 ring-1 ring-inset ring-blue-200 dark:bg-blue-500/15 dark:text-blue-200 dark:ring-blue-400/30"><BookOpen size={18} /></span>
              <span className="text-[11px] font-semibold text-slate-400">{agg.lessons ? Math.round((agg.lessonsCompleted / agg.lessons) * 100) : 0}%</span>
            </div>
            <div className="mt-3 text-2xl font-bold tracking-tight text-ink dark:text-white" data-depth="16"><AnimatedNumber value={agg.lessonsCompleted} /><span className="text-slate-400">/</span><AnimatedNumber value={agg.lessons} /></div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Lecture Notes Prepared</div>
            <Progress value={agg.lessons ? (agg.lessonsCompleted / agg.lessons) * 100 : 0} className="mt-2" label="Lecture notes prepared" />
          </Card>
        </Link>
        <StatCard label="Laboratory Activities" value={agg.practicals} icon={<FlaskConical size={18} />} tone="amber" to="/labs" sub={`${agg.practicalsReady} ready`} />
        <StatCard label="Question Bank" value={activeQuestions} icon={<FileQuestionMark size={18} />} tone="rose" to="/questions" />
      </section>

      {/* Levels: layered cards with parallax illustrations */}
      <section aria-label="Academic levels" className="grid gap-4 lg:grid-cols-3">
        {A.levels.map((l) => {
          const acc = levelAccent(l);
          const glow = l.color === 'emerald' ? 'emerald' : l.color === 'purple' ? 'violet' : 'blue';
          const neon = { blue: dark ? '#00A3FF' : '#006BFF', emerald: dark ? '#00E6A0' : '#009E65', violet: dark ? '#A855F7' : '#9333EA' }[glow];
          const cs = active.filter((c) => c.levelId === l.id);
          const g = aggregateProgress(cs, A.topics, A.lessons, A.practicals);
          return (
            <Card key={l.id} tilt glow={glow} className="group relative overflow-hidden p-5" style={{ ['--lv' as string]: neon }}>
              {/* layered illustration */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px]">
                <div data-depth="-10" className="absolute -right-10 -top-12 h-48 w-48 rounded-full opacity-30 blur-2xl dark:opacity-40" style={{ background: `radial-gradient(closest-side, ${neon}, transparent)` }} />
                <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, transparent, ${neon}, transparent)` }} />
                <div data-depth="-6" className="absolute -bottom-10 -right-10 opacity-[.05] dark:opacity-[.07]" style={{ color: neon }}><LevelArt level={l.code} className="h-36 w-52" /></div>
              </div>
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-[.18em]" style={{ color: neon }}>{l.tagline}</div>
                  <h3 className="mt-1 text-xl font-bold text-ink dark:text-white">{l.name}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{l.description}</p>
                </div>
                <div data-depth="22" className="shrink-0 rounded-2xl p-2 ring-1 ring-inset" style={{ color: neon, background: `color-mix(in srgb, ${neon} 10%, transparent)`, boxShadow: dark ? `0 0 26px -8px ${neon}` : undefined, borderColor: neon }}>
                  <LevelArt level={l.code} className="h-12 w-[72px]" />
                </div>
              </div>
              <div className="relative mt-4 grid grid-cols-3 gap-2 text-center" data-depth="8">
                {([['Courses', cs.length], ['Topics', g.topics], ['Practicals', g.practicals]] as [string, number][]).map(([k, v]) => (
                  <div key={k} className="rounded-[14px] border border-[color:var(--glass-border)] bg-white/50 py-2 dark:bg-white/[.03]">
                    <div className="text-lg font-bold text-ink dark:text-white"><AnimatedNumber value={v} /></div><div className="text-[11px] text-slate-500 dark:text-slate-400">{k}</div>
                  </div>
                ))}
              </div>
              <div className="relative mt-4 flex items-center justify-between text-xs"><span className="text-slate-500 dark:text-slate-400">Content preparation</span><span className="font-semibold"><AnimatedNumber value={g.percent} />%</span></div>
              <Progress value={g.percent} color={acc.bg} className="relative mt-1" label={`${l.name} preparation`} />
              <Link to={`/levels/${l.id}`} className="relative mt-4 inline-flex items-center gap-1.5 rounded text-sm font-semibold focus-ring" style={{ color: neon }}>
                Explore Courses <ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </Link>
            </Card>
          );
        })}
      </section>

      {/* Bento row A */}
      <section className="grid gap-4 xl:grid-cols-12">
        <Card className="pb-3 xl:col-span-4">
          <CardHeader title="Continue Preparing" icon={<History size={16} />} action={<Link to="/recent" className={linkCls}>All</Link>} />
          <div className="mt-3 space-y-1 px-3">
            {!recents.length && <p className="px-2 py-4 text-sm text-slate-500">Pages you open will appear here so you can pick up where you left off.</p>}
            {recents.slice(0, 6).map((r) => (
              <Link key={r.id} to={r.path} className={rowCls}>
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-blue-500/15 to-cyan-400/15 text-blue-600 dark:text-cyan-300">{r.kind === 'lesson' ? <BookOpen size={15} /> : <GraduationCap size={15} />}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{r.title}</span><span className="text-[11px] capitalize text-slate-500">{r.kind} · {timeAgo(r.viewedAt)}</span></span>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="pb-4 xl:col-span-5">
          <CardHeader title="Course Preparation Progress" icon={<Target size={16} />} subtitle="Share of topics and lessons marked prepared, by level" />
          <div className="mt-2 h-56 px-2" role="img" aria-label={levelChart.map((d) => `${d.name}: ${d.percent}%`).join(', ')}>
            <ResponsiveContainer>
              <BarChart data={levelChart} margin={{ top: 16, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  {levelChart.map((d, i) => (
                    <linearGradient key={i} id={`lvbar-${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d.fill} stopOpacity={1} /><stop offset="1" stopColor={d.fill} stopOpacity={0.35} /></linearGradient>
                  ))}
                </defs>
                <CartesianGrid vertical={false} stroke={grid} />
                <XAxis dataKey="name" tick={{ fill: axis, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: axis, fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip cursor={{ fill: dark ? '#ffffff0d' : '#0f1d3a0a' }} contentStyle={tip}
                  formatter={(v, _n, p) => [`${v}% (${p.payload.prepared} of ${p.payload.topics} topics + lessons)`, 'Prepared']} />
                <Bar dataKey="percent" radius={[8, 8, 2, 2]} maxBarSize={44} label={{ position: 'top', fill: axis, fontSize: 11, formatter: (v: unknown) => `${v}%` }}>
                  {levelChart.map((d, i) => <Cell key={d.name} fill={`url(#lvbar-${i})`} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="pb-4 xl:col-span-3">
          <CardHeader title="Quick Actions" icon={<Rocket size={16} />} />
          <div className="mt-3 grid grid-cols-2 gap-2 px-4">
            {([
              ['Add course', <GraduationCap size={17} />, '/manage/courses?new=1', 'from-blue-500/20 to-blue-500/5 text-blue-600 dark:text-blue-300'],
              ['Write lesson', <BookOpen size={17} />, '/manage/topics?newLesson=1', 'from-emerald-500/20 to-emerald-500/5 text-emerald-600 dark:text-emerald-300'],
              ['New practical', <FlaskConical size={17} />, '/labs?new=1', 'from-amber-500/20 to-amber-500/5 text-amber-600 dark:text-amber-300'],
              ['Add question', <FileQuestionMark size={17} />, '/questions?new=1', 'from-rose-500/20 to-rose-500/5 text-rose-600 dark:text-rose-300'],
              ['Build exam', <ClipboardCheck size={17} />, '/assessments?new=1', 'from-violet-500/20 to-violet-500/5 text-violet-600 dark:text-violet-300'],
              ['Upload resource', <Upload size={17} />, '/resources?new=1', 'from-cyan-500/20 to-cyan-500/5 text-cyan-600 dark:text-cyan-300'],
            ] as [string, React.ReactNode, string, string][]).map(([l, icon, to, tone]) => (
              <Link key={l} to={to} className="btn-liquid group flex items-center gap-2 rounded-[14px] border border-[color:var(--glass-border)] bg-white/40 p-2.5 text-[13px] font-semibold transition hover:-translate-y-0.5 hover:border-blue-400/50 hover:shadow-[var(--shadow-lift)] active:scale-[.97] focus-ring dark:bg-white/[.03] dark:hover:border-cyan-300/40">
                <span className={cx('flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br', tone)}>{icon}</span>{l}
              </Link>
            ))}
          </div>
        </Card>
      </section>

      {/* Bento row B */}
      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="pb-3">
          <CardHeader title="Upcoming Teaching Activities" icon={<CalendarClock size={16} />} action={<Link to="/workspace?view=calendar" className={linkCls}>Schedule</Link>} />
          <div className="mt-3 space-y-1 px-3">
            {!upcoming.length && (
              <div className="px-2 py-4 text-sm text-slate-500">No dated sessions yet. <Link to="/workspace?new=1" className="font-semibold text-blue-600 dark:text-cyan-300">Plan a lecture, tutorial or lab</Link>.</div>
            )}
            {upcoming.map((p) => (
              <Link key={p.id} to={`/workspace?open=${p.id}`} className={rowCls}>
                <div className="w-12 shrink-0 rounded-[10px] border border-[color:var(--glass-border)] bg-white/60 py-1 text-center dark:bg-white/[.04]">
                  <div className="text-[10px] font-bold uppercase text-blue-600 dark:text-cyan-300">{new Date(p.date + 'T00:00').toLocaleDateString(undefined, { month: 'short' })}</div>
                  <div className="text-lg font-bold leading-none">{p.date.slice(8)}</div>
                </div>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{p.title}</div><div className="text-[11px] text-slate-500">{p.kind}{p.time ? ` · ${p.time}` : ''}</div></div>
                <PlanBadge s={p.status} />
              </Link>
            ))}
          </div>
        </Card>

        <Card className="pb-3">
          <CardHeader title="Recently Added Resources" icon={<Upload size={16} />} action={<Link to="/resources" className={linkCls}>Library</Link>} />
          <div className="mt-3 space-y-1 px-3">
            {!resources.length && <p className="px-2 py-4 text-sm text-slate-500">No resources yet. <Link to="/resources?new=1" className="font-semibold text-blue-600 dark:text-cyan-300">Upload a file or add a link</Link>.</p>}
            {resources.slice(0, 5).map((r) => (
              <Link key={r.id} to={`/resources#${r.id}`} className={cx(rowCls, 'justify-between')}>
                <span className="truncate text-sm font-medium">{r.title}</span><Badge>{r.type}</Badge>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="pb-4">
          <CardHeader title="Curriculum Verification Status" icon={<ShieldCheck size={16} />} action={<Link to="/explorer" className={linkCls}>Review</Link>} />
          <div className="mt-2 flex items-center gap-3 px-5">
            <div className="h-36 w-36 shrink-0">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={verif} dataKey="value" nameKey="name" innerRadius={42} outerRadius={64} paddingAngle={3} cornerRadius={4} stroke="none"
                    onClick={(d) => nav(`/explorer?verification=${(d as unknown as { key: string }).key}`)} className="cursor-pointer">
                    {verif.map((v) => <Cell key={v.key} fill={v.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tip} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="min-w-0 flex-1 space-y-1 text-sm">
              {verif.map((v) => (
                <li key={v.key}>
                  <Link to={`/explorer?verification=${v.key}`} className="flex items-center gap-2 rounded-lg px-2 py-1 transition hover:bg-white/60 dark:hover:bg-white/[.04]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: v.color, boxShadow: dark ? `0 0 8px ${v.color}` : undefined }} />
                    <span className="min-w-0 flex-1 truncate text-slate-600 dark:text-slate-300" title={v.name}>{v.name}</span><b><AnimatedNumber value={v.value} /></b>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-2 px-5 text-[11px] text-slate-500">Imported transcript data starts as Pending or Supplementary. Mark a course Verified after checking an official DIT document.</p>
        </Card>
      </section>

      {/* Bento row C */}
      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="pb-3">
          <CardHeader title="Recently Updated Courses" icon={<History size={16} />} />
          <div className="mt-3 space-y-1 px-3">
            {recentlyUpdated.map((c) => {
              const p = A.progress.get(c.id);
              return (
                <Link key={c.id} to={`/courses/${c.id}`} className={rowCls}>
                  <Ring value={p?.percent ?? 0} size={38} stroke={4} color={levelAccent(A.levelOf(c.levelId)).hex}><span className="text-[10px]">{p?.percent ?? 0}%</span></Ring>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{c.name}</div><div className="text-[11px] text-slate-500">{c.code ?? 'No code'} · updated {timeAgo(c.updatedAt)}</div></div>
                </Link>
              );
            })}
          </div>
        </Card>
        <GoalsCard goals={goals} />
        <ReadinessCard plans={plans} courses={active} bookmarks={bookmarks.length} />
      </section>
    </div>
  );
}

/** Cinematic welcome hero. Text stays still; only the artwork layers respond to the cursor. */
function Hero({ onExplore, onPlan, courses, percent, topics }: { onExplore: () => void; onPlan: () => void; courses: number; percent: number; topics: number }) {
  return (
    <section className="parallax spot glass-strong edge-iri relative overflow-hidden rounded-[28px]" style={{ ['--glow' as string]: 'rgba(0,229,255,.45)' }}>
      <span className="spot-edge" aria-hidden="true" />
      {/* backdrop glows + light trails */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div data-depth="-8" className="absolute -left-24 -top-32 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl dark:bg-[#007BFF]/30" />
        <div data-depth="-12" className="absolute -bottom-40 left-1/3 h-80 w-[30rem] rounded-full bg-violet-500/10 blur-3xl dark:bg-[#A855F7]/20" />
        <svg className="absolute inset-x-0 bottom-0 h-40 w-full" viewBox="0 0 1200 160" preserveAspectRatio="none" fill="none">
          <defs><linearGradient id="hero-trail" x1="0" x2="1"><stop offset="0" stopColor="#00E5FF" stopOpacity="0" /><stop offset=".5" stopColor="#00E5FF" /><stop offset="1" stopColor="#A855F7" stopOpacity="0" /></linearGradient></defs>
          <path className="anim-trail" d="M0 130C220 90 420 140 640 100S1000 40 1200 70" stroke="url(#hero-trail)" strokeWidth="2" opacity=".8" />
          <path className="anim-trail [animation-delay:.4s]" d="M0 150C260 120 520 156 760 120S1060 80 1200 100" stroke="url(#hero-trail)" strokeWidth="1.2" opacity=".5" />
        </svg>
      </div>
      <div className="relative grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:py-10 lg:pl-10 lg:pr-4">
        <div className="min-w-0">
          <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:border-cyan-300/25 dark:bg-cyan-300/10 dark:text-cyan-200">
            <Sparkles size={12} /> Biomedical Equipment Engineering • NTA Levels 4–6
          </motion.span>
          <h1 className="mt-4 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl dark:text-white">
            <KineticText text="Welcome to" className="block text-slate-500 dark:text-slate-300 text-[.62em] font-bold tracking-normal" />
            <motion.span className="block" initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
              <span className="text-grad-bio">BioMed</span> Academic Hub
            </motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3 }}
            className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-[#B0C2DA]">
            Your personal workspace for Biomedical Engineering education, academic preparation, research and practical training.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.4 }} className="mt-6 flex flex-wrap gap-2.5">
            <Button variant="primary" className="h-11 px-5" onClick={onExplore}><Layers size={16} />Explore Curriculum<ArrowRight size={16} /></Button>
            <Button className="h-11 px-5" onClick={onPlan}><Plus size={16} />Plan a Session</Button>
          </motion.div>
          <p className="mt-5 text-[11px] text-slate-500 dark:text-slate-400">Academic reference: Dar es Salaam Institute of Technology (DIT). Independent personal resource, not an official DIT website.</p>
        </div>

        <div className="relative min-h-0 sm:min-h-[260px]">
          <div data-depth="-14" className="relative overflow-hidden rounded-[22px] ring-1 ring-black/5 shadow-[0_30px_60px_-30px_rgba(0,40,120,.55)] dark:shadow-[0_30px_80px_-30px_rgba(0,229,255,.35)] dark:ring-cyan-300/15 lg:[mask-image:linear-gradient(to_right,transparent,black_14%)] lg:rounded-r-[22px] lg:ring-0">
            <img src={heroSm} srcSet={`${heroSm} 720w, ${heroLg} 1200w`} sizes="(min-width: 1024px) 45vw, 90vw" width={1200} height={825}
              alt="Illustration of a futuristic biomedical engineering laboratory with an MRI/CT scanner, patient monitor showing ECG, SpO2 and respiration traces, infusion pumps and an anatomical display"
              className="block h-auto w-full select-none" draggable={false} fetchPriority="high" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030711]/40 via-transparent to-transparent" />
          </div>
          {/* floating live chips (real numbers) */}
          <div data-depth="26" className="absolute -left-2 bottom-6 hidden lg:block"><div className="glass anim-floaty flex items-center gap-2 rounded-2xl px-3 py-2 text-xs">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-[#00E6A0]"><Target size={14} /></span>
            <span><b className="block text-sm text-ink dark:text-white"><AnimatedNumber value={percent} />%</b><span className="text-slate-500 dark:text-slate-400">prepared</span></span>
          </div></div>
          <div data-depth="18" className="absolute bottom-5 right-4 hidden lg:block"><div className="glass anim-floaty flex items-center gap-2 rounded-2xl px-3 py-2 text-xs [animation-delay:-3s]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-blue-600 dark:text-cyan-300"><GraduationCap size={14} /></span>
            <span><b className="block text-sm text-ink dark:text-white"><AnimatedNumber value={courses} /> courses</b><span className="text-slate-500 dark:text-slate-400"><AnimatedNumber value={topics} /> topics</span></span>
          </div></div>
        </div>
      </div>
    </section>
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
        <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="!w-[8.5rem] shrink-0" aria-label="Due date" />
        <Button type="submit" variant="primary" size="icon" aria-label="Add goal"><Plus size={16} /></Button>
      </form>
      <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto px-3">
        {goals.map((g) => (
          <li key={g.id} className="group flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/60 dark:hover:bg-white/[.04]">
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
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/60 dark:bg-white/[.06]"><div className="h-full rounded-full bg-gradient-to-r from-[#006BFF] to-[#00BFE8] dark:from-[#007BFF] dark:to-[#00E5FF]" style={{ width: `${courses.length ? (n / courses.length) * 100 : 0}%` }} /></div>
                <span className="w-6 text-right font-semibold">{n}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
