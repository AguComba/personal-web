import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils.ts'

/**
 * El botón de shadcn/ui, copiado al repo y ajustado al sistema de diseño:
 *
 * - Los dos tamaños son de 44px de alto. No hay variante chica: el mínimo de
 *   área táctil aplica a todo lo que se toca, y esta app se usa en el celular.
 * - El anillo de foco es el de `sistema-de-diseno.md` §4 y va en la base, no
 *   en cada variante: el foco es siempre visible.
 * - Las variantes se agregan cuando aparece la pantalla que las pide, no antes.
 *   `destructive` entró con el borrado de notas (RF-N1); `secondary` y `link`
 *   siguen sin usarse.
 */
const variantesDeBoton = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input hover:bg-accent hover:text-accent-foreground',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'min-h-11 px-4 py-2',
        icon: 'size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type PropsBoton = ComponentProps<'button'> &
  VariantProps<typeof variantesDeBoton> & {
    /** Renderiza el hijo en vez de un `<button>`, para envolver un link. */
    asChild?: boolean
  }

export const Button = ({ className, variant, size, asChild = false, ...props }: PropsBoton) => {
  const Componente = asChild ? Slot : 'button'

  return <Componente className={cn(variantesDeBoton({ variant, size, className }))} {...props} />
}

export { variantesDeBoton }
