import { cn } from '@/lib/utils.ts'
import { formatearMonto } from './dinero.ts'
import type { Resumen } from './finanzas.ts'

/**
 * RF-F5: los tres números del mes.
 *
 * **`ingreso` y `egreso` se usan solo en los totales**: acá, en las barras de la
 * tendencia y en un balance negativo (`sistema-de-diseno.md` §4). En el listado los montos
 * van en `foreground`: ahí casi todo es egreso y pintarlo entero de rojo lo
 * vuelve ruido; acá el color distingue una cosa de la otra y por eso se gasta.
 *
 * Los tres llevan etiqueta además del color: el criterio D2 no deja que un
 * estado se lea únicamente del color.
 */
export const TotalesDelMes = ({ resumen }: { resumen: Resumen }) => (
  <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
    <Total etiqueta="Ingresos" monto={resumen.ingresos} className="text-ingreso" />
    <Total etiqueta="Egresos" monto={resumen.egresos} signo={-1} className="text-egreso" />
    <Total
      etiqueta="Balance"
      monto={Math.abs(resumen.balance)}
      signo={resumen.balance < 0 ? -1 : 1}
      className={cn('col-span-2 sm:col-span-1', resumen.balance < 0 && 'text-egreso')}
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
