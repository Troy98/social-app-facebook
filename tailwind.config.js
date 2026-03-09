/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        xBlue: '#1877F2',
        xDarkBlue: '#166FE5',
        xGray: '#E4E6EB',
        xDarkGray: '#65676B',
      }
    },
  },
  plugins: [],
}

