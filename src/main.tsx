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
const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: alFallar }),
  mutationCache: new MutationCache({ onError: alFallar }),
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
