import { fechaCorta, fechaLarga, fechaRelativa } from '@/dominio/fechas.ts'
import { montoConSigno } from '@/finanzas/finanzas.ts'
import { cn } from '@/lib/utils.ts'
import { tituloVisible } from '@/notas/notas.ts'
import { ICONO_DE_TIPO, NOMBRE_DE_TIPO, type Vinculado } from './vinculos.ts'

/**
 * El contenido de una fila de vínculo: ícono del módulo, un texto y el metadato
 * que corresponda. Lo usan las dos listas —los vínculos de una entidad y los
 * candidatos del selector—, que son la misma fila con distinto envoltorio.
 *
 * **El ícono es lo que dice de qué módulo es** (sistema-de-diseno.md §4). No hay
 * un color por tipo: los colores están tomados por lo semántico —ingreso,
 * egreso, vencida— y un cuarto significado para el mismo verde los rompería.
 *
 * Cada tipo muestra lo que hace falta para reconocerlo sin abrirlo, y no más:
 * de una tarea, cuándo vence; de un movimiento, cuánto fue. El monto va en
 * `foreground` y no en rojo, como en el listado de finanzas.
 */
export const FilaVinculado = ({ entidad }: { entidad: Vinculado }) => {
  const Icono = ICONO_DE_TIPO[entidad.tipo]

  return (
    <>
      <Icono className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      {/* Para un lector de pantalla el ícono no dice nada, y "Nota" adelante del
          título es exactamente lo que ve quien mira. */}
      <span className="sr-only">{NOMBRE_DE_TIPO[entidad.tipo]}: </span>

      {entidad.tipo === 'nota' && (
        <>
          <span className="min-w-0 flex-1 truncate">{tituloVisible(entidad.titulo)}</span>
          {entidad.archivada && (
            <span className="shrink-0 text-muted-foreground text-xs">Archivada</span>
          )}
        </>
      )}

      {entidad.tipo === 'tarea' && (
        <>
          <span
            className={cn(
              'min-w-0 flex-1 truncate',
              entidad.completadaEn !== null && 'text-muted-foreground line-through',
            )}
          >
            {entidad.titulo}
          </span>
          {entidad.fecha !== null && (
            <time
              dateTime={entidad.fecha}
              title={fechaLarga(entidad.fecha)}
              className="shrink-0 text-muted-foreground text-xs"
            >
              {fechaRelativa(entidad.fecha)}
            </time>
          )}
        </>
      )}

      {entidad.tipo === 'movimiento' && (
        <>
          {/* Un gasto se reconoce por lo que dice y, si no dijo nada, por su
              categoría — que es lo que uno eligió al cargarlo. */}
          <span className="min-w-0 flex-1 truncate">
            {entidad.descripcion || entidad.categoria.nombre}
          </span>
          <span className="shrink-0 text-muted-foreground text-xs">
            {fechaCorta(entidad.fecha)}
          </span>
          <span className="shrink-0 text-sm tabular-nums">
            {montoConSigno(entidad.monto, entidad.categoria.tipo, entidad.reintegro)}
          </span>
        </>
      )}
    </>
  )
}
