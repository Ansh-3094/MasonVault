/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}', '../shared-ui/src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#17365D',
        gold: '#8C6A1F',
        cream: '#F7F1E3',
        ink: '#1F2937',
        muted: '#64748B',
      },
      boxShadow: {
        soft: '0 12px 32px rgba(23, 54, 93, 0.08)',
      },
    },
  },
  plugins: [],
};
