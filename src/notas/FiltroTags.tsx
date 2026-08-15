import { Check } from 'lucide-react'
import { cn } from '@/lib/utils.ts'
import { Chip } from './Chip.tsx'
import type { TagEnUso } from './notas.ts'

/**
 * RF-N4: el filtro por tag. Un solo tag por vez — cruzar dos es una consulta
 * que nunca se hizo a mano en la app que esto reemplaza.
 *
 * **El activo lleva un tilde además del fondo.** El criterio D2 del sistema de
 * diseño no deja distinguir un estado solo por color, y acá el color ya está
 * ocupado: es el del tag.
 */
export const FiltroTags = ({
  tags,
  activo,
  onFiltrar,
}: {
  tags: TagEnUso[]
  activo?: string
  onFiltrar: (tag?: string) => void
}) => {
  if (tags.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map(({ id, nombre, color, notas }) => {
        const seleccionado = nombre === activo

        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => onFiltrar(seleccionado ? undefined : nombre)}
              aria-pressed={seleccionado}
              className={cn(
                'rounded-md transition-colors hover:bg-accent',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                seleccionado && 'bg-accent',
              )}
            >
              <Chip nombre={nombre} color={color}>
                {seleccionado ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <span className="text-muted-foreground text-xs">{notas}</span>
                )}
              </Chip>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
