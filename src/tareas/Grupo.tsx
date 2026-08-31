import { cn } from '@/lib/utils.ts'
import { ItemTarea } from './ItemTarea.tsx'
import type { Tarea } from './tareas.ts'

/**
 * Uno de los montones de la agenda (RF-T3). El que está vacío no se dibuja: un
 * encabezado "Vencidas" sobre nada es peor que no tenerlo, porque hace buscar.
 *
 * La cuenta va al lado del título y no en una insignia: lo que se quiere saber
 * de un vistazo es cuántas cosas hay, y un número basta.
 */
export const Grupo = ({
  titulo,
  tareas,
  hoy,
  vencido = false,
}: {
  titulo: string
  tareas: Tarea[]
  hoy: string
  /** Solo el montón de vencidas: es el único que se marca (sistema-de-diseno.md §4). */
  vencido?: boolean
}) => {
  if (tareas.length === 0) return null

  return (
    <section className="space-y-2">
      <h2
        className={cn(
          'flex items-baseline gap-2 font-medium text-sm',
          vencido ? 'text-vencida' : 'text-muted-foreground',
        )}
      >
        {titulo}
        <span className="text-xs tabular-nums">{tareas.length}</span>
      </h2>

      <ul className="space-y-2">
        {tareas.map((tarea) => (
          <ItemTarea key={tarea.id} tarea={tarea} hoy={hoy} />
        ))}
      </ul>
    </section>
  )
}
