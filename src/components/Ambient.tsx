/**
 * Decorative ambient background: soft radial light fields plus faint biomedical patterns
 * (circuit traces, ECG waveform, DNA helix, hex grid). Purely visual, sits behind all content,
 * never receives pointer events. `calm` dims it further for reading routes (lessons, labs).
 */
import { cx } from './ui';

export function Ambient({ calm }: { calm?: boolean }) {
  return (
    <div aria-hidden="true" className={cx('ambient pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-opacity duration-700', calm ? 'opacity-50' : 'opacity-100')}>
      {/* Base gradient */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--bg)_0%,var(--bg-2)_100%)]" />
      {/* Light fields */}
      <div className="anim-drift absolute -left-[10%] -top-[20%] h-[70vh] w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgba(0,107,255,.16),transparent)] dark:bg-[radial-gradient(closest-side,rgba(0,123,255,.22),transparent)]" />
      <div className="anim-drift absolute -right-[12%] top-[8%] h-[65vh] w-[50vw] rounded-full bg-[radial-gradient(closest-side,rgba(147,51,234,.10),transparent)] [animation-delay:-8s] dark:bg-[radial-gradient(closest-side,rgba(168,85,247,.18),transparent)]" />
      <div className="anim-drift absolute bottom-[-25%] left-[25%] h-[60vh] w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgba(0,191,232,.12),transparent)] [animation-delay:-14s] dark:bg-[radial-gradient(closest-side,rgba(0,229,255,.12),transparent)]" />

      {/* Patterns */}
      <svg className="absolute inset-0 h-full w-full text-[#0b4fb3] opacity-[.06] dark:text-[#8cc8ff] dark:opacity-[.07]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="amb-hex" width="56" height="48.5" patternUnits="userSpaceOnUse" patternTransform="scale(1)">
            <path d="M14 0h28l14 24.25L42 48.5H14L0 24.25z" fill="none" stroke="currentColor" strokeWidth=".7" />
          </pattern>
          <pattern id="amb-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0v32" fill="none" stroke="currentColor" strokeWidth=".5" />
          </pattern>
          <radialGradient id="amb-fade" cx="70%" cy="15%" r="70%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="amb-mask"><rect width="100%" height="100%" fill="url(#amb-fade)" /></mask>
          <radialGradient id="amb-fade2" cx="10%" cy="90%" r="55%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="amb-mask2"><rect width="100%" height="100%" fill="url(#amb-fade2)" /></mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#amb-hex)" mask="url(#amb-mask)" />
        <rect width="100%" height="100%" fill="url(#amb-grid)" mask="url(#amb-mask2)" />
      </svg>

      {/* Circuit traces, top right */}
      <svg className="absolute right-0 top-0 h-[420px] w-[620px] text-[#006bff] opacity-[.10] dark:text-[#00e5ff] dark:opacity-[.13]" viewBox="0 0 620 420" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M620 40H470l-30 30H330l-20 20H200" /><circle cx="200" cy="90" r="4" />
        <path d="M620 96H520l-40 40H390" /><circle cx="390" cy="136" r="4" />
        <path d="M620 160H560l-30 30v60l-26 26H420" /><circle cx="420" cy="276" r="4" />
        <path d="M560 0v20l-22 22" /><path d="M470 40v-40" /><circle cx="330" cy="70" r="3" />
      </svg>

      {/* ECG waveform band */}
      <svg className="absolute left-0 right-0 top-[58%] h-24 w-full text-[#00a6e8] opacity-[.10] dark:text-[#00e5ff] dark:opacity-[.12]" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M0 60h180l14-8 12 8h40l10 14 16-64 14 76 12-26h70l18-10 20 10h220l14-8 12 8h40l10 14 16-64 14 76 12-26h70l18-10 20 10h300" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* DNA helix, bottom right */}
      <svg className="absolute bottom-6 right-6 h-[260px] w-[90px] text-[#9333ea] opacity-[.10] dark:text-[#a855f7] dark:opacity-[.16]" viewBox="0 0 90 260" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M15 0C75 32 75 63 15 96s-60 64 0 96 60 64 0 96" /><path d="M75 0C15 32 15 63 75 96s60 64 0 96-60 64 0 96" />
        {Array.from({ length: 12 }, (_, i) => { const y = 8 + i * 21; const w = Math.abs(Math.cos((y / 96) * Math.PI)) * 52; return <line key={i} x1={45 - w / 2} x2={45 + w / 2} y1={y} y2={y} />; })}
      </svg>
    </div>
  );
}
