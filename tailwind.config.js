/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        discord: {
          bg: '#0b0d12',
          surface: '#111318',
          card: '#161922',
          blurple: '#5865F2',
          blurpleHover: '#4752C4',
        },
      },
    },
  },
  plugins: [],
};
