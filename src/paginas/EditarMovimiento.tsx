import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import {
  useBorrarMovimiento,
  useCrearMovimiento,
  useGuardarMovimiento,
  useMovimiento,
} from '@/finanzas/consultas.ts'
import { Cargando, ErrorDeCarga } from '@/finanzas/estados.tsx'
import { FormularioMovimiento, type ValoresMovimiento } from '@/finanzas/FormularioMovimiento.tsx'
import { Vinculos } from '@/vinculos/Vinculos.tsx'

/**
 * RF-F1 (alta completa) y RF-F6 (edición y borrado). Una sola pantalla para las
 * dos, como `EditarNota`: los campos son los mismos y lo único que cambia es de
 * dónde salen los valores iniciales.
 */
export const EditarMovimiento = () => {
  const { id } = useParams()
  const navegar = useNavigate()

  const editando = id !== undefined
  const movimiento = useMovimiento(editando ? Number(id) : null)

  const crear = useCrearMovimiento()
  const guardar = useGuardarMovimiento()

  const volver = () => navegar('/finanzas/movimientos')

  const enviar = (valores: ValoresMovimiento) => {
    if (editando) guardar.mutate({ id: Number(id), ...valores }, { onSuccess: volver })
    else
      crear.mutate(
        { ...valores, descripcion: valores.descripcion ?? undefined },
        { onSuccess: volver },
      )
  }

  const mutacion = editando ? guardar : crear

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        to="/finanzas/movimientos"
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Movimientos
      </Link>

      <h1 className="font-medium text-xl">{editando ? 'Editar movimiento' : 'Nuevo movimiento'}</h1>

      {editando && movimiento.isPending && <Cargando />}

      {editando && movimiento.error && (
        <ErrorDeCarga
          mensaje={movimiento.error.message}
          onReintentar={() => movimiento.refetch()}
        />
      )}

      {(!editando || movimiento.data) && (
        <>
          <FormularioMovimiento
            // Sin `key` el formulario conservaría el estado del movimiento
            // anterior al navegar de uno a otro: sus valores iniciales se leen
            // una sola vez, al montarse.
            key={movimiento.data?.id ?? 'nuevo'}
            movimiento={movimiento.data}
            onGuardar={enviar}
            guardando={mutacion.isPending}
            error={mutacion.error?.message}
          />

          {/* RF-X2: un vínculo se ve desde los dos lados, así que un gasto
              vinculado desde una nota tiene que mostrarla acá. Solo editando:
              en el alta el movimiento todavía no existe. */}
          {movimiento.data && <Vinculos de={{ tipo: 'movimiento', id: movimiento.data.id }} />}

          {movimiento.data && <Borrado id={movimiento.data.id} onBorrado={volver} />}
        </>
      )}
    </div>
  )
}

/**
 * Confirma en el lugar y no en un diálogo: una pregunta de dos opciones no
 * justifica traer `@radix-ui/react-dialog` (stack.md §7). Es el mismo criterio
 * que el borrado de una nota.
 */
const Borrado = ({ id, onBorrado }: { id: number; onBorrado: () => void }) => {
  const [confirmando, setConfirmando] = useState(false)
  const borrar = useBorrarMovimiento()

  return (
    <div className="space-y-3 border-border border-t pt-4">
      {confirmando ? (
        <>
          <p className="text-sm">¿Borrar este movimiento?</p>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="destructive"
              disabled={borrar.isPending}
              onClick={() => borrar.mutate(id, { onSuccess: onBorrado })}
            >
              Borrar
            </Button>
            <Button type="button" variant="ghost" onClick={() => setConfirmando(false)}>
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
