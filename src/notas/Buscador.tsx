import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input.tsx'

/** Lo que se espera desde la última tecla antes de pedirle a la API. */
const ESPERA_MS = 300

/**
 * RF-N5. El texto se escribe acá y se aplica con un respiro: sin eso, buscar
 * "reunión" son siete consultas a la Pi, seis de las cuales ya no le importan a
 * nadie cuando llegan.
 *
 * El valor vive en la URL, así que el estado local es solo el que hace falta
 * para escribir cómodo. Que el `q` esté en la URL es lo que hace que el botón
 * atrás deshaga la búsqueda en vez de salir del módulo.
 */
export const Buscador = ({ q, onBuscar }: { q: string; onBuscar: (q: string) => void }) => {
  const [texto, setTexto] = useState(q)

  // El callback llega inline desde la página, así que cambia de referencia en
  // cada render. Si estuviera en las dependencias, cada render cancelaría el
  // temporizador y lo volvería a arrancar, y la búsqueda no saldría nunca.
  const buscar = useRef(onBuscar)
  buscar.current = onBuscar

  useEffect(() => {
    if (texto === q) return

    const id = setTimeout(() => buscar.current(texto), ESPERA_MS)

    return () => clearTimeout(id)
  }, [texto, q])

  // La búsqueda también se limpia desde afuera (al tocar un tag, al volver al
  // listado): si eso pasa, el campo tiene que seguirlo.
  useEffect(() => {
    setTexto((actual) => (actual === q ? actual : q))
  }, [q])

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
        aria-hidden
      />

      <Input
        type="search"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        placeholder="Buscar en las notas…"
        aria-label="Buscar en las notas"
        className="px-10"
      />

      {texto && (
        <button
          type="button"
          onClick={() => {
            setTexto('')
            onBuscar('')
          }}
          aria-label="Limpiar la búsqueda"
          className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
