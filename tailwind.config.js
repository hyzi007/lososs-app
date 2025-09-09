/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-blue': '#131624',
        'blue': '#282D43',
        'gold': '#FDCC65'
      }
    },
  },
  plugins: [],
}