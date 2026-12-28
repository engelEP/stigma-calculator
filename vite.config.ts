import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative paths work both at a domain root and in a subfolder (GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
  test: { environment: 'jsdom' },
})
