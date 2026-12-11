import { Link } from 'react-router'
import { fondoDeColor } from '@/dominio/colores.ts'
import { encabezadoDeDia, etiquetaDeMes, fechaCorta, fechaLarga, mesDe } from '@/dominio/fechas.ts'
import { cn } from '@/lib/utils.ts'
import {
  agrupar,
  formatearDolares,
  type Movimiento,
  modoDeAhorro,
  montoConSigno,
  NOMBRE_DE_MODO_DE_AHORRO,
  textoDeNeto,
} from './finanzas.ts'

/** La marca delante de la cuenta: qué es el movimiento, si no es lo obvio. */
const marca = ({ categoria, monto, reintegro }: Movimiento) => {
  if (categoria.tipo === 'ahorro') {
    const modo = modoDeAhorro({ monto, reintegro })
    return modo === 'aporte' ? null : NOMBRE_DE_MODO_DE_AHORRO[modo]
  }

  return reintegro ? 'Reintegro' : null
}

/**
 * Una fila de movimiento (RF-F4).
 *
 * **El monto va en `foreground`, con su signo, y no de rojo.** En un mes casi
 * todo es egreso: pintar la columna entera de rojo la vuelve ruido y deja de
 * señalar nada (`sistema-de-diseno.md` §4). Los tokens `ingreso` y `egreso` se
 * gastan donde el color sí distingue algo: los totales.
 *
 * La fila entera abre la edición. No hay pantalla de lectura: un movimiento son
 * cinco campos y no hay nada que "leer".
 *
 * `conFecha` es para cuando la fila va suelta (los últimos de la home, una
 * búsqueda): en el listado del mes, la fecha ya está en el encabezado del día y
 * repetirla en cada fila es ruido.
 *
 * Un movimiento de ahorro muestra los dólares debajo de los pesos, sin signo:
 * el signo es de los pesos (salen de lo disponible en un aporte, vuelven en un
 * retiro). Un ingreso en dólares no tiene pesos y muestra solo los dólares.
 */
const Item = ({ movimiento, conFecha }: { movimiento: Movimiento; conFecha: boolean }) => {
  const { id, monto, fecha, descripcion, cuenta, categoria, reintegro, dolares } = movimiento
  const etiqueta = marca(movimiento)

  return (
    <li>
      <Link
        to={`/movimientos/${id}`}
        className="flex min-h-14 items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            className={cn('size-2.5 shrink-0 rounded-full', fondoDeColor[categoria.color])}
            aria-hidden
          />

          <span className="min-w-0 space-y-0.5">
            <span className="block truncate">{descripcion || categoria.nombre}</span>
            <span className="block truncate text-muted-foreground text-xs">
              {/* Sin esta marca, un reintegro de Karting sería un "+" suelto en
                  una categoría de gasto, y parecería un error de carga. */}
              {etiqueta && `${etiqueta} · `}
              {descripcion && `${categoria.nombre} · `}
              {cuenta.nombre}
              {conFecha && (
                <>
                  {' · '}
                  <time dateTime={fecha} title={fechaLarga(fecha)}>
                    {fechaCorta(fecha)}
                  </time>
                </>
              )}
            </span>
          </span>
        </span>

        <span className="shrink-0 space-y-0.5 text-right tabular-nums">
          {(dolares === null || monto > 0) && (
            <span className="block font-medium">
              {montoConSigno(monto, categoria.tipo, reintegro)}
            </span>
          )}
          {dolares !== null && (
            <span
              className={cn('block', monto > 0 ? 'text-muted-foreground text-xs' : 'font-medium')}
            >
              {formatearDolares(dolares)}
            </span>
          )}
        </span>
      </Link>
    </li>
  )
}

/** Las filas, en una tarjeta con separadores. El orden lo trae la API. */
export const ListaMovimientos = ({
  movimientos,
  conFecha = false,
  className,
}: {
  movimientos: Movimiento[]
  conFecha?: boolean
  className?: string
}) => (
  <ul
    className={cn(
      'divide-y divide-border overflow-hidden rounded-xl border border-border bg-card',
      className,
    )}
  >
    {movimientos.map((movimiento) => (
      <Item key={movimiento.id} movimiento={movimiento} conFecha={conFecha} />
    ))}
  </ul>
)

/**
 * El listado cortado en grupos con su encabezado: **por día** en el listado del
 * mes, **por mes** en una búsqueda, que recorre todo el historial.
 *
 * Una lista plana de cien gastos no se lee: el encabezado del día es lo que
 * deja encontrar "lo de ayer" de un vistazo, y el neto al costado dice cuánto se
 * fue ese día sin sumar a mano. Va pegado arriba al scrollear, así nunca se
 * pierde de qué día es la fila que se está mirando.
 *
 * El neto del encabezado va en `muted-foreground`, sin color: es un subtotal,
 * no el total del mes.
 */
export const MovimientosAgrupados = ({
  movimientos,
  por,
}: {
  movimientos: Movimiento[]
  por: 'dia' | 'mes'
}) => {
  const grupos = agrupar(movimientos, (m) => (por === 'dia' ? m.fecha : mesDe(m.fecha)))

  return (
    <div className="space-y-4">
      {grupos.map(({ clave, movimientos: delGrupo, neto }) => (
        <section key={clave} aria-label={titulo(clave, por)} className="space-y-2">
          <div className="sticky top-[env(safe-area-inset-top)] z-10 -mx-4 flex items-baseline justify-between gap-3 bg-background/95 px-4 py-2 backdrop-blur md:-mx-1 md:px-1">
            <h2 className="font-medium text-sm first-letter:uppercase">{titulo(clave, por)}</h2>
            <span className="text-muted-foreground text-sm tabular-nums">{textoDeNeto(neto)}</span>
          </div>

          <ListaMovimientos movimientos={delGrupo} conFecha={por === 'mes'} />
        </section>
      ))}
    </div>
  )
}

const titulo = (clave: string, por: 'dia' | 'mes') =>
  por === 'dia' ? encabezadoDeDia(clave) : etiquetaDeMes(clave)
