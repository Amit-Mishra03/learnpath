/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          primary: '#2563EB',
          emerald: '#10B981',
          amber: '#F59E0B',
          red: '#EF4444',
          slate: '#94A3B8',
          bg: '#F8FAFC',
          border: '#E2E8F0',
        },
      },
    },
  },
  plugins: [],
};
