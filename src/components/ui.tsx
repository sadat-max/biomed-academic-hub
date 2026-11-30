import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bookmark, BookmarkCheck, CheckCircle2, CircleDashed, Info, X } from 'lucide-react';
import { useIsBookmarked } from '../data/hooks';
import { toggleBookmark } from '../data/repo';
import { PLAN_STATUS, PREP_STATUS, VERIFICATION_LABEL, type PlanStatus, type PrepStatus, type Verification } from '../data/types';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

// ─── Buttons ───
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'soft';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-600/25 dark:bg-blue-500 dark:hover:bg-blue-400 dark:text-white',
  secondary: 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:bg-night-800 dark:text-slate-200 dark:border-night-600 dark:hover:bg-night-700',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-night-700 dark:hover:text-white',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  soft: 'bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25',
};
export function Button({ variant = 'secondary', size = 'md', className, children, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'icon' }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 focus-ring disabled:opacity-50 disabled:pointer-events-none active:scale-[.98]',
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
      className={cx('inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-ring dark:text-slate-400 dark:hover:bg-night-700 dark:hover:text-white', className)}>
      {children}
    </button>
  );
}

// ─── Surfaces ───
export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx('min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-card dark:border-night-700 dark:bg-night-850 dark:shadow-none', className)}>{children}</div>;
}
export function CardHeader({ title, icon, action, subtitle }: { title: ReactNode; icon?: ReactNode; action?: ReactNode; subtitle?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5">
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-night-700 dark:text-slate-300">{icon}</span>}
        <div className="min-w-0">
          <h3 className="font-semibold text-ink dark:text-slate-100 truncate">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, icon, actions, accent = 'from-blue-600 to-cyan-500' }:
  { title: ReactNode; subtitle?: ReactNode; icon?: ReactNode; actions?: ReactNode; accent?: string }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-fadein">
      <div className="flex items-center gap-4 min-w-0">
        {icon && <div className={cx('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg shadow-blue-900/10', accent)}>{icon}</div>}
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink dark:text-white">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center dark:border-night-600 dark:bg-night-850/50">
      {icon && <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">{icon}</div>}
      <h3 className="font-semibold text-ink dark:text-slate-100">{title}</h3>
      {children && <div className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ─── Badges ───
const TONES = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  purple: 'bg-purple-50 text-purple-700 ring-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:ring-purple-500/30',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  cyan: 'bg-cyan-50 text-cyan-700 ring-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/30',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
} as const;
export type Tone = keyof typeof TONES;
export function Badge({ tone = 'slate', children, className, icon }: { tone?: Tone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset', TONES[tone], className)}>{icon}{children}</span>;
}

export function VerificationBadge({ v }: { v: Verification }) {
  const tone: Tone = v === 'verified' ? 'emerald' : v === 'pending' ? 'amber' : 'purple';
  const icon = v === 'verified' ? <CheckCircle2 size={11} /> : v === 'pending' ? <AlertTriangle size={11} /> : <Info size={11} />;
  return <Badge tone={tone} icon={icon}>{VERIFICATION_LABEL[v]}</Badge>;
}
const PREP_TONE: Record<PrepStatus, Tone> = { 'not-started': 'slate', outline: 'cyan', developing: 'blue', review: 'amber', ready: 'emerald', completed: 'purple' };
export function PrepBadge({ s }: { s: PrepStatus }) {
  return <Badge tone={PREP_TONE[s]} icon={<CircleDashed size={11} />}>{PREP_STATUS.find((p) => p.value === s)?.label}</Badge>;
}
const PLAN_TONE: Record<PlanStatus, Tone> = { 'not-started': 'slate', 'in-progress': 'blue', review: 'amber', ready: 'emerald' };
export function PlanBadge({ s }: { s: PlanStatus }) {
  return <Badge tone={PLAN_TONE[s]}>{PLAN_STATUS.find((p) => p.value === s)?.label}</Badge>;
}
export const planTone = (s: PlanStatus) => PLAN_TONE[s];

// ─── Progress ───
export function Progress({ value, color = 'bg-blue-600', className, label }: { value: number; color?: string; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-night-700', className)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={cx('h-full origin-left rounded-full animate-grow', color)} style={{ width: `${v}%` }} />
    </div>
  );
}
export function Ring({ value, size = 64, stroke = 7, color = '#2563eb', children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-100 dark:stroke-night-700" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke={color} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * Math.max(0, Math.min(100, value))) / 100} style={{ transition: 'stroke-dashoffset .9s ease' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-ink dark:text-white">{children ?? `${value}%`}</div>
    </div>
  );
}

// ─── Form controls ───
export const inputCls =
  'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-night-600 dark:bg-night-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400';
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
      className={cx('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus-ring', checked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-night-600')}>
      <span className={cx('inline-block h-5 w-5 rounded-full bg-white shadow transition', checked ? 'translate-x-5' : 'translate-x-0.5')} />
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: ReactNode }[] }) {
  return (
    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-night-600 dark:bg-night-900" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cx('inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-semibold transition focus-ring',
            value === o.value ? 'bg-white text-blue-700 shadow-sm dark:bg-night-700 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white')}>
          {o.icon}{o.label}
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
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-[2px] sm:p-8" onMouseDown={(e) => e.target === e.currentTarget && tryClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}
        className={cx('w-full animate-fadein rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-night-600 dark:bg-night-850', wide === 'xl' ? 'max-w-5xl' : wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-night-700">
          <h2 className="text-lg font-semibold text-ink dark:text-white">{title}</h2>
          <IconButton label="Close" onClick={tryClose}><X size={18} /></IconButton>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-3 dark:border-night-700">{footer}</div>}
      </div>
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
        <div key={t.id} className={cx('pointer-events-auto animate-fadein rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-lift', t.tone === 'ok' ? 'bg-slate-900 dark:bg-emerald-600' : 'bg-rose-600')}>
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

export function StatCard({ label, value, icon, tone = 'blue', to, sub }: { label: string; value: ReactNode; icon: ReactNode; tone?: Tone; to?: string; sub?: ReactNode }) {
  const inner = (
    <Card className={cx('group h-full p-4 transition duration-200', to && 'hover:-translate-y-0.5 hover:shadow-lift hover:border-blue-300 dark:hover:border-blue-500/50')}>
      <div className="flex items-start justify-between">
        <span className={cx('flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset', TONES[tone])}>{icon}</span>
      </div>
      <div className="mt-3 text-2xl font-bold tracking-tight text-ink dark:text-white">{value}</div>
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
      {sub && <div className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">{sub}</div>}
    </Card>
  );
  return to ? <Link to={to} className="block rounded-2xl focus-ring">{inner}</Link> : inner;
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
