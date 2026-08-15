import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { pedir } from '@/api/cliente.ts'
import { type Nota, notaEnListaSchema, notaSchema, tagEnUsoSchema } from './notas.ts'

// Los efectos del módulo: todo lo que habla con la API. El molde es
// `src/auth/sesion.ts` — esquema, `queryFn` que parsea, y mutations que
// invalidan lo que quedó viejo.

export type Filtros = {
  q?: string
  tag?: string
  archivadas?: boolean
}

/**
 * Las claves cuelgan todas de `['notas']` para poder invalidar el listado
 * entero —con cualquier filtro— de una sola vez.
 */
export const claveNotas = ['notas']
export const claveTags = ['tags']

const claveListado = (filtros: Filtros) => [...claveNotas, 'listado', filtros]
const claveNota = (id: number) => [...claveNotas, 'nota', id]

const rutaListado = ({ q, tag, archivadas }: Filtros) => {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (tag) params.set('tag', tag)
  if (archivadas) params.set('archivadas', 'true')

  const query = params.toString()

  return query ? `/notas?${query}` : '/notas'
}

const cambios = z.object({
  titulo: z.string().optional(),
  contenido: z.string().optional(),
  archivada: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
})

export type Cambios = z.infer<typeof cambios>

export const useNotas = (filtros: Filtros) =>
  useQuery({
    queryKey: claveListado(filtros),
    queryFn: async () => z.array(notaEnListaSchema).parse(await pedir(rutaListado(filtros))),
    // Mientras se escribe en el buscador el filtro cambia en cada tecla. Sin
    // esto, volver a una búsqueda ya hecha la vuelve a pedir y la lista parpadea.
    staleTime: 30_000,
    placeholderData: (anterior) => anterior,
  })

export const useNota = (id: number | null) =>
  useQuery({
    queryKey: claveNota(id ?? 0),
    queryFn: async () => notaSchema.parse(await pedir(`/notas/${id}`)),
    enabled: id !== null,
  })

export const useTags = () =>
  useQuery({
    queryKey: claveTags,
    queryFn: async () => z.array(tagEnUsoSchema).parse(await pedir('/tags')),
  })

/**
 * Al crear y al borrar cambia el listado y pueden haber cambiado los tags en
 * uso: un tag nuevo aparece y el que se quedó sin notas desaparece.
 */
const useInvalidar = () => {
  const cache = useQueryClient()

  return () => {
    cache.invalidateQueries({ queryKey: claveNotas })
    cache.invalidateQueries({ queryKey: claveTags })
  }
}

export const useCrearNota = () => {
  const invalidar = useInvalidar()

  return useMutation({
    mutationFn: async (nota: Cambios) =>
      notaSchema.parse(
        await pedir('/notas', { method: 'POST', body: JSON.stringify(cambios.parse(nota)) }),
      ),
    onSuccess: invalidar,
  })
}

/**
 * El id va en la mutación y no en el hook a propósito: cuando el autoguardado
 * crea una nota nueva, la primera edición que le sigue puede salir antes de que
 * la URL haya cambiado de `/notas/nueva` al id real.
 */
export const useGuardarNota = () => {
  const cache = useQueryClient()
  const invalidar = useInvalidar()

  return useMutation({
    mutationFn: async ({ id, ...parcial }: Cambios & { id: number }) =>
      notaSchema.parse(
        await pedir(`/notas/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(cambios.parse(parcial)),
        }),
      ),
    onSuccess: (nota: Nota) => {
      // La respuesta ya es la nota entera: se escribe en la cache en vez de
      // volver a pedirla. Sin esto, el autoguardado haría un GET por tecleo.
      cache.setQueryData(claveNota(nota.id), nota)
      invalidar()
    },
  })
}

export const useBorrarNota = () => {
  const invalidar = useInvalidar()

  return useMutation({
    mutationFn: (id: number) => pedir(`/notas/${id}`, { method: 'DELETE' }),
    onSuccess: invalidar,
  })
}
