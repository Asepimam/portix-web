/** @type {import('tailwindcss').Config} */
// The colors of the Portix app itself (portix-ui's dark palette).
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0B1120',
          900: '#0F172A',
          800: '#131B2E',
          700: '#1B2336',
          600: '#273349',
        },
        accent: '#22C55E',
      },
    },
  },
  plugins: [],
};
