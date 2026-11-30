import {
  Atom, BadgeCheck, Bot, BookOpenText, Briefcase, CircuitBoard, Cpu, Factory, Fan, HeartPulse, Layers, Lightbulb,
  MessagesSquare, PenTool, Radiation, Scale, ScanLine, Sigma, Sun, Wrench, Zap, type LucideIcon,
} from 'lucide-react';

export interface CategoryMeta { icon: LucideIcon; from: string; to: string; }

// Colours are Tailwind gradient stops used on course covers.
export const CATEGORY_META: Record<string, CategoryMeta> = {
  Communication: { icon: MessagesSquare, from: 'from-sky-500', to: 'to-blue-600' },
  Mathematics: { icon: Sigma, from: 'from-indigo-500', to: 'to-violet-600' },
  Physics: { icon: Atom, from: 'from-cyan-500', to: 'to-sky-600' },
  'Biomedical Equipment': { icon: HeartPulse, from: 'from-rose-500', to: 'to-pink-600' },
  'Electrical Engineering': { icon: Zap, from: 'from-amber-500', to: 'to-orange-600' },
  'Medical Electronics': { icon: CircuitBoard, from: 'from-emerald-500', to: 'to-teal-600' },
  'Medical Imaging': { icon: ScanLine, from: 'from-blue-600', to: 'to-indigo-700' },
  'Computing & Automation': { icon: Cpu, from: 'from-slate-600', to: 'to-slate-800' },
  'Management & Business': { icon: Briefcase, from: 'from-teal-500', to: 'to-emerald-600' },
  'Quality & Safety': { icon: BadgeCheck, from: 'from-lime-500', to: 'to-green-600' },
  'Equipment Maintenance': { icon: Wrench, from: 'from-orange-500', to: 'to-red-600' },
  'Mechanical & HVAC': { icon: Fan, from: 'from-cyan-600', to: 'to-blue-700' },
  'Industrial Training': { icon: Factory, from: 'from-stone-500', to: 'to-stone-700' },
  'Therapeutic Equipment': { icon: Radiation, from: 'from-fuchsia-500', to: 'to-purple-700' },
  Projects: { icon: Lightbulb, from: 'from-yellow-500', to: 'to-amber-600' },
  'Renewable Energy': { icon: Sun, from: 'from-amber-400', to: 'to-lime-600' },
  'Ethics & Professionalism': { icon: Scale, from: 'from-purple-500', to: 'to-indigo-600' },
  'Engineering Drawing': { icon: PenTool, from: 'from-zinc-500', to: 'to-zinc-700' },
  Materials: { icon: Layers, from: 'from-yellow-600', to: 'to-orange-700' },
  Automation: { icon: Bot, from: 'from-slate-500', to: 'to-slate-700' },
};
export const DEFAULT_CATEGORY: CategoryMeta = { icon: BookOpenText, from: 'from-blue-500', to: 'to-cyan-600' };
export const categoryMeta = (c: string) => CATEGORY_META[c] ?? DEFAULT_CATEGORY;
export const CATEGORY_NAMES = Object.keys(CATEGORY_META);

// Level accent classes (static strings so Tailwind keeps them).
export const LEVEL_ACCENT = {
  blue: { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-600', soft: 'bg-blue-50 dark:bg-blue-500/10', ring: 'ring-blue-500/30', border: 'border-blue-500', grad: 'from-blue-600 to-sky-500', dot: 'bg-blue-500', hex: '#2563eb' },
  emerald: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-600', soft: 'bg-emerald-50 dark:bg-emerald-500/10', ring: 'ring-emerald-500/30', border: 'border-emerald-500', grad: 'from-emerald-600 to-teal-500', dot: 'bg-emerald-500', hex: '#059669' },
  purple: { text: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-600', soft: 'bg-purple-50 dark:bg-purple-500/10', ring: 'ring-purple-500/30', border: 'border-purple-500', grad: 'from-purple-600 to-fuchsia-500', dot: 'bg-purple-500', hex: '#9333ea' },
  amber: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-600', soft: 'bg-amber-50 dark:bg-amber-500/10', ring: 'ring-amber-500/30', border: 'border-amber-500', grad: 'from-amber-500 to-orange-500', dot: 'bg-amber-500', hex: '#d97706' },
  cyan: { text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-600', soft: 'bg-cyan-50 dark:bg-cyan-500/10', ring: 'ring-cyan-500/30', border: 'border-cyan-500', grad: 'from-cyan-600 to-sky-500', dot: 'bg-cyan-500', hex: '#0891b2' },
  rose: { text: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-600', soft: 'bg-rose-50 dark:bg-rose-500/10', ring: 'ring-rose-500/30', border: 'border-rose-500', grad: 'from-rose-600 to-pink-500', dot: 'bg-rose-500', hex: '#e11d48' },
} as const;
export type LevelColor = keyof typeof LEVEL_ACCENT;
