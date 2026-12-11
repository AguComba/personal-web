import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input.tsx'

/** Lo que se espera desde la última tecla antes de buscar. */
const ESPERA = 300

/**
 * El buscador del listado (RF-F10). El valor vive afuera —en la URL— y este
 * campo solo demora el aviso hasta que se deja de escribir.
 *
 * Dos detalles que se rompen si se tocan de memoria:
 *
 * - **`onCambiar` se guarda en un ref.** El padre lo recrea en cada render; con
 *   la función en las dependencias del efecto, cada render cancelaría el
 *   temporizador y no se buscaría nunca.
 * - **El texto local solo se pisa si la URL dice otra cosa.** Así el botón atrás
 *   del celular devuelve la búsqueda anterior, pero el espacio que uno acaba de
 *   tipear no desaparece cuando la URL vuelve recortada.
 */
export const CampoBusqueda = ({
  valor,
  onCambiar,
}: {
  valor: string
  onCambiar: (valor: string) => void
}) => {
  const [texto, setTexto] = useState(valor)
  const avisar = useRef(onCambiar)

  useEffect(() => {
    avisar.current = onCambiar
  })

  useEffect(() => {
    setTexto((actual) => (actual.trim() === valor ? actual : valor))
  }, [valor])

  useEffect(() => {
    if (texto.trim() === valor) return

    const temporizador = setTimeout(() => avisar.current(texto.trim()), ESPERA)
    return () => clearTimeout(temporizador)
  }, [texto, valor])

  return (
    <div className="relative">
      <Search
        className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        placeholder="Buscar en todos los movimientos"
        aria-label="Buscar movimientos"
        className="pr-11 pl-9 [&::-webkit-search-cancel-button]:hidden"
      />
      {texto && (
        <button
          type="button"
          aria-label="Borrar la búsqueda"
          onClick={() => {
            setTexto('')
            avisar.current('')
          }}
          className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
