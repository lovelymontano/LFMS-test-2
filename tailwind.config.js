/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'sorsu-red': '#800000',
        'sorsu-yellow': '#ffcc00',
      },
    },
  },
  plugins: [],
}