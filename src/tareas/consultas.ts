import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { pedir } from '@/api/cliente.ts'
import { agendaSchema, type Tarea, tareaSchema } from './tareas.ts'

// Los efectos del módulo: todo lo que habla con la API. El molde es
// `src/notas/consultas.ts` — esquema, `queryFn` que parsea, y mutations que
// invalidan lo que quedó viejo.

/**
 * Todas las claves cuelgan de `['tareas']` y se invalida la raíz entera.
 *
 * Es lo mismo que hace finanzas y por el mismo motivo: completar una tarea
 * cambia la agenda **y** el calendario, y reprogramarla la puede sacar de un mes
 * y meterla en otro. Invalidar por partes sería más código para ahorrar dos
 * peticiones de kilobytes en una red local.
 */
export const claveTareas = ['tareas']

const clave = (...partes: unknown[]) => [...claveTareas, ...partes]

const useInvalidarTareas = () => {
  const cache = useQueryClient()

  return () => cache.invalidateQueries({ queryKey: claveTareas })
}

// ─── Lecturas ────────────────────────────────────────────────────────────────

/** RF-T3. Sin parámetros: el día lo pone el servidor, en Córdoba. */
export const useAgenda = () =>
  useQuery({
    queryKey: clave('agenda'),
    queryFn: async () => agendaSchema.parse(await pedir('/tareas/agenda')),
  })

/** RF-T4: las tareas con fecha de un mes. Las que no tienen no aparecen. */
export const useTareasDelMes = (mes: string) =>
  useQuery({
    queryKey: clave('mes', mes),
    queryFn: async () => z.array(tareaSchema).parse(await pedir(`/tareas?mes=${mes}`)),
    // Cambiar de mes no tiene que dejar el calendario en blanco: se muestra el
    // anterior hasta que llega el nuevo.
    placeholderData: (anterior) => anterior,
  })

export const useTarea = (id: number | null) =>
  useQuery({
    queryKey: clave('tarea', id ?? 0),
    queryFn: async () => tareaSchema.parse(await pedir(`/tareas/${id}`)),
    enabled: id !== null,
  })

// ─── Escrituras ──────────────────────────────────────────────────────────────

const tareaNueva = z.object({
  titulo: z.string(),
  descripcion: z.string().nullish(),
  fecha: z.string().nullish(),
})

/**
 * `descripcion` y `fecha` aceptan `null` porque vaciarlas es una edición válida:
 * `fecha: null` devuelve la tarea a los pendientes sin fecha. `completada` es un
 * booleano y no un instante — el `completadaEn` lo pone el servidor.
 */
const cambiosTarea = z.object({
  titulo: z.string().optional(),
  descripcion: z.string().nullable().optional(),
  fecha: z.string().nullable().optional(),
  completada: z.boolean().optional(),
})

export type TareaNueva = z.infer<typeof tareaNueva>
export type CambiosTarea = z.infer<typeof cambiosTarea>

export const useCrearTarea = () => {
  const invalidar = useInvalidarTareas()

  return useMutation({
    mutationFn: async (datos: TareaNueva) =>
      tareaSchema.parse(
        await pedir('/tareas', { method: 'POST', body: JSON.stringify(tareaNueva.parse(datos)) }),
      ),
    onSuccess: invalidar,
  })
}

export const useGuardarTarea = () => {
  const cache = useQueryClient()
  const invalidar = useInvalidarTareas()

  return useMutation({
    mutationFn: async ({ id, ...parcial }: CambiosTarea & { id: number }) =>
      tareaSchema.parse(
        await pedir(`/tareas/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(cambiosTarea.parse(parcial)),
        }),
      ),
    onSuccess: (tarea: Tarea) => {
      cache.setQueryData(clave('tarea', tarea.id), tarea)
      invalidar()
    },
  })
}

/**
 * **La tarea borrada se saca de la cache antes de invalidar.** Al borrar desde
 * su propia pantalla, el `useTarea` de esa pantalla sigue montado: invalidar
 * `['tareas']` entera la marca vieja y la vuelve a pedir, y ese `GET` solo puede
 * terminar en un 404 — la tarea ya no está. Con la entrada borrada no queda nada
 * que refrescar, y lo único que sale a la red es el `DELETE`.
 */
export const useBorrarTarea = () => {
  const cache = useQueryClient()
  const invalidar = useInvalidarTareas()

  return useMutation({
    mutationFn: (id: number) => pedir(`/tareas/${id}`, { method: 'DELETE' }),
    onSuccess: (_respuesta, id) => {
      cache.removeQueries({ queryKey: clave('tarea', id) })
      invalidar()
    },
  })
}
