import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

/**
 * Un aviso que confirma algo que pasó y se va solo: "Movimiento borrado".
 *
 * **Vive en el caché de TanStack Query**, no en un Context ni en una librería de
 * toasts: es el único estado global del proyecto (stack.md §3), y lo mismo ya
 * se hace con la sesión. Hace falta global porque el aviso se dispara en una
 * pantalla que se está yendo y se lee en la que aparece.
 *
 * La consulta nunca corre (`enabled: false`): solo se escribe con
 * `setQueryData` y se lee. El `id` hace que dos avisos iguales seguidos
 * reinicien el tiempo en vez de quedar como el mismo.
 */
const claveAviso = ['aviso']

type DatosAviso = { texto: string; id: number } | null

/** Cuánto queda en pantalla. Alcanza para leer cuatro palabras. */
const DURACION = 3000

export const useAvisar = () => {
  const cache = useQueryClient()

  return (texto: string) => {
    // Tipado aparte y no con el genérico de `setQueryData`: con un tipo que
    // admite `null`, su `Updater` no deja pasar el objeto.
    const aviso: DatosAviso = { texto, id: Date.now() }
    cache.setQueryData(claveAviso, aviso)
  }
}

/**
 * Se monta una vez, en el layout. En el celular va por encima de la barra
 * inferior; en desktop, abajo a la derecha del rail.
 *
 * `role="status"`: el lector de pantalla lo anuncia sin interrumpir.
 */
export const Aviso = () => {
  const cache = useQueryClient()
  const { data } = useQuery<DatosAviso>({
    queryKey: claveAviso,
    queryFn: () => null,
    enabled: false,
  })

  useEffect(() => {
    if (!data) return

    const temporizador = setTimeout(() => cache.setQueryData(claveAviso, null), DURACION)
    return () => clearTimeout(temporizador)
  }, [data, cache])

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex justify-center md:inset-x-auto md:right-8 md:bottom-8"
    >
      {data && (
        <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm shadow-sm">
          {data.texto}
        </p>
      )}
    </div>
  )
}
