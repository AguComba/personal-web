import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { fechaLarga } from '@/dominio/fechas.ts'
import { Casilla } from '@/tareas/Casilla.tsx'
import { useBorrarTarea, useCrearTarea, useGuardarTarea, useTarea } from '@/tareas/consultas.ts'
import { Cargando, ErrorDeCarga } from '@/tareas/estados.tsx'
import { FormularioTarea, type ValoresTarea } from '@/tareas/FormularioTarea.tsx'
import type { Tarea } from '@/tareas/tareas.ts'
import { Vinculos } from '@/vinculos/Vinculos.tsx'

/**
 * El alta completa y la edición de una tarea, en una sola pantalla como
 * `EditarMovimiento`: los campos son los mismos y lo único que cambia es de
 * dónde salen los valores iniciales.
 *
 * **No hay pantalla de lectura de una tarea.** Son tres campos: tocarla en la
 * agenda va derecho a editarla. Es la misma decisión que con un movimiento y la
 * inversa a la de una nota, que sí se lee más veces de las que se escribe.
 *
 * Dos parámetros de la URL:
 * - `?fecha=` — con qué fecha nace una tarea creada desde un día del calendario.
 * - `?desde=calendario` — a dónde volver. Sin él se vuelve a la agenda; sacar al
 *   usuario del calendario después de tocar una tarea le hace perder el mes que
 *   estaba mirando.
 */
export const EditarTarea = () => {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navegar = useNavigate()

  const editando = id !== undefined
  const tarea = useTarea(editando ? Number(id) : null)

  const crear = useCrearTarea()
  const guardar = useGuardarTarea()

  const origen = params.get('desde') === 'calendario' ? '/tareas/calendario' : '/tareas'
  const volver = () => navegar(origen)

  const enviar = (valores: ValoresTarea) => {
    if (editando) guardar.mutate({ id: Number(id), ...valores }, { onSuccess: volver })
    else crear.mutate(valores, { onSuccess: volver })
  }

  const mutacion = editando ? guardar : crear

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        to={origen}
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {origen === '/tareas' ? 'Tareas' : 'Calendario'}
      </Link>

      <h1 className="font-medium text-xl">{editando ? 'Editar tarea' : 'Nueva tarea'}</h1>

      {editando && tarea.isPending && <Cargando />}

      {editando && tarea.error && (
        <ErrorDeCarga mensaje={tarea.error.message} onReintentar={() => tarea.refetch()} />
      )}

      {(!editando || tarea.data) && (
        <>
          {tarea.data && <Estado tarea={tarea.data} />}

          <FormularioTarea
            // Sin `key` el formulario conservaría el estado de la tarea anterior
            // al navegar de una a otra: sus valores iniciales se leen una sola
            // vez, al montarse.
            key={tarea.data?.id ?? 'nueva'}
            tarea={tarea.data}
            fechaInicial={params.get('fecha') ?? undefined}
            onGuardar={enviar}
            guardando={mutacion.isPending}
            error={mutacion.error?.message}
          />

          {/* RF-T6: los vínculos existen cuando la tarea existe. En el alta no
              hay nada a qué engancharlos todavía. */}
          {tarea.data && <Vinculos de={{ tipo: 'tarea', id: tarea.data.id }} />}

          {tarea.data && <Borrado id={tarea.data.id} onBorrado={volver} />}
        </>
      )}
    </div>
  )
}

/**
 * RF-T2 desde el formulario. Es la misma casilla de la agenda: completar una
 * tarea no es editarla, así que no espera al botón de guardar ni forma parte de
 * los valores del formulario.
 */
const Estado = ({ tarea }: { tarea: Tarea }) => (
  <div className="flex items-center gap-1 rounded-lg border border-border bg-card pr-3">
    <Casilla tarea={tarea} />

    <p className="py-3 text-sm">
      {tarea.completadaEn === null ? (
        'Pendiente'
      ) : (
        <span className="text-muted-foreground">
          Completada el {fechaLarga(tarea.completadaEn.slice(0, 10))}
        </span>
      )}
    </p>
  </div>
)

/**
 * Confirma en el lugar y no en un diálogo: una pregunta de dos opciones no
 * justifica traer `@radix-ui/react-dialog` (stack.md §7). Es el mismo criterio
 * que el borrado de una nota y el de un movimiento.
 *
 * **El borrado de una tarea es físico**: lo que se archiva son las notas, y lo
 * que una tarea tiene es el completar, que es reversible. Una tarea borrada es
 * una que no había que hacer.
 */
const Borrado = ({ id, onBorrado }: { id: number; onBorrado: () => void }) => {
  const [confirmando, setConfirmando] = useState(false)
  const borrar = useBorrarTarea()

  return (
    <div className="space-y-3 border-border border-t pt-4">
      {confirmando ? (
        <>
          <p className="text-sm">¿Borrar esta tarea?</p>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="destructive"
              disabled={borrar.isPending}
              onClick={() => borrar.mutate(id, { onSuccess: onBorrado })}
            >
              {borrar.isPending ? 'Borrando…' : 'Borrar'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={borrar.isPending}
              onClick={() => setConfirmando(false)}
            >
              Cancelar
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" variant="outline" onClick={() => setConfirmando(true)}>
          Borrar
        </Button>
      )}

      {borrar.isError && (
        <p role="alert" className="text-destructive text-sm">
          {borrar.error.message}
        </p>
      )}
    </div>
  )
}
