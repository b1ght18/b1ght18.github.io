import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [react()],
})
