import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils.ts'

/**
 * El input de shadcn/ui, copiado al repo y ajustado al sistema de diseño:
 *
 * - **`text-base` y nunca `text-sm`**: abajo de 16px iOS hace zoom al enfocar.
 * - 44px de alto, igual que el botón: el mínimo de área táctil vale para todo
 *   lo que se toca.
 * - El borde sale de `input` y no de `border` — son tokens distintos y este es
 *   el del borde de campo — y el anillo de foco va en la base, siempre visible.
 * - `aria-invalid` es lo que pinta el borde de error: el estado lo pone el
 *   formulario en el atributo, no una clase aparte.
 */
export const Input = ({ className, ...props }: ComponentProps<'input'>) => (
  <input
    className={cn(
      'flex min-h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-base transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 aria-invalid:border-destructive',
      className,
    )}
    {...props}
  />
)
