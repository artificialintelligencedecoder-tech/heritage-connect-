/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FCF9F4',
          100: '#F7F1E7',
          200: '#EFE4D3',
          300: '#E2D0B6',
          400: '#CEB491',
        },
        terracotta: {
          50: '#FDF4F1',
          100: '#FAE4DC',
          200: '#F4C5B5',
          300: '#EB9F86',
          400: '#DF7554',
          500: '#C45333',
          600: '#A84226',
          700: '#8B341E',
          800: '#722C1C',
          900: '#5E271A',
        },
        espresso: {
          50: '#F6F3F0',
          100: '#EAE2DA',
          200: '#D4C4B4',
          300: '#B89E86',
          400: '#9B7B5F',
          500: '#7D5F46',
          600: '#644A36',
          700: '#4F392A',
          800: '#3D2C20',
          900: '#2A1D15',
          950: '#1A110C',
        },
        gold: {
          50: '#FBF8EE',
          100: '#F5EED4',
          200: '#EAD9A7',
          300: '#DEC072',
          400: '#D2A648',
          500: '#B8892D',
          600: '#966C23',
          700: '#77521E',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        heritage: '0 10px 30px -10px rgba(42, 29, 21, 0.12)',
        'heritage-lg': '0 20px 45px -15px rgba(42, 29, 21, 0.18)',
      },
    },
  },
  plugins: [],
}
