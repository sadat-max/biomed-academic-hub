import profilePhoto from '../assets/profile.webp';
import { usePrefValue } from '../data/hooks';
import { cx } from './ui';

/** Logo mark: graduation-cap rhombus over an ECG trace, terminated by circuit nodes. */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bah-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset=".55" stopColor="#0891b2" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#bah-g)" />
      <path d="M32 11 L50 19 L32 27 L14 19 Z" fill="#fff" opacity=".95" />
      <path d="M46 21 v7" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      <path d="M8 41 H20 L24 33 L29 50 L35 26 L39 41 H56" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="41" r="3" fill="#a7f3d0" />
      <circle cx="56" cy="41" r="3" fill="#a7f3d0" />
    </svg>
  );
}

export function Logo({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={36} className="shrink-0 drop-shadow-sm" />
      {!collapsed && (
        <div className="leading-tight">
          <div className="text-[15px] font-extrabold tracking-tight text-ink dark:text-white">
            BioMed <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">Academic Hub</span>
          </div>
          <div className="text-[10px] font-medium uppercase tracking-[.14em] text-slate-400">Teaching &amp; Learning Portal</div>
        </div>
      )}
    </div>
  );
}

/** Hero illustration: patient monitor with ECG, circuit traces and lab flask. Pure SVG, theme aware. */
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 240" className={cx('select-none', className)} aria-hidden="true">
      <defs>
        <linearGradient id="hi-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1530" /><stop offset="1" stopColor="#0f2048" />
        </linearGradient>
        <linearGradient id="hi-glow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0" /><stop offset=".5" stopColor="#22d3ee" /><stop offset="1" stopColor="#34d399" />
        </linearGradient>
      </defs>
      {/* circuit traces */}
      <g stroke="currentColor" strokeWidth="1.5" fill="none" className="text-white/25">
        <path d="M0 200 H60 V170 H110" /><path d="M0 220 H90 V195 H130" /><path d="M300 40 H360 V20 H420" /><path d="M320 215 H380 V190 H420" />
      </g>
      <g className="fill-white/40"><circle cx="110" cy="170" r="3" /><circle cx="130" cy="195" r="3" /><circle cx="300" cy="40" r="3" /><circle cx="320" cy="215" r="3" /></g>
      {/* monitor */}
      <rect x="110" y="34" width="210" height="140" rx="14" fill="#e2e8f0" opacity=".18" />
      <rect x="118" y="42" width="194" height="124" rx="10" fill="url(#hi-screen)" />
      <g stroke="#1e3a8a" strokeWidth=".6" opacity=".6">
        {Array.from({ length: 9 }).map((_, i) => <line key={'v' + i} x1={118 + i * 24} y1="42" x2={118 + i * 24} y2="166" />)}
        {Array.from({ length: 6 }).map((_, i) => <line key={'h' + i} x1="118" y1={42 + i * 24} x2="312" y2={42 + i * 24} />)}
      </g>
      <path d="M124 104 H160 L168 92 L176 104 H188 L194 112 L202 62 L210 128 L216 104 H244 L252 94 L260 104 H306"
        fill="none" stroke="url(#hi-glow)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="420" strokeDashoffset="420" className="animate-dash" />
      <text x="128" y="60" fill="#34d399" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">HR 72</text>
      <text x="252" y="60" fill="#22d3ee" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">SpO₂ 98</text>
      <text x="128" y="156" fill="#fbbf24" fontSize="9" fontFamily="JetBrains Mono, monospace">NIBP 120/80</text>
      <rect x="196" y="174" width="38" height="18" fill="#e2e8f0" opacity=".18" /><rect x="170" y="190" width="90" height="8" rx="4" fill="#e2e8f0" opacity=".25" />
      {/* flask */}
      <g transform="translate(340 96)">
        <path d="M14 0 h16 v26 l18 40 a8 8 0 0 1 -7 11 h-38 a8 8 0 0 1 -7 -11 l18 -40 z" fill="#fff" opacity=".16" stroke="#fff" strokeOpacity=".5" />
        <path d="M5 58 l10 -20 h14 l10 20 a6 6 0 0 1 -5 9 h-24 a6 6 0 0 1 -5 -9z" fill="#34d399" opacity=".75" />
        <circle cx="20" cy="52" r="3" fill="#fff" opacity=".7" /><circle cx="28" cy="58" r="2" fill="#fff" opacity=".6" />
      </g>
      {/* atom / gear */}
      <g transform="translate(58 70)" stroke="#fff" strokeOpacity=".55" fill="none" strokeWidth="1.6">
        <ellipse rx="30" ry="11" /><ellipse rx="30" ry="11" transform="rotate(60)" /><ellipse rx="30" ry="11" transform="rotate(-60)" />
        <circle r="4" fill="#22d3ee" stroke="none" />
      </g>
    </svg>
  );
}

/** Small decorative illustrations for the three academic level cards. */
export function LevelArt({ level, className }: { level: string; className?: string }) {
  if (level === '4')
    return (
      <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M10 60 h20 l5 -10 l10 20 l10 -30 l8 20 h20" /><rect x="70" y="10" width="40" height="28" rx="4" /><path d="M76 30 l6 -8 l6 5 l8 -12" />
          <circle cx="22" cy="22" r="10" /><path d="M22 12 v20 M12 22 h20" />
        </g>
      </svg>
    );
  if (level === '5')
    return (
      <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect x="8" y="14" width="56" height="40" rx="5" /><path d="M14 38 h10 l4 -8 l6 16 l6 -22 l4 14 h14" />
          <path d="M70 20 h14 v14 h14 M84 34 v18 h20" /><circle cx="70" cy="20" r="3" /><circle cx="104" cy="52" r="3" /><circle cx="98" cy="34" r="3" />
          <path d="M20 64 h32" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="44" cy="40" r="26" /><circle cx="44" cy="40" r="14" /><path d="M18 40 h-8 M78 40 h-8" />
        <rect x="80" y="18" width="30" height="44" rx="5" /><path d="M86 28 h18 M86 36 h18 M86 44 h10" />
      </g>
    </svg>
  );
}

/** Profile photo. Uses a photo saved in Settings (stored locally), otherwise the bundled portrait. */
export function ProfileAvatar({ size = 32, className }: { size?: number; className?: string }) {
  const custom = usePrefValue<string>('profilePhoto', '');
  const name = usePrefValue<string>('profileName', 'Eng. Sadati');
  return (
    <img src={custom || profilePhoto} alt={`${name} profile photo`} width={size} height={size} draggable={false}
      className={cx('shrink-0 rounded-full object-cover ring-2 ring-white/80 dark:ring-cyan-300/40', className)} style={{ width: size, height: size }} />
  );
}
