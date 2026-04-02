/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#1e1e1e',
          raised: '#252526',
          overlay: '#2d2d2d',
          border: '#3e3e3e',
        },
        accent: {
          DEFAULT: '#3B82F6',
          hover: '#2563EB',
        },
        status: {
          active: '#3B82F6',
          done: '#22C55E',
          pending: '#6B7280',
          error: '#EF4444',
          warning: '#F59E0B',
        },
      },
    },
  },
  plugins: [],
};
