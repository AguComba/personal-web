import { Link } from 'react-router'
import { fechaLarga, fechaRelativa } from '@/dominio/fechas.ts'
import { cn } from '@/lib/utils.ts'
import { Casilla } from './Casilla.tsx'
import type { Tarea } from './tareas.ts'

/**
 * Una tarea en cualquier lista: la agenda y el panel del día del calendario.
 *
 * Son dos destinos en la misma fila —la casilla completa, el resto abre la
 * tarea—, así que se repite la solución de la tarjeta de una nota: el link no
 * envuelve el contenido sino que lo cubre con un `::after`, y la casilla queda
 * por encima con `z-10`. Sacarle el `z-10` a la casilla hace que completar
 * navegue.
 */
export const ItemTarea = ({
  tarea,
  hoy,
  desde,
}: {
  tarea: Tarea
  hoy: string
  /** De dónde se llega, para que la pantalla de edición sepa a dónde volver. */
  desde?: 'calendario'
}) => {
  const completada = tarea.completadaEn !== null
  const vencida = !completada && tarea.fecha !== null && tarea.fecha < hoy

  return (
    <li className="relative flex items-center gap-1 rounded-lg border border-border bg-card pr-3 transition-colors hover:bg-accent">
      <Casilla tarea={tarea} />

      <Link
        to={desde ? `/tareas/${tarea.id}?desde=${desde}` : `/tareas/${tarea.id}`}
        className={cn(
          'min-w-0 flex-1 py-3 text-sm after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          // Tachada y apagada: la completada sigue en pantalla un rato para
          // poder revertirla, pero no compite con lo que falta hacer.
          completada && 'text-muted-foreground line-through',
        )}
      >
        <span className="line-clamp-2">{tarea.titulo}</span>
      </Link>

      {/* La fecha solo cuando dice algo: en el montón "Hoy" repetirla en cada
          fila es ruido, y sin fecha no hay nada que mostrar. */}
      {tarea.fecha !== null && tarea.fecha !== hoy && (
        <time
          dateTime={tarea.fecha}
          title={fechaLarga(tarea.fecha)}
          className={cn(
            'shrink-0 text-xs',
            vencida ? 'font-medium text-vencida' : 'text-muted-foreground',
          )}
        >
          {fechaRelativa(tarea.fecha, hoy)}
        </time>
      )}
    </li>
  )
}
