import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils.ts'

/**
 * El textarea de shadcn/ui, copiado al repo. Es el mismo campo que `input.tsx`
 * —mismo `text-base`, mismo borde `input`, mismo anillo de foco— con dos
 * diferencias que hacen a escribir una nota y no una línea:
 *
 * - Alto mínimo en vez de fijo: el editor de RF-N2 se estira con el contenedor.
 * - `resize-none`: el alto lo decide el layout, que en `md:` pone el textarea y
 *   el preview lado a lado y tienen que medir igual. Un tirador que descuadre
 *   las dos columnas no aporta nada.
 */
export const Textarea = ({ className, ...props }: ComponentProps<'textarea'>) => (
  <textarea
    className={cn(
      'flex min-h-64 w-full resize-none rounded-md border border-input bg-card px-3 py-2 text-base transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 aria-invalid:border-destructive',
      className,
    )}
    {...props}
  />
)
