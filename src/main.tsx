import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { ErrorApi } from '@/api/cliente.ts'
import { claveSesion } from '@/auth/sesion.ts'
import { iniciarTema } from '@/tema/tema.ts'
import App from './App.tsx'
import './index.css'

// RF-X4. Antes de renderizar: la clase `dark` ya la puso el script de
// `index.html`, y esto la confirma y engancha el cambio de tema del sistema
// para el resto de la sesión.
iniciarTema()

// La cookie dura 30 días y se puede revocar rotando el secreto en la Pi: en
// algún momento una petición cualquiera va a volver 401. Cuando pasa, la app
// vuelve sola a la pantalla de login en vez de mostrar errores sueltos.
const alFallar = (error: Error) => {
  if (error instanceof ErrorApi && error.status === 401) {
    queryClient.setQueryData(claveSesion, { autenticado: false })
  }
}

// TanStack Query es el único estado global del proyecto (stack.md §3).
// Un 4xx no se arregla reintentando: un movimiento que no existe va a seguir
// sin existir. Con el reintento por defecto (tres, con espera creciente) una
// pantalla con un id viejo tardaba unos siete segundos en mostrar el error.
// Los de red y los 5xx sí se reintentan: la Pi puede estar reiniciando.
const reintentar = (fallos: number, error: Error) =>
  !(error instanceof ErrorApi && error.status >= 400 && error.status < 500) && fallos < 3

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: alFallar }),
  mutationCache: new MutationCache({ onError: alFallar }),
  defaultOptions: { queries: { retry: reintentar } },
})

// biome-ignore lint/style/noNonNullAssertion: #root está en index.html
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
