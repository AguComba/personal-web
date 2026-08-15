import { Archive, Pencil } from 'lucide-react'
import { Link } from 'react-router'
import { Chip } from './Chip.tsx'
import { fechaCorta, limpiarMarkdown, type NotaEnLista, tituloVisible } from './notas.ts'

/**
 * RF-N4: el listado, ordenado por fecha de modificación — el orden lo trae la
 * API, acá no se reordena nada.
 *
 * **La tarjeta entera abre la nota y el lápiz va directo a editarla**, sin pasar
 * por la lectura. Son dos destinos en la misma tarjeta, y un `<a>` no puede
 * contener a otro: por eso el link grande no envuelve el contenido sino que lo
 * cubre con un `::after`, y el lápiz queda por encima. Es lo que permite tener
 * un área táctil del tamaño de la tarjeta sin renunciar al atajo.
 */
const Item = ({ nota }: { nota: NotaEnLista }) => {
  const extracto = limpiarMarkdown(nota.extracto)
  const titulo = tituloVisible(nota.titulo)

  return (
    <li className="relative rounded-lg border border-border bg-card transition-colors hover:bg-accent">
      <div className="space-y-2 p-4">
        {/* El padding derecho es el hueco del lápiz: sin él, un título largo le
            pasa por debajo. */}
        <h2 className="pr-11 font-medium">
          <Link
            to={`/notas/${nota.id}`}
            className="rounded-md after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {titulo}
          </Link>
        </h2>

        {extracto && <p className="line-clamp-2 text-muted-foreground text-sm">{extracto}</p>}

        {/* Los tags arrancan pegados al margen, alineados con el título y el
            extracto, y la fecha se va al otro extremo. El `muted` va en cada
            metadato y no en esta fila: el texto de un chip va en `foreground`
            (sistema-de-diseno.md §4) y heredarlo lo apagaría. */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Buscando aparecen también las archivadas (RF-N6), así que hay que
                poder distinguirlas de un vistazo. Ícono y texto, no un color. */}
            {nota.archivada && (
              <span className="inline-flex items-center gap-1 text-muted-foreground text-xs">
                <Archive className="size-3.5" aria-hidden />
                Archivada
              </span>
            )}

            {nota.tags.map(({ id, nombre, color }) => (
              <Chip key={id} nombre={nombre} color={color} />
            ))}
          </div>

          <time
            dateTime={nota.modificadaEn}
            title={nota.modificadaEn}
            className="shrink-0 text-muted-foreground text-xs"
          >
            {fechaCorta(nota.modificadaEn)}
          </time>
        </div>
      </div>

      {/* Por encima del `::after` de la tarjeta, o el click lo tomaría el link
          grande. Mide 44px aunque el ícono sea chico: el mínimo táctil vale
          también para lo discreto. */}
      <Link
        to={`/notas/${nota.id}/editar`}
        aria-label={`Editar ${titulo}`}
        className="absolute top-2 right-2 z-10 flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Pencil className="size-4" aria-hidden />
      </Link>
    </li>
  )
}

export const ListaNotas = ({ notas }: { notas: NotaEnLista[] }) => (
  <ul className="space-y-2">
    {notas.map((nota) => (
      <Item key={nota.id} nota={nota} />
    ))}
  </ul>
)
