/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        wellness: {
          50: '#F5FBF6',
          100: '#DCF5E6',
          200: '#B6E8CF',
          300: '#8BD6B1',
          400: '#52B57A',
          500: '#24905C',
          600: '#1A704C',
          700: '#175C42',
          800: '#154E36',
          900: '#0F3F2C',
        },
        sage: {
          50: '#F3F9F5',
          100: '#E9F6EE',
          200: '#CFEDE0',
          300: '#A8DAC1',
          400: '#78C59A',
          500: '#5AA87C',
          600: '#3A8460',
          700: '#2F6E50',
          800: '#245B45',
          900: '#1E4F3C',
        },
        teal: {
          50: '#ECF9F7',
          100: '#D5F1ED',
          200: '#B9EEE8',
          300: '#7BD4C8',
          400: '#39C2B4',
          500: '#16A99B',
          600: '#139A8F',
          700: '#10766F',
          800: '#0E635B',
          900: '#0B4C45',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          soft: '#F5F7F3',
        },
        border: {
          light: '#D9E8DE',
        },
        text: {
          muted: '#556B64',
          strong: '#13392E',
        },
      },
      boxShadow: {
        wellness: '0 24px 80px rgba(15, 110, 90, 0.10)',
        card: '0 14px 36px rgba(17, 61, 44, 0.08)',
      },
      borderRadius: {
        xl: '1.25rem',
        '2xl': '1.75rem',
        '3xl': '2rem',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
