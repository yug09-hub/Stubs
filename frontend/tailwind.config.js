/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#15172B',
        mist: '#E9ECF5',
        cobalt: { DEFAULT: '#2B35E8', dark: '#1F27B8' },
        marigold: '#FFB320',
        coral: '#E5484D',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
