import type { ReactNode } from 'react'
import { Login } from './Login.tsx'
import { useSesion } from './sesion.ts'

const Centrado = ({ children }: { children: ReactNode }) => (
  <main className="grid min-h-dvh place-items-center bg-white p-6 text-center text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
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
        <p className="text-neutral-500 text-sm">Cargando…</p>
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
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
        >
          Reintentar
        </button>
      </Centrado>
    )
  }

  if (!sesion.data.autenticado) return <Login />

  return children
}
