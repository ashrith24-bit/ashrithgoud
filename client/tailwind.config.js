/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        detective: {
          950: '#0a0f1e',
          900: '#0f172a',
          800: '#1e293b',
          accent: '#f59e0b',
          teal: '#0d9488',
        },
      },
    },
  },
  plugins: [],
};
