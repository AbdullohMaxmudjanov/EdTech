/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef3fa', 100: '#d8e4f4', 200: '#b3c8e6', 300: '#7fa4d2',
          400: '#4b7bb8', 500: '#2c5b9c', 600: '#1d467e', 700: '#173566',
          800: '#102746', 900: '#0b1b34', 950: '#061124',
        },
        royal: {
          50: '#eef4ff', 100: '#dce8ff', 200: '#bad0ff', 300: '#8eb0ff',
          400: '#5c85fb', 500: '#3563e9', 600: '#2448c9', 700: '#1d39a1',
          800: '#1c327f', 900: '#1c2d64',
        },
        gold: {
          50: '#fbf7e8', 100: '#f5ebc6', 200: '#ecd68b', 300: '#e2bc4f',
          400: '#d9a52d', 500: '#c68a1d', 600: '#a96c19', 700: '#874f1c',
          800: '#70421f', 900: '#5e381d',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(11, 27, 52, 0.12)',
        card: '0 4px 24px -8px rgba(11, 27, 52, 0.10)',
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.4s ease-out both',
      },
    },
  },
  plugins: [],
};
