/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#fbf7f0',
        cocoa: '#432713',
        caramel: '#a86d3e',
        ink: '#37271d',
        muted: '#85786e',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 35px rgba(67, 39, 19, 0.08)',
      },
    },
  },
  plugins: [],
}
