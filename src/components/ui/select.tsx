import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils.ts'

/**
 * Un `<select>` nativo con las clases del `Input`. No es un componente de
 * shadcn: es el elemento del navegador.
 *
 * Contra las cuatro preguntas de `stack.md` §7, un desplegable propio accesible
 * son doscientas líneas de teclado, foco y ARIA, y `@radix-ui/react-select`
 * suma portal y popper. El nativo, además, **en el celular abre la rueda del
 * sistema**, que con el pulgar es mejor que cualquier cosa que escribiéramos.
 *
 * No es el mismo caso que `CampoTags`, que descartó `<datalist>`: ahí el
 * desplegable tenía que mostrar puntos de color y filtrar mientras se escribe.
 * Acá la lista es cerrada y corta, y el punto de color va al lado del campo.
 *
 * La flecha es un ícono propio con `appearance-none` porque la del navegador no
 * se puede pintar con un token, y `pointer-events-none` la deja fuera del paso:
 * el click tiene que llegar al `<select>`.
 */
export const Select = ({ className, children, ...props }: ComponentProps<'select'>) => (
  <div className="relative">
    <select
      className={cn(
        'flex min-h-11 w-full appearance-none rounded-md border border-input bg-card py-2 pr-10 pl-3 text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 aria-invalid:border-destructive',
        className,
      )}
      {...props}
    >
      {children}
    </select>

    <ChevronDown
      className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      aria-hidden
    />
  </div>
)
