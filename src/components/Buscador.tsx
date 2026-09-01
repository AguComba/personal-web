import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input.tsx'

/** Lo que se espera desde la última tecla antes de pedirle a la API. */
const ESPERA_MS = 300

/**
 * El campo de búsqueda con respiro. Entró con RF-N5 en el listado de notas y
 * subió a `components/` en la etapa 5, cuando la búsqueda global (RF-X1) y el
 * selector de vínculos pidieron el mismo control: es el mismo caso que
 * `SelectorMes`, y por eso está acá y no en `components/ui/`, que es shadcn
 * copiado.
 *
 * **El valor vive afuera** —en la URL en las dos pantallas, en un `useState` en
 * el selector— y acá adentro queda solo lo que hace falta para escribir cómodo.
 * Sin el debounce, buscar "reunión" son siete consultas a la Pi, seis de las
 * cuales ya no le importan a nadie cuando llegan.
 */
export const Buscador = ({
  q,
  onBuscar,
  placeholder,
  etiqueta,
  autoFocus = false,
}: {
  q: string
  onBuscar: (q: string) => void
  placeholder: string
  /** El `aria-label`: el campo no tiene `<label>` visible. */
  etiqueta: string
  autoFocus?: boolean
}) => {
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
        placeholder={placeholder}
        aria-label={etiqueta}
        // Solo la pantalla de búsqueda lo pide: se entra ahí para escribir, y
        // el teclado del celular tiene que estar arriba sin un tap más.
        autoFocus={autoFocus}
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
