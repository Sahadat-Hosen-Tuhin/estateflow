import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  server: { strictPort: true, proxy: { '/api': 'http://127.0.0.1:4000' } },
  plugins: [react(), tailwindcss()],
})
