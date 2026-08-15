import { Archive, ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { Chip } from '@/notas/Chip.tsx'
import { useBorrarNota, useGuardarNota, useNota } from '@/notas/consultas.ts'
import { Cargando, ErrorDeCarga } from '@/notas/estados.tsx'
import { fechaCorta, tituloVisible } from '@/notas/notas.ts'
import { Vista } from '@/notas/Vista.tsx'

/**
 * La nota abierta para leerla. Es lo que se abre al tocarla en el listado:
 * abrirla directo en el editor deja sin forma de simplemente leer una nota, que
 * es lo que uno hace la mayor parte de las veces.
 *
 * Editar es un paso aparte, detrás del lápiz de arriba. Las acciones sobre la
 * nota —archivar y borrar— viven acá y no en el editor, así cada pantalla tiene
 * un solo trabajo: esta gestiona la nota, la otra la escribe.
 */
export const Nota = () => {
  const { id: param } = useParams()
  const id = Number(param)
  const navigate = useNavigate()

  const nota = useNota(id)
  const guardar = useGuardarNota()
  const borrar = useBorrarNota()

  const [confirmandoBorrado, setConfirmandoBorrado] = useState(false)

  if (nota.isPending) return <Cargando />
  if (nota.isError) return <ErrorDeCarga mensaje={nota.error.message} onReintentar={nota.refetch} />

  const { titulo, contenido, tags, archivada, modificadaEn } = nota.data

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="icon" aria-label="Volver a las notas">
          <Link to="/notas">
            <ArrowLeft aria-hidden />
          </Link>
        </Button>

        <Button asChild variant="ghost" size="icon" aria-label="Editar la nota">
          <Link to={`/notas/${id}/editar`}>
            <Pencil aria-hidden />
          </Link>
        </Button>
      </div>

      <div className="space-y-2">
        <h1 className="font-medium text-xl">{tituloVisible(titulo)}</h1>

        <div className="flex flex-wrap items-center gap-2 text-muted-foreground text-xs">
          <time dateTime={modificadaEn} title={modificadaEn}>
            Modificada {fechaCorta(modificadaEn)}
          </time>

          {archivada && (
            <span className="inline-flex items-center gap-1">
              <Archive className="size-3.5" aria-hidden />
              Archivada
            </span>
          )}
        </div>

        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-2 pt-1">
            {tags.map(({ id: idTag, nombre, color }) => (
              <li key={idTag}>
                {/* El tag lleva al listado filtrado: es el camino corto de una
                    nota a las otras que hablan de lo mismo. */}
                <Link
                  to={`/notas?tag=${encodeURIComponent(nombre)}`}
                  className="block rounded-md transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Chip nombre={nombre} color={color} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Vista contenido={contenido} />

      <div className="flex flex-wrap items-center justify-between gap-2 border-border border-t pt-4">
        {/* RF-N6 */}
        <Button
          type="button"
          variant="ghost"
          disabled={guardar.isPending}
          onClick={() => guardar.mutate({ id, archivada: !archivada })}
          className="text-muted-foreground"
        >
          <Archive aria-hidden />
          {archivada ? 'Desarchivar' : 'Archivar'}
        </Button>

        {/* La confirmación es en el lugar y no un diálogo: un modal traería
            @radix-ui/react-dialog, y una pregunta de dos opciones no pasa las
            cuatro preguntas de stack.md §7. */}
        {confirmandoBorrado ? (
          <div className="flex items-center gap-2">
            <p className="text-sm">¿Borrar la nota?</p>

            <Button
              type="button"
              variant="destructive"
              disabled={borrar.isPending}
              onClick={() => borrar.mutate(id, { onSuccess: () => navigate('/notas') })}
            >
              Sí, borrar
            </Button>

            <Button type="button" variant="ghost" onClick={() => setConfirmandoBorrado(false)}>
              No
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setConfirmandoBorrado(true)}
            className="text-destructive"
          >
            <Trash2 aria-hidden />
            Borrar
          </Button>
        )}
      </div>
    </div>
  )
}
