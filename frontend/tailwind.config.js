/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#FBF7ED',
          100: '#F5ECD3',
          200: '#E8D5A3',
          300: '#D4B872',
          400: '#C9A227',
          500: '#B8860B',
          600: '#96700A',
          700: '#755908',
          800: '#544106',
          900: '#332804',
        },
        luxury: {
          black: '#0A0A0A',
          charcoal: '#1A1A1A',
          cream: '#F5F0E8',
          champagne: '#E8DFD0',
        },
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        shimmer: 'shimmer 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
