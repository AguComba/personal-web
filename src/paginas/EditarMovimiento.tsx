import { useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { useAvisar } from '@/components/Aviso.tsx'
import { Encabezado } from '@/components/Encabezado.tsx'
import { Button } from '@/components/ui/button.tsx'
import {
  useBorrarMovimiento,
  useCrearMovimiento,
  useGuardarMovimiento,
  useMovimiento,
} from '@/finanzas/consultas.ts'
import { Cargando, ErrorDeCarga } from '@/finanzas/estados.tsx'
import { FormularioMovimiento, type ValoresMovimiento } from '@/finanzas/FormularioMovimiento.tsx'

/**
 * RF-F1 (alta completa) y RF-F6 (edición y borrado). Una sola pantalla para las
 * dos: los campos son los mismos y lo único que cambia es de dónde salen los
 * valores iniciales.
 *
 * Es la única pantalla a la que no se llega desde la barra, y por eso la única
 * con "volver". Volver usa el historial y no una ruta fija: así se vuelve a la
 * lista como estaba (mes, filtros, búsqueda) o a la home, según de dónde se vino.
 */
export const EditarMovimiento = () => {
  const { id } = useParams()
  const navegar = useNavigate()
  const { key } = useLocation()
  // `?categoria=` llega desde los ahorros: "cargar un aporte" abre el
  // formulario con el fondo ya elegido.
  const [params] = useSearchParams()
  const categoriaInicial = Number(params.get('categoria')) || undefined

  const editando = id !== undefined
  const movimiento = useMovimiento(editando ? Number(id) : null)

  const crear = useCrearMovimiento()
  const guardar = useGuardarMovimiento()

  // react-router marca con `key === 'default'` la primera entrada de la app:
  // si se entró directo por URL, no hay un "atrás" propio y se va a la lista.
  const volver = () => (key === 'default' ? navegar('/movimientos') : navegar(-1))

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
      <Encabezado
        titulo={editando ? 'Editar movimiento' : 'Nuevo movimiento'}
        volver={{ to: '/movimientos', etiqueta: 'Movimientos' }}
      />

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
            categoriaInicial={categoriaInicial}
            onGuardar={enviar}
            guardando={mutacion.isPending}
            error={mutacion.error?.message}
          />

          {movimiento.data && <Borrado id={movimiento.data.id} onBorrado={volver} />}
        </>
      )}
    </div>
  )
}

/**
 * Confirma en el lugar y no en un diálogo: una pregunta de dos opciones no
 * justifica traer `@radix-ui/react-dialog` (stack.md §7).
 *
 * Después de borrar vuelve a donde estaba y lo dice con un aviso: sin él, la
 * única señal era que la fila ya no está, y eso hay que ir a buscarlo.
 */
const Borrado = ({ id, onBorrado }: { id: number; onBorrado: () => void }) => {
  const [confirmando, setConfirmando] = useState(false)
  const borrar = useBorrarMovimiento()
  const avisar = useAvisar()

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
              onClick={() =>
                borrar.mutate(id, {
                  onSuccess: () => {
                    avisar('Movimiento borrado')
                    onBorrado()
                  },
                })
              }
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
