import typography from '@tailwindcss/typography';
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: { DEFAULT: '#08152D', soft: '#475569' },
        frost: { DEFAULT: '#EEF4FC', 2: '#E3EDFA' },
        night: { 950: '#030711', 900: '#060D1F', 850: '#0A1428', 800: '#0F1E37', 700: '#172A4A', 600: '#24406A' },
        neon: { blue: '#007BFF', cyan: '#00E5FF', violet: '#A855F7', magenta: '#D946EF', emerald: '#00E6A0' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,29,58,.05), 0 4px 16px -4px rgba(15,29,58,.08)',
        lift: '0 2px 4px rgba(15,29,58,.06), 0 16px 32px -8px rgba(15,29,58,.18)',
      },
      keyframes: {
        grow: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
        fadein: { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
        dash: { to: { strokeDashoffset: 0 } },
      },
      animation: {
        grow: 'grow .9s cubic-bezier(.2,.8,.2,1) both',
        fadein: 'fadein .25s ease-out both',
        dash: 'dash 3s ease-out forwards',
      },
    },
  },
  plugins: [typography],
};
