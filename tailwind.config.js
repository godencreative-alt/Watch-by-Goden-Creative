/** @type {import('tailwindcss').Config} */
// Neon Shōnen tokens. Light + dark via CSS vars in index.css.
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: { '2xl': '1280px' },
    },
    extend: {
      colors: {
        snow: 'var(--snow)',
        ink: 'var(--ink)',
        indigo: {
          DEFAULT: 'var(--indigo)',
          foreground: 'var(--indigo-foreground)',
        },
        sakura: {
          DEFAULT: 'var(--sakura)',
          foreground: 'var(--sakura-foreground)',
        },
        frost: 'var(--frost)',
        amber: 'var(--amber)',
        muted: 'var(--muted)',
        border: 'var(--border)',
      },
      fontFamily: {
        display: ['Bangers', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.875rem',
        lg: '0.625rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};
