import { useState } from 'react'
import { Buscador } from '@/components/Buscador.tsx'
import { useCandidatos, useVincular } from './consultas.ts'
import { FilaVinculado } from './FilaVinculado.tsx'
import { esLaMisma, type Referencia, referenciaDe } from './vinculos.ts'

/**
 * Elegir con qué vincular (RF-N7, RF-T6).
 *
 * **Se abre con resultados, no vacío**: sin escribir nada trae lo último de cada
 * módulo, que es lo que uno quiere vincular la mayoría de las veces — la tarea
 * que acaba de anotar, el gasto que acaba de cargar. Escribir es para lo demás.
 *
 * **Queda abierto después de vincular**: vincular una nota a dos tareas es un
 * gesto solo, y la que se acaba de elegir desaparece sola de la lista porque ya
 * está entre las excluidas.
 */
export const SelectorVinculo = ({
  origen,
  vinculadas,
}: {
  origen: Referencia
  /** Las que ya están vinculadas: no se ofrecen de nuevo. */
  vinculadas: Referencia[]
}) => {
  // Acá el texto vive en un `useState` y no en la URL: el selector es un
  // desplegable adentro de una pantalla, no una pantalla, y su búsqueda no es
  // algo a lo que uno quiera volver con el botón atrás.
  const [q, setQ] = useState('')

  const candidatos = useCandidatos(q)
  const vincular = useVincular()

  const ofrecidos = (candidatos.data ?? []).filter((entidad) => {
    const ref = referenciaDe(entidad)

    // La entidad no se vincula consigo misma —el backend lo rechaza— ni se
    // ofrece lo que ya está vinculado: sería un vínculo que no cambia nada.
    return !esLaMisma(ref, origen) && !vinculadas.some((otra) => esLaMisma(otra, ref))
  })

  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-3">
      <Buscador
        q={q}
        onBuscar={setQ}
        placeholder="Buscar una nota, una tarea o un gasto…"
        etiqueta="Buscar algo para vincular"
      />

      {candidatos.isError && (
        <p role="alert" className="text-destructive text-sm">
          {candidatos.error.message}
        </p>
      )}

      {vincular.isError && (
        <p role="alert" className="text-destructive text-sm">
          {vincular.error.message}
        </p>
      )}

      {ofrecidos.length === 0 ? (
        <p className="px-1 py-2 text-muted-foreground text-sm">
          {q ? `No hay nada que se llame "${q}".` : 'No hay nada más para vincular.'}
        </p>
      ) : (
        <ul>
          {ofrecidos.map((entidad) => (
            <li key={`${entidad.tipo}-${entidad.id}`}>
              <button
                type="button"
                disabled={vincular.isPending}
                onClick={() => vincular.mutate({ origen, destino: referenciaDe(entidad) })}
                className="flex min-h-11 w-full items-center gap-2 rounded-md px-1 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                <FilaVinculado entidad={entidad} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
