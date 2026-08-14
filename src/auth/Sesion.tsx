import type { ReactNode } from 'react'
import { Login } from './Login.tsx'
import { useSesion } from './sesion.ts'

const Centrado = ({ children }: { children: ReactNode }) => (
  <main className="grid min-h-dvh place-items-center bg-background p-6 text-center text-foreground">
    <div className="space-y-3">{children}</div>
  </main>
)

/**
 * La puerta de toda la app. No es una ruta `/login` a propósito: así la URL en
 * la que estabas se conserva, y al entrar volvés a esa pantalla sin tener que
 * acordarse de a dónde ibas.
 */
export const Sesion = ({ children }: { children: ReactNode }) => {
  const sesion = useSesion()

  if (sesion.isPending) {
    return (
      <Centrado>
        <p className="text-muted-foreground text-sm">Cargando…</p>
      </Centrado>
    )
  }

  // Que la API no conteste no es lo mismo que no estar logueado: si la Pi está
  // reiniciando y mostráramos el login, parecería que la contraseña dejó de andar.
  if (sesion.isError) {
    return (
      <Centrado>
        <p className="text-sm">{sesion.error.message}</p>
        <button
          type="button"
          onClick={() => sesion.refetch()}
          className="min-h-11 rounded-md border border-input px-3 py-2 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Reintentar
        </button>
      </Centrado>
    )
  }

  if (!sesion.data.autenticado) return <Login />

  return children
}
