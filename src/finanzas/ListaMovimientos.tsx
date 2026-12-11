import { Link } from 'react-router'
import { fondoDeColor } from '@/dominio/colores.ts'
import { fechaCorta, fechaLarga } from '@/dominio/fechas.ts'
import { cn } from '@/lib/utils.ts'
import { type Movimiento, montoConSigno } from './finanzas.ts'

/**
 * RF-F4: los movimientos del mes. El orden lo trae la API, acá no se reordena.
 *
 * **El monto va en `foreground`, con su signo, y no de rojo.** En un mes casi
 * todo es egreso: pintar la columna entera de rojo la vuelve ruido y deja de
 * señalar nada (`sistema-de-diseno.md` §4). Los tokens `ingreso` y `egreso` se
 * gastan donde el color sí distingue algo: los totales del resumen.
 *
 * La fila entera abre la edición. No hay pantalla de lectura: un movimiento son
 * cinco campos y no hay nada que "leer" — es la decisión inversa a la de notas,
 * por el motivo opuesto.
 */
const Item = ({ movimiento }: { movimiento: Movimiento }) => {
  const { id, monto, fecha, descripcion, cuenta, categoria, reintegro } = movimiento

  return (
    <li className="rounded-lg border border-border bg-card transition-colors hover:bg-accent">
      <Link
        to={`/finanzas/movimientos/${id}`}
        className="flex min-h-11 items-center justify-between gap-3 rounded-lg p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={cn('size-2.5 shrink-0 rounded-full', fondoDeColor[categoria.color])}
            aria-hidden
          />

          <span className="min-w-0 space-y-0.5">
            <span className="block truncate">{descripcion || categoria.nombre}</span>
            <span className="block truncate text-muted-foreground text-xs">
              {/* Sin esta marca, un reintegro de Karting sería un "+" suelto en
                  una categoría de gasto, y parecería un error de carga. */}
              {reintegro && 'Reintegro · '}
              {descripcion && `${categoria.nombre} · `}
              {cuenta.nombre}
              {' · '}
              <time dateTime={fecha} title={fechaLarga(fecha)}>
                {fechaCorta(fecha)}
              </time>
            </span>
          </span>
        </span>

        <span className="shrink-0 tabular-nums">
          {montoConSigno(monto, categoria.tipo, reintegro)}
        </span>
      </Link>
    </li>
  )
}

export const ListaMovimientos = ({ movimientos }: { movimientos: Movimiento[] }) => (
  <ul className="space-y-2">
    {movimientos.map((movimiento) => (
      <Item key={movimiento.id} movimiento={movimiento} />
    ))}
  </ul>
)
