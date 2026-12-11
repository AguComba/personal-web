import { etiquetaDeMes, mesCorto } from '@/dominio/fechas.ts'
import { cn } from '@/lib/utils.ts'
import { formatearMonto } from './dinero.ts'
import { type MesDeTendencia, montoCompacto, type Tendencia } from './finanzas.ts'

/**
 * RF-F8: ingresos y egresos de los últimos meses, en barras.
 *
 * **Barras en CSS, como las del desglose** (stack.md §3): cada barra es un
 * `div` con la altura en porcentaje. Dos por mes, una al lado de la otra, en la
 * misma escala, así el largo compara entre meses y entre las dos.
 *
 * Acá sí se usan `ingreso` y `egreso`: son los totales de cada mes, que es
 * justo para lo que están (sistema-de-diseno.md §4). D2 lo cumple la leyenda y
 * el `aria-label` de cada mes, que dice los tres números en palabras.
 *
 * Cada mes es un botón: tocarlo lo elige en el resto de la pantalla.
 */
export const GraficoTendencia = ({
  tendencia,
  elegido,
  onElegir,
}: {
  tendencia: Tendencia
  elegido: string
  onElegir: (mes: string) => void
}) => {
  const maximo = Math.max(1, ...tendencia.flatMap((m) => [m.ingresos, m.egresos]))
  const alto = (valor: number) => `${(Math.max(valor, 0) / maximo) * 100}%`

  return (
    <figure className="space-y-3">
      <div className="flex gap-1">
        {tendencia.map((mes) => (
          <button
            key={mes.mes}
            type="button"
            aria-pressed={mes.mes === elegido}
            aria-label={descripcion(mes)}
            onClick={() => onElegir(mes.mes)}
            className={cn(
              'flex min-w-0 flex-1 flex-col items-stretch gap-1.5 rounded-md px-1 pt-2 pb-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              mes.mes === elegido && 'bg-accent',
            )}
          >
            <span className="flex h-28 items-end justify-center gap-1" aria-hidden>
              <span
                className="w-full max-w-4 rounded-t-sm bg-ingreso"
                style={{ height: alto(mes.ingresos) }}
              />
              <span
                className="w-full max-w-4 rounded-t-sm bg-egreso"
                style={{ height: alto(mes.egresos) }}
              />
            </span>

            <span
              className={cn(
                'text-xs',
                mes.mes === elegido ? 'font-medium text-foreground' : 'text-muted-foreground',
              )}
              aria-hidden
            >
              {mesCorto(mes.mes)}
            </span>
            {/* El balance en pocas letras: el exacto está en los totales. Un
                balance negativo va en `egreso`, como en los totales. */}
            <span
              className={cn('text-xs tabular-nums', mes.balance < 0 && 'text-egreso')}
              aria-hidden
            >
              {mes.balance < 0 ? '−' : ''}
              {montoCompacto(Math.abs(mes.balance))}
            </span>
          </button>
        ))}
      </div>

      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground text-xs">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-ingreso" aria-hidden />
          Ingresos
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-egreso" aria-hidden />
          Egresos
        </span>
        <span>Debajo, el balance de cada mes</span>
      </figcaption>
    </figure>
  )
}

const descripcion = ({ mes, ingresos, egresos, balance }: MesDeTendencia) =>
  `${etiquetaDeMes(mes)}: ingresos ${formatearMonto(ingresos)}, egresos ${formatearMonto(egresos)}, balance ${formatearMonto(Math.abs(balance), { signo: balance < 0 ? -1 : 1 })}`
