import type { Color } from '@/dominio/colores.ts'
import { fondoDeColor } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'

/**
 * La barra del desglose por categoría (RF-F5, RF-F7).
 *
 * **No hay librería de gráficos y no hace falta**: esto es un `div` con el
 * `width` en porcentaje. Recharts pesa ~100 KB gzip para dos pantallas de barras
 * horizontales, que es exactamente lo que descarta el criterio C3 de
 * `stack.md` §6.
 *
 * El color es el de la categoría, y nunca pinta texto: acá es la barra
 * (`sistema-de-diseno.md` §4).
 */
export const Barra = ({ porcentaje, color }: { porcentaje: number; color: Color }) => (
  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
    <div
      className={cn('h-full rounded-full', fondoDeColor[color])}
      // Un ancho variable no puede salir de una clase de Tailwind: no existe la
      // clase hasta que existe el dato. Es un porcentaje, no un color, así que
      // no rompe la regla de que todo color sale de un token.
      style={{ width: `${Math.min(porcentaje, 100)}%` }}
    />
  </div>
)
