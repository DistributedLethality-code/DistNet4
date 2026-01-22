/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        monarch: {
          primary: '#2563eb',
          secondary: '#7c3aed',
          success: '#10b981',
          warning: '#f59e0b',
          danger: '#ef4444',
          dark: '#1e293b',
          light: '#f8fafc'
        }
      }
    },
  },
  plugins: [],
}
