import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Bookmark, BookmarkCheck, CheckCircle2, CircleDashed, Info, X } from 'lucide-react';
import { useIsBookmarked } from '../data/hooks';
import { toggleBookmark } from '../data/repo';
import { PLAN_STATUS, PREP_STATUS, VERIFICATION_LABEL, type PlanStatus, type PrepStatus, type Verification } from '../data/types';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

// ─── Buttons (liquid glass) ───
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'soft';
const VARIANTS: Record<Variant, string> = {
  primary: 'btn-liquid text-white bg-gradient-to-r from-[#006BFF] to-[#00A6E8] shadow-[0_8px_24px_-8px_rgba(0,107,255,.55)] hover:shadow-[0_10px_30px_-6px_rgba(0,191,232,.6)] dark:from-[#007BFF] dark:to-[#00C8F0] dark:shadow-[0_0_0_1px_rgba(0,229,255,.35),0_10px_30px_-8px_rgba(0,123,255,.7)] dark:hover:shadow-[0_0_0_1px_rgba(0,229,255,.6),0_12px_36px_-6px_rgba(0,229,255,.55)]',
  secondary: 'btn-liquid glass text-slate-700 hover:border-blue-400/60 dark:text-slate-100 dark:hover:border-cyan-300/50 dark:hover:shadow-[0_0_20px_-6px_rgba(0,229,255,.5)]',
  ghost: 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[.06] dark:hover:text-white',
  danger: 'btn-liquid bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-[0_8px_24px_-10px_rgba(225,29,72,.6)]',
  success: 'btn-liquid bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-[0_8px_24px_-10px_rgba(0,158,101,.6)] dark:from-emerald-500 dark:to-[#00E6A0] dark:text-night-950',
  soft: 'btn-liquid bg-blue-50/80 text-blue-700 ring-1 ring-inset ring-blue-200/60 hover:bg-blue-100 dark:bg-cyan-400/10 dark:text-cyan-200 dark:ring-cyan-300/20 dark:hover:bg-cyan-400/20',
};
export function Button({ variant = 'secondary', size = 'md', className, children, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'icon' }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-[14px] font-semibold transition-all duration-200 focus-ring hover:-translate-y-px active:translate-y-0 active:scale-[.96] disabled:opacity-50 disabled:pointer-events-none',
        size === 'sm' ? 'h-8 px-3 text-xs' : size === 'icon' ? 'h-9 w-9' : 'h-10 px-4 text-sm',
        VARIANTS[variant], className,
      )}
    >
      {children}
    </button>
  );
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} {...rest}
      className={cx('inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white/80 hover:text-blue-700 hover:shadow-[0_0_0_1px_rgba(0,107,255,.15)] focus-ring active:scale-95 dark:text-slate-400 dark:hover:bg-white/[.07] dark:hover:text-cyan-200 dark:hover:shadow-[0_0_16px_-4px_rgba(0,229,255,.5)]', className)}>
      {children}
    </button>
  );
}

// ─── Surfaces ───
export type Glow = 'blue' | 'cyan' | 'emerald' | 'violet' | 'magenta' | 'amber' | 'rose';
export const GLOW: Record<Glow, string> = {
  blue: 'rgba(0,123,255,.55)', cyan: 'rgba(0,229,255,.5)', emerald: 'rgba(0,230,160,.5)', violet: 'rgba(168,85,247,.55)',
  magenta: 'rgba(217,70,239,.5)', amber: 'rgba(245,158,11,.5)', rose: 'rgba(244,63,94,.5)',
};
/**
 * Glass card. `tilt` enables the cursor-reactive 3D tilt; every card gets the spotlight + edge glow.
 * `solid` gives a calm opaque surface for academic reading.
 */
