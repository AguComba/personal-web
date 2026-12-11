import { Link } from 'react-router'
import { LinkDeSeccion, Seccion } from '@/components/Encabezado.tsx'
import { fondoDeColor } from '@/dominio/colores.ts'
import { etiquetaDeMes, mesCorto } from '@/dominio/fechas.ts'
import { cn } from '@/lib/utils.ts'
import { useAhorros } from './consultas.ts'
import { formatearMonto } from './dinero.ts'
import { Cargando, ErrorDeCarga } from './estados.tsx'
import { type Ahorros as Datos, formatearDolares } from './finanzas.ts'

/**
 * RF-F11: cuántos dólares hay ahorrados, en qué fondo y cómo fueron creciendo.
 *
 * **Termina siempre en el mes en curso**, como la tendencia: es "cuánto tengo",
 * no algo del mes elegido.
 *
 * Todo en dólares y sin cotización: se anota cuántos hay, no cuánto valen hoy
 * en pesos (múltiples monedas sigue fuera de alcance, §6).
 */
export const Ahorros = ({ hasta }: { hasta: string }) => {
  const ahorros = useAhorros(hasta)
  const primero = ahorros.data?.fondos[0]

  return (
    <Seccion
      titulo="Ahorros"
      accion={
        primero && (
          <LinkDeSeccion to={`/movimientos/nuevo?categoria=${primero.id}`}>
            Cargar aporte
          </LinkDeSeccion>
        )
      }
    >
      {ahorros.isPending && <Cargando />}

      {ahorros.error && (
        <ErrorDeCarga mensaje={ahorros.error.message} onReintentar={() => ahorros.refetch()} />
      )}

      {ahorros.data &&
        (ahorros.data.fondos.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Todavía no hay fondos de ahorro.{' '}
            <Link to="/ajustes" className="underline underline-offset-4">
              Creá una categoría de tipo Ahorro
            </Link>{' '}
            y cargale los dólares que ya tenés como ingreso en dólares.
          </p>
        ) : (
          <Contenido ahorros={ahorros.data} />
        ))}
    </Seccion>
  )
}

const Contenido = ({ ahorros }: { ahorros: Datos }) => (
  <div className="space-y-4">
    <div className="space-y-0.5">
      <p className="text-muted-foreground text-xs">Ahorrado en total</p>
      <p className="font-semibold text-2xl tabular-nums tracking-tight">
        {formatearDolares(ahorros.dolares)}
      </p>
    </div>

    <Evolucion meses={ahorros.meses} />

    {/* Con un solo fondo, su total es el de arriba: la lista suma solo el dólar
        promedio, que igual vale la pena ver. */}
    <ul className="-my-2 divide-y divide-border">
      {ahorros.fondos.map(({ id, nombre, color, dolares, dolarPromedio }) => (
        <li key={id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
          <span className="flex min-w-0 items-center gap-2">
            <span
              className={cn('size-2.5 shrink-0 rounded-full', fondoDeColor[color])}
              aria-hidden
            />
            <span className="min-w-0 space-y-0.5">
              <span className="block truncate">{nombre}</span>
              {/* Solo de los aportes con pesos: un ingreso en dólares no dice a
                  cuánto se compró. Con el fondo vacío la API no lo manda. */}
              <span className="block text-muted-foreground text-xs tabular-nums">
                {dolares <= 0
                  ? 'Sin saldo'
                  : dolarPromedio === null
                    ? 'Sin compras anotadas'
                    : `Dólar promedio ${formatearMonto(dolarPromedio)}`}
              </span>
            </span>
          </span>

          <span className="shrink-0 tabular-nums">{formatearDolares(dolares)}</span>
        </li>
      ))}
    </ul>
  </div>
)

/**
 * Lo acumulado al cierre de cada mes, en barras de CSS como las de la tendencia
 * (stack.md §3). En `primary`: el ahorro no es ingreso ni egreso, y una paleta
 * de gráficos no existe (sistema-de-diseno.md §7).
 */
const Evolucion = ({ meses }: { meses: Datos['meses'] }) => {
  const maximo = Math.max(1, ...meses.map((m) => m.acumulado))

  return (
    <figure className="space-y-2">
      <div className="flex gap-1">
        {meses.map(({ mes, aportado, acumulado }) => (
          <div
            key={mes}
            role="img"
            aria-label={`${etiquetaDeMes(mes)}: ${formatearDolares(acumulado)} ahorrados, ${formatearDolares(aportado)} en el mes`}
            title={`${etiquetaDeMes(mes)}: ${formatearDolares(acumulado)}`}
            className="flex min-w-0 flex-1 flex-col items-stretch gap-1"
          >
            <span className="flex h-20 items-end justify-center" aria-hidden>
              <span
                className="w-full max-w-4 rounded-t-sm bg-primary"
                style={{ height: `${(Math.max(acumulado, 0) / maximo) * 100}%` }}
              />
            </span>
            <span className="truncate text-center text-muted-foreground text-xs" aria-hidden>
              {mesCorto(mes)}
            </span>
          </div>
        ))}
      </div>

      <figcaption className="text-muted-foreground text-xs">
        Lo ahorrado al cierre de cada mes
      </figcaption>
    </figure>
  )
}
