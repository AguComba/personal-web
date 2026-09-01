import { Link2, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { useDesvincular, useVinculos } from './consultas.ts'
import { FilaVinculado } from './FilaVinculado.tsx'
import { SelectorVinculo } from './SelectorVinculo.tsx'
import { type Referencia, referenciaDe, rutaDe } from './vinculos.ts'

/**
 * RF-X2: los vínculos de una entidad, en el detalle de esa entidad y en los dos
 * sentidos. Es el mismo bloque en la nota, en la tarea y en el movimiento — la
 * relación no tiene dirección, así que tampoco tiene por qué tenerla la pantalla.
 *
 * Va al pie y no arriba: lo primero de una nota es la nota. Los vínculos son el
 * "y esto con qué tiene que ver", que se lee después de leerla.
 *
 * **Desvincular no pide confirmación**, a diferencia de borrar: no se pierde
 * nada: las dos entidades siguen ahí y volver a vincularlas son dos taps.
 */
export const Vinculos = ({ de }: { de: Referencia }) => {
  const vinculos = useVinculos(de)
  const desvincular = useDesvincular()
  const [vinculando, setVinculando] = useState(false)

  const lista = vinculos.data ?? []

  return (
    <section className="space-y-2 border-border border-t pt-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-2 font-medium text-muted-foreground text-sm">
          Vínculos
          {lista.length > 0 && <span className="text-xs tabular-nums">{lista.length}</span>}
        </h2>

        <Button
          type="button"
          variant="ghost"
          aria-expanded={vinculando}
          onClick={() => setVinculando((abierto) => !abierto)}
          className="text-muted-foreground"
        >
          <Link2 aria-hidden />
          {vinculando ? 'Listo' : 'Vincular'}
        </Button>
      </div>

      {vinculando && (
        <SelectorVinculo
          origen={de}
          vinculadas={lista.map(({ entidad }) => referenciaDe(entidad))}
        />
      )}

      {vinculos.isError && (
        <p role="alert" className="text-destructive text-sm">
          {vinculos.error.message}
        </p>
      )}

      {lista.length === 0 && !vinculando && !vinculos.isPending && (
        <p className="text-muted-foreground text-sm">
          Sin vínculos. Se puede enganchar con una nota, una tarea o un gasto.
        </p>
      )}

      <ul className="space-y-2">
        {lista.map(({ id, entidad }) => (
          // Dos destinos en la misma fila —el vínculo lleva a la entidad, la
          // cruz lo borra—, así que se repite la solución de la tarjeta de una
          // nota: el link cubre la fila con un `::after` y la cruz queda encima
          // con `z-10`. Sacarle el `z-10` hace que desvincular navegue.
          <li
            key={id}
            className="relative flex items-center gap-2 rounded-lg border border-border bg-card py-2 pr-1 pl-3 transition-colors hover:bg-accent"
          >
            <Link
              to={rutaDe(entidad)}
              className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-sm after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FilaVinculado entidad={entidad} />
            </Link>

            <button
              type="button"
              disabled={desvincular.isPending}
              onClick={() => desvincular.mutate(id)}
              aria-label="Quitar el vínculo"
              className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
