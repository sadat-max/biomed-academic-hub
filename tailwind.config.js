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
        ink: { DEFAULT: '#0f1d3a', soft: '#475569' },
        night: { 950: '#060b18', 900: '#0a1224', 850: '#0e1830', 800: '#131f3b', 700: '#1c2a4a', 600: '#2a3a5f' },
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
