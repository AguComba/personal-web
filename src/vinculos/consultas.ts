import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { pedir } from '@/api/cliente.ts'
import { type Referencia, vinculadoSchema, vinculoSchema } from './vinculos.ts'

// Los efectos del módulo: todo lo que habla con la API. El molde es
// `src/tareas/consultas.ts` — esquema, `queryFn` que parsea, y mutations que
// invalidan lo que quedó viejo.

/**
 * Todas las claves cuelgan de `['vinculos']` y se invalida la raíz entera.
 *
 * Es más grueso de lo necesario a propósito: un vínculo aparece en **las dos**
 * entidades que une (RF-X2), así que crear uno desde una nota deja vieja la
 * lista de la tarea del otro lado. Invalidar por extremo obligaría a saber cuál
 * es el otro en cada mutación, para ahorrar una petición de kilobytes.
 */
export const claveVinculos = ['vinculos']

const clave = (...partes: unknown[]) => [...claveVinculos, ...partes]

const useInvalidarVinculos = () => {
  const cache = useQueryClient()

  return () => cache.invalidateQueries({ queryKey: claveVinculos })
}

// ─── Lecturas ────────────────────────────────────────────────────────────────

/** RF-X2: los vínculos de una entidad, vistos desde ella. */
export const useVinculos = (ref: Referencia | null) =>
  useQuery({
    queryKey: clave('de', ref?.tipo ?? null, ref?.id ?? 0),
    queryFn: async () =>
      z.array(vinculoSchema).parse(await pedir(`/vinculos?tipo=${ref?.tipo}&id=${ref?.id}`)),
    enabled: ref !== null,
  })

/**
 * Lo que se puede elegir para vincular. **Sin texto trae lo último de cada
 * tipo**, que es el caso común: vincular con la tarea que acabo de anotar o el
 * gasto que acabo de cargar.
 */
export const useCandidatos = (q: string) =>
  useQuery({
    queryKey: clave('candidatos', q),
    queryFn: async () =>
      z
        .array(vinculadoSchema)
        .parse(
          await pedir(
            q ? `/vinculos/candidatos?q=${encodeURIComponent(q)}` : '/vinculos/candidatos',
          ),
        ),
    // Mientras se escribe, el filtro cambia en cada tecla: sin esto, volver a
    // una búsqueda ya hecha la vuelve a pedir y la lista parpadea.
    staleTime: 30_000,
    placeholderData: (anterior) => anterior,
  })

// ─── Escrituras ──────────────────────────────────────────────────────────────

export const useVincular = () => {
  const invalidar = useInvalidarVinculos()

  return useMutation({
    mutationFn: async ({ origen, destino }: { origen: Referencia; destino: Referencia }) =>
      vinculoSchema.parse(
        await pedir('/vinculos', { method: 'POST', body: JSON.stringify({ origen, destino }) }),
      ),
    onSuccess: invalidar,
  })
}

export const useDesvincular = () => {
  const invalidar = useInvalidarVinculos()

  return useMutation({
    mutationFn: (id: number) => pedir(`/vinculos/${id}`, { method: 'DELETE' }),
    onSuccess: invalidar,
  })
}
