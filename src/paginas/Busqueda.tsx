import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { type Resultados, sinResultados } from '@/busqueda/busqueda.ts'
import { useBusqueda } from '@/busqueda/consultas.ts'
import { Buscador } from '@/components/Buscador.tsx'
import { hoy } from '@/dominio/fechas.ts'
import { ListaNotas } from '@/notas/ListaNotas.tsx'
import { ItemTarea } from '@/tareas/ItemTarea.tsx'

/**
 * RF-X1: la búsqueda global, que es lo que uno usa cuando no se acuerda en qué
 * módulo cargó algo.
 *
 * **El texto vive en la URL**, como los filtros del listado de notas: el botón
 * atrás del celular deshace la búsqueda en vez de salir de la pantalla, y una
 * búsqueda se puede dejar abierta en una pestaña.
 *
 * Los resultados se dibujan con los componentes de cada módulo —la tarjeta de
 * una nota y la fila de una tarea, con su casilla—, así que desde acá se puede
 * completar una tarea sin abrirla. Traducir los resultados a una lista propia
 * habría dado dos formas distintas de mostrar lo mismo.
 */
export const Busqueda = () => {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''

  const resultados = useBusqueda(q)

  const buscar = (texto: string) => {
    const siguientes = new URLSearchParams(params)
    if (texto) siguientes.set('q', texto)
    else siguientes.delete('q')

    setParams(siguientes, { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="font-medium text-xl">Buscar</h1>

      <Buscador
        q={q}
        onBuscar={buscar}
        placeholder="Buscar en notas y tareas…"
        etiqueta="Buscar en notas y tareas"
        autoFocus
      />

      {q === '' && (
        <p className="text-muted-foreground text-sm">
          Escribí para buscar en todas tus notas y tus tareas, incluidas las archivadas.
        </p>
      )}

      {resultados.isError && (
        <p role="alert" className="text-destructive text-sm">
          {resultados.error.message}
        </p>
      )}

      {q !== '' && resultados.data && <Encontrado resultados={resultados.data} />}
    </div>
  )
}

const Encontrado = ({ resultados }: { resultados: Resultados }) => {
  if (sinResultados(resultados)) {
    return (
      <p className="text-muted-foreground text-sm">No hay nada que hable de "{resultados.q}".</p>
    )
  }

  return (
    <div className="space-y-6">
      {/* Las tareas van primero: lo que está por hacerse pesa más que lo que ya
          está escrito, y son las filas más cortas. */}
      <Seccion titulo="Tareas" cantidad={resultados.tareas.length}>
        <ul className="space-y-2">
          {resultados.tareas.map((tarea) => (
            <ItemTarea key={tarea.id} tarea={tarea} hoy={hoy()} />
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Notas" cantidad={resultados.notas.length}>
        <ListaNotas notas={resultados.notas} />
      </Seccion>
    </div>
  )
}

/** La sección vacía no se dibuja: un encabezado sobre nada hace buscar. */
const Seccion = ({
  titulo,
  cantidad,
  children,
}: {
  titulo: string
  cantidad: number
  children: ReactNode
}) => {
  if (cantidad === 0) return null

  return (
    <section className="space-y-2">
      <h2 className="flex items-baseline gap-2 font-medium text-muted-foreground text-sm">
        {titulo}
        <span className="text-xs tabular-nums">{cantidad}</span>
      </h2>
      {children}
    </section>
  )
}
