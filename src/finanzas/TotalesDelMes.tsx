import { cn } from '@/lib/utils.ts'
import { formatearMonto } from './dinero.ts'
import type { Resumen } from './finanzas.ts'

/**
 * RF-F5 y RF-F11: los números del mes.
 *
 * El balance se parte en **ahorrado** y **disponible**: lo que sobra casi todo
 * va a ahorro, y un balance solo diría que hay a mano plata que ya no está. El
 * ahorro va en `foreground`: no es un ingreso ni un egreso, y un noveno color
 * para él no está en el sistema de diseño.
 *
 * **`ingreso` y `egreso` se usan solo en los totales**: acá, en las barras de la
 * tendencia y en un balance negativo (`sistema-de-diseno.md` §4). En el listado los montos
 * van en `foreground`: ahí casi todo es egreso y pintarlo entero de rojo lo
 * vuelve ruido; acá el color distingue una cosa de la otra y por eso se gasta.
 *
 * Todos llevan etiqueta además del color: el criterio D2 no deja que un
 * estado se lea únicamente del color.
 */
export const TotalesDelMes = ({ resumen }: { resumen: Resumen }) => (
  <dl className="grid grid-cols-2 gap-3">
    <Total etiqueta="Ingresos" monto={resumen.ingresos} className="text-ingreso" />
    <Total etiqueta="Egresos" monto={resumen.egresos} signo={-1} className="text-egreso" />
    <Total
      etiqueta="Ahorrado"
      monto={Math.abs(resumen.ahorro)}
      signo={resumen.ahorro < 0 ? -1 : 1}
    />
    <Total
      etiqueta="Disponible"
      monto={Math.abs(resumen.disponible)}
      signo={resumen.disponible < 0 ? -1 : 1}
      className={cn(resumen.disponible < 0 && 'text-egreso')}
    />
  </dl>
)

const Total = ({
  etiqueta,
  monto,
  signo = 1,
  className,
}: {
  etiqueta: string
  monto: number
  signo?: 1 | -1
  className?: string
}) => (
  <div className="space-y-1 rounded-lg border border-border bg-card p-3">
    <dt className="text-muted-foreground text-xs">{etiqueta}</dt>
    <dd className={cn('font-medium tabular-nums', className)}>
      {formatearMonto(monto, { signo })}
    </dd>
  </div>
)