export function Card({ className, children, tilt, solid, glow, style, ...rest }:
  React.HTMLAttributes<HTMLDivElement> & { tilt?: boolean; solid?: boolean; glow?: Glow }) {
  return (
    <div {...rest} style={glow ? { ...style, ['--glow' as string]: GLOW[glow] } : style}
      className={cx('min-w-0 rounded-[20px]', solid ? 'reading-surface' : 'glass spot', tilt && 'tilt', className)}>
      {!solid && <span className="spot-edge" aria-hidden="true" />}
      {children}
    </div>
  );
}
export function CardHeader({ title, icon, action, subtitle }: { title: ReactNode; icon?: ReactNode; action?: ReactNode; subtitle?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-blue-500/15 to-violet-500/15 text-blue-600 ring-1 ring-inset ring-blue-500/15 dark:from-cyan-400/15 dark:to-violet-500/20 dark:text-cyan-200 dark:ring-cyan-300/20">{icon}</span>}
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-ink dark:text-white">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/** Kinetic heading: words rise and fade in with a short stagger (once per mount). */
export function KineticText({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <motion.span key={i + w} aria-hidden="true" className="inline-block whitespace-pre"
          initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.45, delay: delay + i * 0.05, ease: [0.2, 0.8, 0.2, 1] }}>
          {w}{i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </span>
  );
}

export function PageHeader({ title, subtitle, icon, actions, accent = 'from-blue-600 to-cyan-500' }:
  { title: ReactNode; subtitle?: ReactNode; icon?: ReactNode; actions?: ReactNode; accent?: string }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        {icon && (
          <motion.div initial={{ opacity: 0, scale: .8, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 350, damping: 22 }}
            className={cx('relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg shadow-blue-900/20 ring-1 ring-white/30 dark:shadow-[0_0_24px_-4px_rgba(0,229,255,.45)]', accent)}>
            {icon}
          </motion.div>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink dark:text-white sm:text-[28px]">
            {typeof title === 'string' ? <KineticText text={title} /> : title}
          </h1>
          {subtitle && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .15, duration: .4 }} className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</motion.p>}
        </div>
      </div>
      {actions && <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1, duration: .35 }} className="flex flex-wrap items-center gap-2">{actions}</motion.div>}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="glass flex flex-col items-center justify-center rounded-[20px] border-dashed px-6 py-12 text-center">
      {icon && <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-cyan-400/15 text-blue-600 ring-1 ring-inset ring-blue-500/20 dark:text-cyan-200 dark:ring-cyan-300/25">{icon}</div>}
      <h3 className="font-semibold text-ink dark:text-slate-100">{title}</h3>
      {children && <div className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ─── Badges ───
const TONES = {
  slate: 'bg-slate-100/80 text-slate-700 ring-slate-300/60 dark:bg-slate-400/10 dark:text-slate-300 dark:ring-slate-400/25',
  blue: 'bg-blue-50/80 text-blue-700 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-200 dark:ring-blue-400/30',
  emerald: 'bg-emerald-50/80 text-emerald-700 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-200 dark:ring-emerald-300/30',
  green: 'bg-green-50/80 text-green-700 ring-green-200 dark:bg-green-400/10 dark:text-green-300 dark:ring-green-300/30',
  purple: 'bg-purple-50/80 text-purple-700 ring-purple-200 dark:bg-purple-500/15 dark:text-purple-200 dark:ring-purple-400/30',
  amber: 'bg-amber-50/80 text-amber-800 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-300/30',
  cyan: 'bg-cyan-50/80 text-cyan-700 ring-cyan-200 dark:bg-cyan-400/10 dark:text-cyan-200 dark:ring-cyan-300/30',
  rose: 'bg-rose-50/80 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-400/30',
} as const;
export type Tone = keyof typeof TONES;
export const TONE_CLASS = TONES;
export function Badge({ tone = 'slate', children, className, icon }: { tone?: Tone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset', TONES[tone], className)}>{icon}{children}</span>;
}

export function VerificationBadge({ v }: { v: Verification }) {
  const tone: Tone = v === 'verified' ? 'emerald' : v === 'pending' ? 'amber' : 'purple';
  const icon = v === 'verified' ? <CheckCircle2 size={11} /> : v === 'pending' ? <AlertTriangle size={11} /> : <Info size={11} />;
  return <Badge tone={tone} icon={icon}>{VERIFICATION_LABEL[v]}</Badge>;
}
// Status colours: Not Started gray-blue · In progress electric blue · Under review amber · Ready emerald · Completed green.
const PREP_TONE: Record<PrepStatus, Tone> = { 'not-started': 'slate', outline: 'cyan', developing: 'blue', review: 'amber', ready: 'emerald', completed: 'green' };
export const PREP_HEX: Record<PrepStatus, string> = { 'not-started': '#7b8aa5', outline: '#06b6d4', developing: '#0a7bff', review: '#f59e0b', ready: '#10b981', completed: '#22c55e' };
export function PrepBadge({ s }: { s: PrepStatus }) {
  return <Badge tone={PREP_TONE[s]} icon={<CircleDashed size={11} />}>{PREP_STATUS.find((p) => p.value === s)?.label}</Badge>;
}
const PLAN_TONE: Record<PlanStatus, Tone> = { 'not-started': 'slate', 'in-progress': 'blue', review: 'amber', ready: 'emerald' };
export function PlanBadge({ s }: { s: PlanStatus }) {
  return <Badge tone={PLAN_TONE[s]}>{PLAN_STATUS.find((p) => p.value === s)?.label}</Badge>;
}
export const planTone = (s: PlanStatus) => PLAN_TONE[s];

// ─── Progress ───
const BAR_GRAD: Record<string, string> = {
  'bg-blue-600': 'from-[#006BFF] to-[#00C8F0]', 'bg-emerald-600': 'from-emerald-600 to-[#00E6A0]', 'bg-emerald-500': 'from-emerald-500 to-[#00E6A0]',
  'bg-purple-600': 'from-violet-600 to-fuchsia-500', 'bg-amber-500': 'from-amber-500 to-yellow-400', 'bg-amber-600': 'from-amber-600 to-orange-400',
  'bg-cyan-600': 'from-cyan-600 to-sky-400', 'bg-rose-600': 'from-rose-600 to-pink-400',
};
export function Progress({ value, color = 'bg-blue-600', className, label }: { value: number; color?: string; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const grad = BAR_GRAD[color] ?? 'from-[#006BFF] to-[#00C8F0]';
  return (
    <div className={cx('relative h-2 w-full rounded-full bg-slate-200/70 dark:bg-white/[.07]', className)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={cx('relative h-full origin-left rounded-full bg-gradient-to-r animate-grow', grad)} style={{ width: `${v}%` }}>
        {v > 0 && <span className="absolute -right-0.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_2px_rgba(0,229,255,.7)] ring-2 ring-white/70 dark:bg-cyan-100" />}
      </div>
    </div>
  );
}
let ringId = 0;
export function Ring({ value, size = 64, stroke = 7, color = '#2563eb', children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const [id] = useState(() => `ring-${++ringId}`);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={color} /><stop offset="1" stopColor="#00E5FF" /></linearGradient>
          <filter id={id + 'g'}><feGaussianBlur stdDeviation="2.2" /></filter>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-200/80 dark:stroke-white/[.07]" />
        {v > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke={`url(#${id})`} strokeLinecap="round" opacity=".55" filter={`url(#${id}g)`}
          strokeDasharray={c} strokeDashoffset={c - (c * v) / 100} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)' }} />}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke={`url(#${id})`} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * v) / 100} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-ink dark:text-white">{children ?? <><AnimatedNumber value={v} />%</>}</div>
    </div>
  );
}

/** Shows the real value immediately; when stored data changes it tweens from the previous real value. */
export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current;
    prev.current = value;
    if (from === value) return;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 500);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(from + (value - from) * e));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className={cx('tabular-nums', className)}>{shown}</span>;
}

// ─── Form controls ───
export const inputCls =
  'w-full min-w-0 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2 text-sm text-ink placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-night-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400/60 dark:focus:ring-cyan-400/15';
export function Field({ label, hint, children, className }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{hint}</span>}
    </label>
  );
}
export function Input(p: React.InputHTMLAttributes<HTMLInputElement>) { return <input {...p} className={cx(inputCls, p.className)} />; }
export function Textarea(p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea rows={3} {...p} className={cx(inputCls, 'resize-y leading-relaxed', p.className)} />; }
export function Select({ options, ...p }: React.SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  return (
    <select {...p} className={cx(inputCls, 'pr-8', p.className)}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cx('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus-ring', checked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-white/[.15]')}>
      <span className={cx('inline-block h-5 w-5 rounded-full bg-white shadow transition', checked ? 'translate-x-5' : 'translate-x-0.5')} />
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: ReactNode }[] }) {
  const id = useId();
  return (
    <div className="inline-flex flex-wrap rounded-[14px] border border-[color:var(--glass-border)] bg-white/50 p-1 backdrop-blur dark:bg-night-950/50" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cx('relative inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-colors focus-ring',
            value === o.value ? 'text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white')}>
          {value === o.value && (
            <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-[10px] bg-gradient-to-r from-[#006BFF] to-[#00A6E8] shadow-[0_4px_14px_-4px_rgba(0,123,255,.6)]"
              transition={{ type: 'spring', stiffness: 350, damping: 30, mass: 0.8 }} />
          )}
          <span className="relative inline-flex items-center gap-1.5">{o.icon}{o.label}</span>
        </button>
      ))}
    </div>
  );
}

