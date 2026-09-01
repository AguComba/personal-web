import { Archive, Plus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Buscador } from '@/components/Buscador.tsx'
import { Button } from '@/components/ui/button.tsx'
import { cn } from '@/lib/utils.ts'
import { useNotas, useTags } from '@/notas/consultas.ts'
import { FiltroTags } from '@/notas/FiltroTags.tsx'
import { ListaNotas } from '@/notas/ListaNotas.tsx'
import type { NotaEnLista } from '@/notas/notas.ts'

/**
 * El listado de notas (RF-N4, N5, N6).
 *
 * **Los filtros viven en la URL, no en un `useState`.** Es lo que hace que el
 * botón atrás del celular deshaga una búsqueda en vez de salir del módulo, y
 * que volver desde una nota devuelva la lista como estaba.
 */
export const Notas = () => {
  const [params, setParams] = useSearchParams()

  const q = params.get('q') ?? ''
  const tag = params.get('tag') ?? undefined
  const archivadas = params.get('archivadas') === 'true'

  const cambiar = (clave: string, valor?: string) => {
    const siguientes = new URLSearchParams(params)
    if (valor) siguientes.set(clave, valor)
    else siguientes.delete(clave)

    setParams(siguientes, { replace: true })
  }

  const notas = useNotas({ q: q || undefined, tag, archivadas })
  const tags = useTags()

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-medium text-xl">Notas</h1>

        <Button asChild>
          <Link to="/notas/nueva">
            <Plus aria-hidden />
            Nueva
          </Link>
        </Button>
      </div>

      <Buscador
        q={q}
        onBuscar={(texto) => cambiar('q', texto)}
        placeholder="Buscar en las notas…"
        etiqueta="Buscar en las notas"
      />

      <FiltroTags
        tags={tags.data ?? []}
        activo={tag}
        onFiltrar={(nombre) => cambiar('tag', nombre)}
      />

      {/* Buscando no se ofrece: RF-N6 dice que la nota archivada sale del
          listado pero sigue apareciendo en la búsqueda, así que ahí el filtro
          no tendría nada que hacer. */}
      {!q && (
        <button
          type="button"
          onClick={() => cambiar('archivadas', archivadas ? undefined : 'true')}
          aria-pressed={archivadas}
          className={cn(
            'inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm transition-colors hover:bg-accent',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            archivadas ? 'bg-accent text-foreground' : 'text-muted-foreground',
          )}
        >
          <Archive className="size-4" aria-hidden />
          {archivadas ? 'Viendo las archivadas' : 'Ver las archivadas'}
        </button>
      )}

      <Contenido
        pendiente={notas.isPending}
        error={notas.error}
        onReintentar={() => notas.refetch()}
        vacio={vacio({ q, tag, archivadas })}
        notas={notas.data}
      />
    </div>
  )
}

/** El mensaje de lista vacía dice por qué está vacía, que es lo único útil ahí. */
const vacio = ({ q, tag, archivadas }: { q: string; tag?: string; archivadas: boolean }) => {
  if (q) return `No hay ninguna nota que hable de "${q}".`
  if (tag) return `No hay notas con el tag "${tag}".`
  if (archivadas) return 'No archivaste ninguna nota todavía.'

  return 'Todavía no tenés notas. Tocá "Nueva" y empezá a escribir.'
}

const Contenido = ({
  pendiente,
  error,
  onReintentar,
  vacio,
  notas,
}: {
  pendiente: boolean
  error: Error | null
  onReintentar: () => void
  vacio: string
  notas?: NotaEnLista[]
}) => {
  if (pendiente) return <p className="text-muted-foreground text-sm">Cargando…</p>

  if (error) {
    return (
      <div className="space-y-3">
        <p className="text-sm">{error.message}</p>
        <Button type="button" variant="outline" onClick={onReintentar}>
          Reintentar
        </Button>
      </div>
    )
  }

  if (!notas || notas.length === 0) {
    return <p className="text-muted-foreground text-sm">{vacio}</p>
  }

  return <ListaNotas notas={notas} />
}
