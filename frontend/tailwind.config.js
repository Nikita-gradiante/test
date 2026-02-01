/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1a73e8', // The specific Google-like blue from your image
          bg: '#F0F4F9',   // The specific light grey-blue background
        }
      }
    },
  },
  plugins: [],
}