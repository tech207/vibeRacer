/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        neon:  '#00FFB2',
        neon2: '#FF2D78',
        yellow: '#FFE600',
        dark:  '#0A0A0F',
        dark2: '#111118',
        dark3: '#1A1A24',
      },
      fontFamily: {
        bebas:  ['Bebas Neue', 'sans-serif'],
        space:  ['"Space Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
