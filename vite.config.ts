import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Solo para dev. En producción el mismo trabajo lo hace nginx (nginx.conf):
    // sirve el bundle y proxea /api al contenedor de la API.
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
})