// ─── Modal ───
export function Modal({ open, onClose, title, children, footer, wide, dirty }:
  { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean | 'xl'; dirty?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const tryClose = () => { if (!dirty || confirm('Discard unsaved changes?')) onClose(); };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') tryClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, dirty]);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>('input:not([type=checkbox]):not([hidden]), textarea')?.focus(), 30);
    return () => clearTimeout(t);
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-[#030711]/55 p-4 backdrop-blur-sm animate-fadein sm:p-8" onMouseDown={(e) => e.target === e.currentTarget && tryClose()}>
      <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}
        initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={cx('glass-strong edge-iri relative w-full rounded-[22px]', wide === 'xl' ? 'max-w-5xl' : wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="flex items-center justify-between border-b border-[color:var(--glass-border)] px-5 py-4">
          <h2 className="text-lg font-semibold text-ink dark:text-white">{title}</h2>
          <IconButton label="Close" onClick={tryClose}><X size={18} /></IconButton>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-[color:var(--glass-border)] px-5 py-3">{footer}</div>}
      </motion.div>
    </div>,
    document.body,
  );
}

/** Confirm helper that names what will be deleted. */
export function confirmDelete(what: string) {
  return confirm(`Delete ${what}? This cannot be undone. (Tip: export a backup first from Backup and Restore.)`);
}

// ─── Toasts ───
type ToastMsg = { id: number; text: string; tone: 'ok' | 'err' };
let pushToast: (t: Omit<ToastMsg, 'id'>) => void = () => undefined;
export const toast = (text: string, tone: 'ok' | 'err' = 'ok') => pushToast({ text, tone });
export function Toaster() {
  const [items, setItems] = useState<ToastMsg[]>([]);
  useEffect(() => {
    pushToast = (t) => {
      const id = Date.now() + Math.random();
      setItems((s) => [...s, { ...t, id }]);
      setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 3200);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[80] flex flex-col gap-2" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={cx('pointer-events-auto animate-fadein rounded-[14px] border px-4 py-2.5 text-sm font-medium text-white shadow-lift backdrop-blur-md', t.tone === 'ok' ? 'border-emerald-300/30 bg-[#06281f]/90' : 'border-rose-300/30 bg-rose-700/90')}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

// ─── Bookmark button ───
export function BookmarkButton({ kind, entityId, title, path, className }: { kind: string; entityId: string; title: string; path: string; className?: string }) {
  const on = useIsBookmarked(kind, entityId);
  return (
    <IconButton label={on ? 'Remove bookmark' : 'Bookmark'} className={cx(on && 'text-amber-500 dark:text-amber-400', className)}
      onClick={async (e) => { e.preventDefault(); e.stopPropagation(); const now = await toggleBookmark({ kind, entityId, title, path }); toast(now ? 'Bookmarked' : 'Bookmark removed'); }}>
      {on ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
    </IconButton>
  );
}

export function StatCard({ label, value, icon, tone = 'blue', to, sub, glow }: { label: string; value: ReactNode; icon: ReactNode; tone?: Tone; to?: string; sub?: ReactNode; glow?: Glow }) {
  const g: Glow = glow ?? (tone === 'emerald' || tone === 'green' ? 'emerald' : tone === 'purple' ? 'violet' : tone === 'amber' ? 'amber' : tone === 'cyan' ? 'cyan' : tone === 'rose' ? 'magenta' : 'blue');
  const inner = (
    <Card tilt glow={g} className="group h-full p-4">
      <div className="flex items-start justify-between" data-depth="10">
        <span className={cx('flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset', TONES[tone])}>{icon}</span>
      </div>
      <div className="mt-3 text-2xl font-bold tracking-tight text-ink dark:text-white" data-depth="16">
        {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
      </div>
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
      {sub && <div className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">{sub}</div>}
    </Card>
  );
  return to ? <Link to={to} className="block h-full rounded-[18px] focus-ring">{inner}</Link> : inner;
}

export function useDebounced<T>(value: T, ms = 600) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

export function download(filename: string, content: string | Blob, mime = 'application/json') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function fmtDate(ts: number | string) {
  const d = typeof ts === 'number' ? new Date(ts) : new Date(ts + (ts.length === 10 ? 'T00:00:00' : ''));
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
export function timeAgo(ts: number) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return fmtDate(ts);
}
