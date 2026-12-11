import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { fondoDeColor } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'
import { formatearMonto } from './dinero.ts'
import type { Comparativa as Datos } from './finanzas.ts'

/**
 * RF-F7: el mes contra el anterior, por categoría.
 *
 * **La diferencia no se pinta de color y va con una flecha.** En una comparativa
 * de egresos, "gasté más" es malo y "gasté menos" es bueno, que es al revés de
 * lo que dicen `ingreso` y `egreso` — verde es ingreso, no "bien". Antes que
 * inventar un noveno color con dos significados, la señal es la flecha, que
 * además cumple D2 sin gastar nada.
 *
 * Ordenadas por diferencia absoluta: lo que más se movió arriba, que es lo que
 * se viene a buscar. El título con el mes anterior lo pone la `Seccion` que la
 * envuelve.
 */
export const Comparativa = ({ comparativa }: { comparativa: Datos }) => {
  if (comparativa.categorias.length === 0) return null

  return (
    <ul className="-my-2 divide-y divide-border">
      {comparativa.categorias.map(
        ({ id, nombre, color, actual, anterior, diferencia, variacion }) => (
          <li key={id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className={cn('size-2.5 shrink-0 rounded-full', fondoDeColor[color])}
                aria-hidden
              />
              <span className="min-w-0 space-y-0.5">
                <span className="block truncate">{nombre}</span>
                <span className="block text-muted-foreground text-xs tabular-nums">
                  {formatearMonto(anterior)} → {formatearMonto(actual)}
                </span>
              </span>
            </span>

            <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
              <Flecha diferencia={diferencia} />
              <span>
                {formatearMonto(Math.abs(diferencia), { signo: diferencia < 0 ? -1 : 1 })}
              </span>
              {/* `null` cuando el mes anterior fue 0: no existe el porcentaje
                    de aumento sobre nada, y "+100%" sería mentir. */}
              {variacion !== null && variacion !== 0 && (
                <span className="text-muted-foreground text-xs">
                  {variacion > 0 ? '+' : ''}
                  {variacion}%
                </span>
              )}
            </span>
          </li>
        ),
      )}
    </ul>
  )
}

const Flecha = ({ diferencia }: { diferencia: number }) => {
  if (diferencia === 0) return <Minus className="size-4 text-muted-foreground" aria-label="igual" />

  return diferencia > 0 ? (
    <TrendingUp className="size-4 text-muted-foreground" aria-label="más que el mes anterior" />
  ) : (
    <TrendingDown className="size-4 text-muted-foreground" aria-label="menos que el mes anterior" />
  )
}
