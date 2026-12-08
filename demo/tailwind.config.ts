import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './pipeline/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-hover': 'var(--surface-hover)',
        border: 'var(--border)',
        accent: 'var(--accent)',
        positive: 'var(--positive)',
        warning: 'var(--warning)',
        critical: 'var(--critical)',
        foreground: 'var(--text)',
        muted: 'var(--text-muted)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      keyframes: {
        'node-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'value-flash': {
          '0%': { backgroundColor: 'color-mix(in srgb, var(--accent) 35%, transparent)' },
          '100%': { backgroundColor: 'transparent' },
        },
      },
      animation: {
        'node-in': 'node-in 0.32s cubic-bezier(0.22, 1, 0.36, 1) both',
        'value-flash': 'value-flash 1.1s ease-out both',
      },
    },
  },
  plugins: [],
}

export default config
