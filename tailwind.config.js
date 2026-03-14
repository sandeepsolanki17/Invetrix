/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        heading: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        'brand-bg': '#f8fafc',
        'brand-surface': '#ffffff',
        'brand-surface2': '#f1f5f9',
        'brand-border': '#e2e8f0',
        'brand-border2': '#cbd5e1',
        'brand-card': '#ffffff',
        accent: '#0ea5e9',
        'accent-hover': '#0284c7',
        success: '#10b981',
        danger: '#ef4444',
        info: '#3b82f6',
        purple: '#8b5cf6',
        'text-primary': '#0f172a',
        'text-muted': '#475569',
        'text-subtle': '#94a3b8',
      },
      borderRadius: {
        card: '12px',
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        'pulse-ring': {
          '0%, 100%': { opacity: '0.3', transform: 'scale(1)' },
          '50%': { opacity: '0.1', transform: 'scale(1.5)' },
        },
      },
    },
  },
  plugins: [],
};
