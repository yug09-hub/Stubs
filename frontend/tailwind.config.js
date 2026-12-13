/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#0A0714',
        surface: '#130F22',
        raised: '#1C1633',
        ivory: '#F4F2FF',
        mute: '#A3A0BC',
        violet: { DEFAULT: '#7C5CFF', soft: '#A894FF', deep: '#5A3FE0' },
        rose: '#FF4D8D',
        gold: '#FFC857',
        mint: '#3DDC97',
      },
      fontFamily: {
        display: ['Manrope', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(124, 92, 255, 0.55)',
        lift: '0 18px 40px -18px rgba(0, 0, 0, 0.8)',
      },
    },
  },
  plugins: [],
};