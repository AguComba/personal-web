import { Link } from 'react-router'
import { LinkDeSeccion, Seccion } from '@/components/Encabezado.tsx'
import { fondoDeColor } from '@/dominio/colores.ts'
import { mesActual, nombreDeMes } from '@/dominio/fechas.ts'
import { Barra } from '@/finanzas/Barra.tsx'
import { CargaRapida } from '@/finanzas/CargaRapida.tsx'
import { useMovimientos, useRapido, useResumen, useRitmo } from '@/finanzas/consultas.ts'
import { formatearMonto } from '@/finanzas/dinero.ts'
import { Cargando, ErrorDeCarga } from '@/finanzas/estados.tsx'
import type { Resumen } from '@/finanzas/finanzas.ts'
import { GraficoRitmo } from '@/finanzas/GraficoRitmo.tsx'
import { ListaMovimientos } from '@/finanzas/ListaMovimientos.tsx'
import { SinDatos } from '@/finanzas/SinDatos.tsx'
import { cn } from '@/lib/utils.ts'

/** Cuántas categorías y cuántos movimientos muestra el tablero. */
const TOPE_CATEGORIAS = 5
const TOPE_MOVIMIENTOS = 5

/**
 * La entrada a la app: **la carga rápida arriba y cómo vengo en el mes abajo**.
 *
 * Hasta la etapa 5 eran dos pantallas: `/finanzas` era la carga rápida sola y
 * para saber cómo venía el mes había que ir a Resumen, que son números de un mes
 * cerrado. La carga sigue primera y sin cambios —es lo que se hace veinte veces
 * por semana y no puede costar un tap más (RF-F2, P4)—, pero al cargar un gasto
 * ahora se ve en el acto dónde deja el mes.
 *
 * En desktop son dos columnas: a la izquierda lo que se hace (cargar, revisar lo
 * último), a la derecha lo que se mira.
 *
 * No tiene endpoint propio: se arma con `rapido`, `resumen`, `ritmo` y
 * `movimientos`, con las mismas claves que el resto de las pantallas, así que
 * cargar un gasto acá actualiza todo solo (`useInvalidarFinanzas`).
 */
export const Inicio = () => {
  const mes = mesActual()
  const rapido = useRapido()

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="sr-only">Inicio</h1>

      {rapido.isPending && <Cargando />}

      {rapido.error && (
        <ErrorDeCarga mensaje={rapido.error.message} onReintentar={() => rapido.refetch()} />
      )}

      {rapido.data &&
        (rapido.data.cuentas.length === 0 ? (
          <div className="mx-auto max-w-2xl">
            <SinDatos />
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <Seccion titulo="Cargar un gasto">
                <CargaRapida rapido={rapido.data} />

                {rapido.data.categorias.length === 0 && (
                  <p className="text-muted-foreground text-sm">
                    No hay categorías de egreso todavía.{' '}
                    <Link to="/ajustes" className="underline underline-offset-4">
                      Creá una
                    </Link>
                    .
                  </p>
                )}
              </Seccion>

              <Ultimos mes={mes} />
            </div>

            <div className="space-y-6">
              <ComoVengo mes={mes} />
              <EnQueSeVa mes={mes} />
            </div>
          </div>
        ))}
    </div>
  )
}

/**
 * Los números del mes y el ritmo. **Lo gastado va grande y en `foreground`**:
 * es la pregunta de todos los días, y pintarlo de `egreso` lo haría alarma
 * permanente. El color queda para lo disponible cuando es negativo, como en los
 * totales del resumen (sistema-de-diseno.md §4).
 *
 * Se muestra **lo disponible y no el balance** (RF-F11): lo que sobra del mes
 * casi todo va a ahorro, y un balance que no lo descuenta dice que hay plata a
 * mano que ya no está.
 */
const ComoVengo = ({ mes }: { mes: string }) => {
  const resumen = useResumen(mes)
  const ritmo = useRitmo(mes)

  return (
    <Seccion
      titulo={`Cómo vengo en ${nombreDeMes(mes)}`}
      accion={<LinkDeSeccion to="/resumen">Ver resumen</LinkDeSeccion>}
    >
      {resumen.data && <Numeros resumen={resumen.data} />}
      {ritmo.data && <GraficoRitmo ritmo={ritmo.data} />}
      {(resumen.isPending || ritmo.isPending) && <Cargando />}
    </Seccion>
  )
}

