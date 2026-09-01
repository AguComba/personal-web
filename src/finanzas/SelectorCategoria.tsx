import { Ellipsis } from 'lucide-react'
import { fondoDeColor } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'
import type { Categoria } from './finanzas.ts'

/**
 * La grilla de categorías de la carga rápida (RF-F2).
 *
 * Es una grilla de botones y no un desplegable porque **el tap sobre la
 * categoría es el que guarda**: con un `<select>` habría que abrirlo, elegir y
 * después confirmar, tres taps para la acción que se repite veinte veces por
 * semana. P4 pide ≤ 2 y esto los cumple literalmente.
 *
 * El color va en el punto y el nombre en `foreground`
 * (`sistema-de-diseno.md` §4): con ocho colores y dos temas, pintar el texto
 * obligaría a tres valores por color y aun así el ámbar no llegaría a 4.5:1.
 */
export const SelectorCategoria = ({
  categorias,
  onElegir,
  deshabilitado,
  seleccionada,
  onOtra,
  otraAbierta,
}: {
  categorias: Categoria[]
  onElegir: (categoria: Categoria) => void
  deshabilitado?: boolean
  /** Solo cuando la elección no es el submit: si no, no hay nada que marcar. */
  seleccionada?: number
  /** Con esto la grilla suma la celda "Otra". Sin esto no aparece. */
  onOtra?: () => void
  otraAbierta?: boolean
}) => (
  <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
    {categorias.map((categoria) => (
      <li key={categoria.id}>
        <button
          type="button"
          onClick={() => onElegir(categoria)}
          disabled={deshabilitado}
          aria-pressed={seleccionada === undefined ? undefined : seleccionada === categoria.id}
          className={cn(
            'flex min-h-11 w-full items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-left text-sm transition-colors',
            'hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            'disabled:pointer-events-none disabled:opacity-50',
            seleccionada === categoria.id && 'bg-accent ring-2 ring-ring',
          )}
        >
          <span
            className={cn('size-2.5 shrink-0 rounded-full', fondoDeColor[categoria.color])}
            aria-hidden
          />
          <span className="truncate">{categoria.nombre}</span>
        </button>
      </li>
    ))}

    {/* La novena celda no es una categoría y no puede parecerlo: borde punteado
        y puntos suspensivos en vez del punto de color. Las ocho de arriba son
        las que se usan; esta es la salida para el gasto raro, que si estuviera
        pintada igual competiría por la mirada en cada carga. */}
    {onOtra && (
      <li>
        <button
          type="button"
          onClick={onOtra}
          disabled={deshabilitado}
          aria-expanded={otraAbierta}
          className={cn(
            'flex min-h-11 w-full items-center gap-2 rounded-md border border-border border-dashed px-3 py-2 text-left text-muted-foreground text-sm transition-colors',
            'hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            'disabled:pointer-events-none disabled:opacity-50',
            otraAbierta && 'bg-accent text-foreground',
          )}
        >
          <Ellipsis className="size-4 shrink-0" aria-hidden />
          <span className="truncate">Otra</span>
        </button>
      </li>
    )}
  </ul>
)
