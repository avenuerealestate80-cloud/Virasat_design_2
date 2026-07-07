/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f5f5f0',
          100: '#e8e6df',
          200: '#d4d0c4',
          300: '#b8b2a0',
          400: '#9a917a',
          500: '#7d7359',
          600: '#635a46',
          700: '#4e4738',
          800: '#3d382e',
          900: '#2e2b24',
        },
        gold: {
          50: '#fdf9ed',
          100: '#f9efc8',
          200: '#f2de8c',
          300: '#ecc756',
          400: '#e6b02e',
          500: '#d49a1f',
          600: '#b07a18',
          700: '#8a5e16',
          800: '#6e4b18',
          900: '#5c3f17',
        },
      },
    },
  },
  plugins: [],
};
