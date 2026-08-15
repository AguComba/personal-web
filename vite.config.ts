import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    // RNF-4: instalable como PWA, sin funcionamiento offline (alcance §6).
    VitePWA({
      // `injectManifest` y no `generateSW` porque el service worker se escribe
      // a mano (src/sw.ts) en vez de generarlo con una estrategia de cache.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',

      // Sin punto de inyección no hay precache: workbox deja de exigir que el
      // service worker referencie `self.__WB_MANIFEST` y el sw.js compilado
      // queda en el handler vacío, sin nada de workbox adentro.
      injectManifest: { injectionPoint: undefined },

      // El registro va inline en el HTML en vez de como archivo aparte: es una
      // petición menos contra los 2 s de carga de RNF-1.
      injectRegister: 'inline',

      manifest: {
        name: 'Personal',
        short_name: 'Personal',
        description: 'Notas, finanzas, calendario y pomodoro en un solo lugar.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',

        // zinc-50, el `background` del tema claro (sistema-de-diseno.md §6). El
        // manifest acepta un solo valor; la variante oscura la cubren los dos
        // <meta name="theme-color"> de index.html, que sí van por media query.
        background_color: '#fafafa',
        theme_color: '#fafafa',

        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          // El maskable es una fuente distinta y no un resize: el sistema lo
          // recorta con su propia forma, así que va a sangre (public/pwa-maskable.svg).
          {
            src: '/pwa-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    // Solo para dev. En producción el mismo trabajo lo hace nginx (nginx.conf):
    // sirve el bundle y proxea /api al contenedor de la API.
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
})
