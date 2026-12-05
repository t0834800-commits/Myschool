/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'Segoe UI', 'Tahoma', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#eef7ff',
          100: '#d9edff',
          200: '#bce0ff',
          300: '#8ecdff',
          400: '#59b0fc',
          500: '#3291f6',
          600: '#1c73eb',
          700: '#155bd7',
          800: '#1849ae',
          900: '#193f89',
          950: '#0f2a5c',
        },
        accent: {
          50: '#ecfdf7',
          100: '#d1faec',
          200: '#a7f3dc',
          300: '#6ee7c7',
          400: '#34d3a6',
          500: '#14b87f',
          600: '#099268',
          700: '#0b7556',
          800: '#0d5d46',
          900: '#0e4c3b',
          950: '#032e26',
        },
      },
    },
  },
  plugins: [],
};
