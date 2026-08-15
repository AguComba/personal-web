import { Archive } from 'lucide-react'
import { Link } from 'react-router'
import { Chip } from './Chip.tsx'
import { fechaCorta, limpiarMarkdown, type NotaEnLista, tituloVisible } from './notas.ts'

/**
 * RF-N4: el listado, ordenado por fecha de modificación — el orden lo trae la
 * API, acá no se reordena nada.
 *
 * La tarjeta entera es el link y no solo el título: en el celular apuntarle a
 * un renglón de texto es la diferencia entre abrir la nota y abrir otra.
 */
const Item = ({ nota }: { nota: NotaEnLista }) => {
  const extracto = limpiarMarkdown(nota.extracto)

  return (
    <li>
      <Link
        to={`/notas/${nota.id}`}
        className="block space-y-2 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-medium">{tituloVisible(nota.titulo)}</h2>

          <time
            dateTime={nota.modificadaEn}
            className="shrink-0 text-muted-foreground text-xs"
            title={nota.modificadaEn}
          >
            {fechaCorta(nota.modificadaEn)}
          </time>
        </div>

        {extracto && <p className="line-clamp-2 text-muted-foreground text-sm">{extracto}</p>}

        {(nota.tags.length > 0 || nota.archivada) && (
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
        )}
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
