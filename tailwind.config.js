/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Space Grotesk Variable', 'Noto Sans SC Variable', 'sans-serif'],
        sans: ['Manrope Variable', 'Noto Sans SC Variable', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Noto Sans SC Variable', 'monospace'],
      },
      colors: { canvas: '#0c0c0c', ink: '#d7e2ea', muted: '#a6a8ab' },
    },
  },
  plugins: [],
}
