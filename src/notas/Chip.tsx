import type { ReactNode } from 'react'
import type { Color } from '@/dominio/colores.ts'
import { fondoDeColor } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'

/**
 * Un tag: punto de color más el nombre.
 *
 * **El color nunca pinta el texto** (`sistema-de-diseno.md` §4). Es lo que
 * permite tener 8 tokens en vez de 24 y que la legibilidad esté garantizada en
 * los dos temas sin verificar cada combinación: el texto va siempre en la capa
 * base, y el color es el punto.
 */
export const Chip = ({
  nombre,
  color,
  className,
  children,
}: {
  nombre: string
  color: Color
  className?: string
  /** Lo que va después del nombre: el ícono de quitar, un contador. */
  children?: ReactNode
}) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-sm',
      className,
    )}
  >
    <span className={cn('size-2 shrink-0 rounded-full', fondoDeColor[color])} aria-hidden />
    {nombre}
    {children}
  </span>
)
