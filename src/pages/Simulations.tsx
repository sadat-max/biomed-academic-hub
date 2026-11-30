import { useMemo, useState } from 'react';
import { Activity, MonitorPlay, Zap, Timer } from 'lucide-react';
import { Card, CardHeader, PageHeader } from '../components/ui';
import { Tex } from '../components/Markdown';

function Slider({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-1 flex justify-between text-xs"><span className="font-semibold text-slate-600 dark:text-slate-300">{label}</span><span className="font-mono">{value} {unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-blue-600" aria-label={label} />
    </label>
  );
}

function OhmsLaw() {
  const [v, setV] = useState(12);
  const [r, setR] = useState(220);
  const i = v / r;
  const p = v * i;
  return (
    <Card className="pb-5">
      <CardHeader title="Ohm's law explorer" icon={<Zap size={16} />} subtitle="Change voltage and resistance; current and power update." />
      <div className="mt-4 grid gap-5 px-5 md:grid-cols-2">
        <div className="space-y-4">
          <Slider label="Supply voltage V" value={v} min={0} max={24} step={0.5} unit="V" onChange={setV} />
          <Slider label="Resistance R" value={r} min={10} max={2000} step={10} unit="Ω" onChange={setR} />
          <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-white/[.04]"><Tex latex={`I = \\dfrac{V}{R} = \\dfrac{${v}}{${r}} = ${(i * 1000).toFixed(2)}\\,\\text{mA}`} block /></div>
          <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-white/[.04]"><Tex latex={`P = VI = ${(p * 1000).toFixed(1)}\\,\\text{mW}`} block /></div>
        </div>
        <svg viewBox="0 0 260 180" className="w-full text-slate-700 dark:text-slate-200" role="img" aria-label="Series circuit diagram">
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M40 40 H200 V70" /><path d="M200 110 V140 H40 V105" /><path d="M40 75 V40" />
            <path d="M190 70 l20 5 l-20 5 l20 5 l-20 5 l20 5 l-20 5 l20 5" />
            <line x1="25" y1="80" x2="55" y2="80" /><line x1="32" y1="98" x2="48" y2="98" strokeWidth="3" />
          </g>
          <text x="62" y="94" fontSize="12" fill="currentColor">{v} V</text>
          <text x="214" y="94" fontSize="12" fill="currentColor">{r} Ω</text>
          {Array.from({ length: 6 }).map((_, k) => (
            <circle key={k} r="3.5" fill="#06b6d4">
              <animateMotion dur={`${Math.max(0.6, 6 - i * 60)}s`} repeatCount="indefinite" begin={`${k * 0.5}s`} path="M40 40 H200 V140 H40 Z" />
            </circle>
          ))}
          <text x="100" y="30" fontSize="12" fill="#0891b2" fontWeight="700">I = {(i * 1000).toFixed(1)} mA</text>
        </svg>
      </div>
    </Card>
  );
}

function RC() {
  const [r, setR] = useState(10);
  const [c, setC] = useState(100);
  const tau = r * 1e3 * c * 1e-6;
  const pts = useMemo(() => Array.from({ length: 101 }, (_, k) => { const t = (k / 100) * 5 * tau; return [k * 2.6, 140 - 120 * (1 - Math.exp(-t / tau))]; }), [tau]);
  return (
    <Card className="pb-5">
      <CardHeader title="RC charging curve" icon={<Timer size={16} />} subtitle="Capacitor voltage as a fraction of supply over five time constants." />
      <div className="mt-4 grid gap-5 px-5 md:grid-cols-[220px_1fr]">
        <div className="space-y-4">
          <Slider label="R" value={r} min={1} max={100} unit="kΩ" onChange={setR} />
          <Slider label="C" value={c} min={1} max={1000} unit="µF" onChange={setC} />
          <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-white/[.04]"><Tex latex={`\\tau = RC = ${tau.toFixed(3)}\\,\\text{s}`} block /></div>
        </div>
        <svg viewBox="0 0 270 160" className="w-full" role="img" aria-label="RC charging curve">
          <line x1="0" y1="140" x2="265" y2="140" stroke="#94a3b8" /><line x1="0" y1="20" x2="265" y2="20" stroke="#94a3b8" strokeDasharray="3 3" />
          <line x1="52" y1="20" x2="52" y2="140" stroke="#94a3b8" strokeDasharray="2 4" />
          <text x="54" y="155" fontSize="9" fill="#64748b">1τ (63.2%)</text><text x="230" y="155" fontSize="9" fill="#64748b">5τ</text>
          <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#2563eb" strokeWidth="2.5" />
        </svg>
      </div>
    </Card>
  );
}

function Ecg() {
  const [hr, setHr] = useState(72);
  const [noise, setNoise] = useState(0);
  const path = useMemo(() => {
    const period = 60 / hr;
    const out: string[] = [];
    for (let k = 0; k <= 600; k++) {
      const t = (k / 600) * 4;
      const ph = (t % period) / period;
      const g = (c: number, w: number, a: number) => a * Math.exp(-((ph - c) ** 2) / (2 * w * w));
      let y = g(0.18, 0.025, 0.15) - g(0.27, 0.008, 0.12) + g(0.3, 0.01, 1) - g(0.33, 0.01, 0.25) + g(0.55, 0.045, 0.3);
      y += noise * 0.05 * Math.sin(k * 1.7) * Math.sin(k * 0.31);
      out.push(`${k === 0 ? 'M' : 'L'}${(k / 600) * 600},${110 - y * 80}`);
    }
    return out.join(' ');
  }, [hr, noise]);
  return (
    <Card className="pb-5">
      <CardHeader title="Synthetic ECG waveform" icon={<Activity size={16} />} subtitle="Illustrative waveform made from Gaussian shapes for teaching P-QRS-T timing. Not clinical data." />
      <div className="mt-4 space-y-4 px-5">
        <div className="overflow-hidden rounded-xl bg-[#07122a] p-2">
          <svg viewBox="0 0 600 140" className="w-full" role="img" aria-label={`Synthetic ECG at ${hr} beats per minute`}>
            {Array.from({ length: 31 }).map((_, k) => <line key={k} x1={k * 20} y1="0" x2={k * 20} y2="140" stroke="#13306b" strokeWidth=".6" />)}
            {Array.from({ length: 8 }).map((_, k) => <line key={k} x1="0" y1={k * 20} x2="600" y2={k * 20} stroke="#13306b" strokeWidth=".6" />)}
            <path d={path} fill="none" stroke="#34d399" strokeWidth="2" />
            <text x="8" y="16" fill="#34d399" fontSize="12" fontFamily="monospace">HR {hr} bpm · RR {(60 / hr).toFixed(2)} s</text>
          </svg>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Slider label="Heart rate" value={hr} min={40} max={180} unit="bpm" onChange={setHr} />
          <Slider label="Added noise (interference demo)" value={noise} min={0} max={10} unit="" onChange={setNoise} />
        </div>
      </div>
    </Card>
  );
}

export function SimulationsPage() {
  return (
    <div>
      <PageHeader title="Interactive Simulations" icon={<MonitorPlay />} accent="from-cyan-600 to-emerald-500"
        subtitle="Small classroom demonstrations that run offline. More simulations can be added in later development phases." />
      <div className="grid gap-5 xl:grid-cols-2"><OhmsLaw /><RC /><div className="xl:col-span-2"><Ecg /></div></div>
    </div>
  );
}
