/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f7f4',
          100: '#dceee3',
          200: '#b9ddc7',
          300: '#8ec3a5',
          400: '#5ba37b',
          500: '#3a8761',
          600: '#2b6c4d',
          700: '#23563f',
          800: '#1e4533',
          900: '#1a3a2b',
        },
        whatsapp: '#25D366',
      },
    },
  },
  plugins: [],
}
