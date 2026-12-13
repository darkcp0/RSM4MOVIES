import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0B0F',
        panel: '#141418',
        card: '#1A1A20',
        brand: '#E50914',
        muted: '#A0A3AD',
      },
      fontFamily: { sans: ['var(--font-tajawal)', 'system-ui', 'sans-serif'] },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { fadeUp: 'fadeUp .45s cubic-bezier(.22,.61,.36,1) both' },
    },
  },
  plugins: [],
};
export default config;
