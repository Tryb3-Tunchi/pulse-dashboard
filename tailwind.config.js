/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        void:    '#080b14',
        panel:   '#0d1424',
        card:    '#111827',
        border:  '#1e2d45',
        neon:    '#00ffe0',
        plasma:  '#bf5af2',
        solar:   '#ff6b35',
        ice:     '#38bdf8',
        acid:    '#a8ff3e',
        danger:  '#ff3b5c',
        warn:    '#ffb800',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in':   'slideIn 0.3s ease-out',
        'fade-in':    'fadeIn 0.4s ease-out',
        'glow':       'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        slideIn: {
          '0%':   { transform: 'translateY(-8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        glow: {
          '0%':   { boxShadow: '0 0 5px #00ffe040' },
          '100%': { boxShadow: '0 0 20px #00ffe080, 0 0 40px #00ffe020' },
        },
      },
    },
  },
  plugins: [],
}