const Numeros = ({ resumen }: { resumen: Resumen }) => (
  <dl className="grid grid-cols-3 gap-4">
    <div className="col-span-3 space-y-0.5">
      <dt className="text-muted-foreground text-xs">Gastado</dt>
      <dd className="font-semibold text-2xl tabular-nums tracking-tight">
        {formatearMonto(Math.max(resumen.egresos, 0))}
      </dd>
    </div>
    <div className="space-y-0.5">
      <dt className="text-muted-foreground text-xs">Ingresos</dt>
      <dd className="font-medium tabular-nums">{formatearMonto(resumen.ingresos)}</dd>
    </div>
    <div className="space-y-0.5">
      <dt className="text-muted-foreground text-xs">Ahorrado</dt>
      <dd className="font-medium tabular-nums">
        {formatearMonto(Math.abs(resumen.ahorro), { signo: resumen.ahorro < 0 ? -1 : 1 })}
      </dd>
    </div>
    <div className="space-y-0.5">
      <dt className="text-muted-foreground text-xs">Disponible</dt>
      <dd className={cn('font-medium tabular-nums', resumen.disponible < 0 && 'text-egreso')}>
        {formatearMonto(Math.abs(resumen.disponible), {
          signo: resumen.disponible < 0 ? -1 : 1,
        })}
      </dd>
    </div>
  </dl>
)

/**
 * Las categorías donde más se gastó en el mes, con la misma barra del desglose.
 * Cinco y no todas: es un vistazo, el desglose entero está en Resumen. Las que
 * quedaron "a favor" por un reintegro no entran: no son donde se va la plata.
 */
const EnQueSeVa = ({ mes }: { mes: string }) => {
  const resumen = useResumen(mes)

  const categorias = (resumen.data?.categorias ?? [])
    .filter((c) => c.tipo === 'egreso' && c.total > 0)
    .slice(0, TOPE_CATEGORIAS)

  if (categorias.length === 0) return null

  return (
    <Seccion
      titulo="En qué se va"
      accion={<LinkDeSeccion to={`/resumen?mes=${mes}`}>Ver todo</LinkDeSeccion>}
    >
      <ul className="space-y-3">
        {categorias.map(({ id, nombre, color, total, porcentaje }) => (
          <li key={id} className="space-y-1.5">
            <Link
              to={`/movimientos?mes=${mes}&categoria=${id}`}
              className="flex items-baseline justify-between gap-3 rounded-sm text-sm hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className={cn('size-2.5 shrink-0 rounded-full', fondoDeColor[color])}
                  aria-hidden
                />
                <span className="truncate">{nombre}</span>
              </span>
              <span className="shrink-0 space-x-2 tabular-nums">
                <span className="text-muted-foreground text-xs">{porcentaje}%</span>
                <span>{formatearMonto(total)}</span>
              </span>
            </Link>
            <Barra porcentaje={porcentaje} color={color} />
          </li>
        ))}
      </ul>
    </Seccion>
  )
}

/**
 * Lo último que se cargó: es lo que se revisa después de cargar, y lo que se
 * corrige. La lista va a sangre dentro de la tarjeta, sin el relleno de las
 * otras secciones: las filas ya traen el suyo y el hover llega al borde.
 */
const Ultimos = ({ mes }: { mes: string }) => {
  const movimientos = useMovimientos({ mes })
  const ultimos = (movimientos.data ?? []).slice(0, TOPE_MOVIMIENTOS)

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex min-h-6 items-center justify-between gap-3 p-4">
        <h2 className="font-medium text-muted-foreground text-sm">Últimos movimientos</h2>
        <LinkDeSeccion to="/movimientos">Ver todos</LinkDeSeccion>
      </div>

      {movimientos.isPending && (
        <p className="px-4 pb-4 text-muted-foreground text-sm">Cargando…</p>
      )}

      {movimientos.data && ultimos.length === 0 && (
        <p className="px-4 pb-4 text-muted-foreground text-sm">
          Todavía no hay movimientos este mes.
        </p>
      )}

      {ultimos.length > 0 && (
        <ListaMovimientos
          movimientos={ultimos}
          conFecha
          className="rounded-none border-0 border-border border-t"
        />
      )}
    </section>
  )
}
