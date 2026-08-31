import { Check } from 'lucide-react'
import { COLORES, type Color, fondoDeColor } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'

/**
 * Los ocho colores de categoría (`sistema-de-diseno.md` §3.3).
 *
 * A diferencia del de un tag, el color de una categoría **sí se elige**: hay ABM
 * y el nombre no alcanza para adivinar cuál va bien. Lo que se guarda es el
 * slug, no el color: el valor por tema lo pone el CSS.
 *
 * El elegido lleva un tilde adentro del punto, no solo un borde: el criterio D2
 * no deja distinguir un estado únicamente por color, y acá el color es
 * justamente lo que se está eligiendo.
 */
export const SelectorColor = ({
  valor,
  onElegir,
}: {
  valor: Color
  onElegir: (color: Color) => void
}) => (
  <fieldset className="space-y-2">
    <legend className="text-muted-foreground text-sm">Color</legend>

    <div className="flex flex-wrap gap-1">
      {COLORES.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onElegir(color)}
          aria-pressed={color === valor}
          aria-label={color}
          className="flex size-11 items-center justify-center rounded-md transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            className={cn(
              'flex size-5 items-center justify-center rounded-full',
              fondoDeColor[color],
            )}
          >
            {color === valor && <Check className="size-3.5 text-background" aria-hidden />}
          </span>
        </button>
      ))}
    </div>
  </fieldset>
)
