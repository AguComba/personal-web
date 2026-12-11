import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { pedir } from '@/api/cliente.ts'
import {
  ahorrosSchema,
  categoriaSchema,
  comparativaSchema,
  cuentaSchema,
  type Movimiento,
  movimientoSchema,
  rapidoSchema,
  resumenSchema,
  ritmoSchema,
  semillaSchema,
  tendenciaSchema,
} from './finanzas.ts'

// Los efectos del módulo: todo lo que habla con la API. Esquema, `queryFn` que
// parsea, y mutations que invalidan lo que quedó viejo.

/**
 * Todas las claves cuelgan de `['finanzas']` y se invalida la raíz entera.
 *
 * No es pereza: cargar un movimiento cambia el listado, el resumen, la
 * comparativa, la tendencia, el ritmo **y** `/rapido`, porque la cuenta por defecto y el orden de las
 * categorías se derivan de los movimientos. Invalidar por partes sería más
 * código para ahorrar dos peticiones de kilobytes en una red local.
 */
export const claveFinanzas = ['finanzas']

const clave = (...partes: unknown[]) => [...claveFinanzas, ...partes]

export const useInvalidarFinanzas = () => {
  const cache = useQueryClient()

  return () => cache.invalidateQueries({ queryKey: claveFinanzas })
}

const conParams = (ruta: string, params: Record<string, string | number | undefined>) => {
  const query = new URLSearchParams()
  for (const [nombre, valor] of Object.entries(params)) {
    if (valor !== undefined) query.set(nombre, String(valor))
  }

  const texto = query.toString()

  return texto ? `${ruta}?${texto}` : ruta
}

// ─── Carga rápida y semilla (RF-F2) ──────────────────────────────────────────

export const useRapido = () =>
  useQuery({
    queryKey: clave('rapido'),
    queryFn: async () => rapidoSchema.parse(await pedir('/finanzas/rapido')),
  })

export const useSembrar = () => {
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: async () =>
      semillaSchema.parse(await pedir('/finanzas/semilla', { method: 'POST' })),
    onSuccess: invalidar,
  })
}

// ─── Cuentas (RF-F3) ─────────────────────────────────────────────────────────

export const useCuentas = ({ incluirInactivas = false } = {}) =>
  useQuery({
    queryKey: clave('cuentas', incluirInactivas),
    queryFn: async () =>
      z.array(cuentaSchema).parse(
        await pedir(
          conParams('/finanzas/cuentas', {
            incluirInactivas: incluirInactivas ? 'true' : undefined,
          }),
        ),
      ),
  })

const cuentaNueva = z.object({ nombre: z.string(), tipo: z.string() })
const cambiosCuenta = z.object({
  nombre: z.string().optional(),
  tipo: z.string().optional(),
  activa: z.boolean().optional(),
})

export const useCrearCuenta = () => {
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: async (datos: z.infer<typeof cuentaNueva>) =>
      cuentaSchema.parse(
        await pedir('/finanzas/cuentas', {
          method: 'POST',
          body: JSON.stringify(cuentaNueva.parse(datos)),
        }),
      ),
    onSuccess: invalidar,
  })
}

export const useGuardarCuenta = () => {
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: async ({ id, ...parcial }: z.infer<typeof cambiosCuenta> & { id: number }) =>
      cuentaSchema.parse(
        await pedir(`/finanzas/cuentas/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(cambiosCuenta.parse(parcial)),
        }),
      ),
    onSuccess: invalidar,
  })
}

export const useBorrarCuenta = () => {
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: (id: number) => pedir(`/finanzas/cuentas/${id}`, { method: 'DELETE' }),
    onSuccess: invalidar,
  })
}

// ─── Categorías (RF-F3) ──────────────────────────────────────────────────────

export const useCategorias = ({ tipo }: { tipo?: string } = {}) =>
  useQuery({
    queryKey: clave('categorias', tipo ?? null),
    queryFn: async () =>
      z.array(categoriaSchema).parse(await pedir(conParams('/finanzas/categorias', { tipo }))),
  })

const categoriaNueva = z.object({
  nombre: z.string(),
  tipo: z.string(),
  color: z.string().optional(),
})
const cambiosCategoria = z.object({ nombre: z.string().optional(), color: z.string().optional() })

export const useCrearCategoria = () => {
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: async (datos: z.infer<typeof categoriaNueva>) =>
      categoriaSchema.parse(
        await pedir('/finanzas/categorias', {
          method: 'POST',
          body: JSON.stringify(categoriaNueva.parse(datos)),
        }),
      ),
    onSuccess: invalidar,
  })
}

export const useGuardarCategoria = () => {
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: async ({ id, ...parcial }: z.infer<typeof cambiosCategoria> & { id: number }) =>
      categoriaSchema.parse(
        await pedir(`/finanzas/categorias/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(cambiosCategoria.parse(parcial)),
        }),
      ),
    onSuccess: invalidar,
  })
}

/** Con `reasignarA` mueve los movimientos a esa categoría antes de borrar. */
export const useBorrarCategoria = () => {
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: ({ id, reasignarA }: { id: number; reasignarA?: number }) =>
      pedir(conParams(`/finanzas/categorias/${id}`, { reasignarA }), { method: 'DELETE' }),
    onSuccess: invalidar,
  })
}

// ─── Movimientos (RF-F1, RF-F4, RF-F6) ───────────────────────────────────────

/** Sin `mes` y con `q`, la API busca en todo el historial. */
export type FiltrosMovimientos = { mes?: string; cuenta?: number; categoria?: number; q?: string }

export const useMovimientos = (filtros: FiltrosMovimientos) =>
  useQuery({
    queryKey: clave('movimientos', filtros),
    queryFn: async () =>
      z.array(movimientoSchema).parse(await pedir(conParams('/finanzas/movimientos', filtros))),
    // Cambiar de filtro no tiene que dejar la lista en blanco: se muestra la
    // anterior hasta que llega la nueva.
    placeholderData: (anterior) => anterior,
  })

export const useMovimiento = (id: number | null) =>
  useQuery({
    queryKey: clave('movimiento', id ?? 0),
    queryFn: async () => movimientoSchema.parse(await pedir(`/finanzas/movimientos/${id}`)),
    enabled: id !== null,
  })

const movimientoNuevo = z.object({
  monto: z.number(),
  fecha: z.string().optional(),
  descripcion: z.string().optional(),
  cuentaId: z.number(),
  categoriaId: z.number(),
  reintegro: z.boolean().optional(),
  dolares: z.number().nullable().optional(),
})

const cambiosMovimiento = z.object({
  monto: z.number().optional(),
  fecha: z.string().optional(),
  descripcion: z.string().nullable().optional(),
  cuentaId: z.number().optional(),
  categoriaId: z.number().optional(),
  reintegro: z.boolean().optional(),
  dolares: z.number().nullable().optional(),
})

export type MovimientoNuevo = z.infer<typeof movimientoNuevo>
export type CambiosMovimiento = z.infer<typeof cambiosMovimiento>

export const useCrearMovimiento = () => {
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: async (datos: MovimientoNuevo) =>
      movimientoSchema.parse(
        await pedir('/finanzas/movimientos', {
          method: 'POST',
          body: JSON.stringify(movimientoNuevo.parse(datos)),
        }),
      ),
    onSuccess: invalidar,
  })
}

export const useGuardarMovimiento = () => {
  const cache = useQueryClient()
  const invalidar = useInvalidarFinanzas()

  return useMutation({
    mutationFn: async ({ id, ...parcial }: CambiosMovimiento & { id: number }) =>
      movimientoSchema.parse(
        await pedir(`/finanzas/movimientos/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(cambiosMovimiento.parse(parcial)),
        }),
      ),
    onSuccess: (movimiento: Movimiento) => {
      cache.setQueryData(clave('movimiento', movimiento.id), movimiento)
      invalidar()
    },
  })
}

/**
 * Dos cosas distintas del resto de las mutations, y las dos evitan que la
 * pantalla se quede trabada después de borrar:
 *
 * - **No espera la recarga.** Un `onSuccess` que devuelve la promesa de
 *   `invalidateQueries` demora el `onSuccess` de quien llamó (el que vuelve a
 *   la lista) hasta que termina de recargar todo.
 * - **No recarga el movimiento borrado.** La pantalla de edición todavía lo
 *   está mirando, así que se recargaría, y es un 404 seguro.
 */
export const useBorrarMovimiento = () => {
  const cache = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => pedir(`/finanzas/movimientos/${id}`, { method: 'DELETE' }),
    onSuccess: (_respuesta, id) => {
      const borrado = clave('movimiento', id)

      cache.invalidateQueries({
        queryKey: claveFinanzas,
        predicate: ({ queryKey }) =>
          queryKey.length !== borrado.length || queryKey.some((parte, i) => parte !== borrado[i]),
      })
    },
  })
}

// ─── Resumen y comparativa (RF-F5, RF-F7) ────────────────────────────────────

export const useResumen = (mes: string) =>
  useQuery({
    queryKey: clave('resumen', mes),
    queryFn: async () => resumenSchema.parse(await pedir(conParams('/finanzas/resumen', { mes }))),
    placeholderData: (anterior) => anterior,
  })

export const useComparativa = (mes: string) =>
  useQuery({
    queryKey: clave('comparativa', mes),
    queryFn: async () =>
      comparativaSchema.parse(await pedir(conParams('/finanzas/comparativa', { mes }))),
    placeholderData: (anterior) => anterior,
  })

// ─── Tendencia y ritmo (RF-F8, RF-F9) ────────────────────────────────────────

export const useTendencia = (hasta: string, meses = 6) =>
  useQuery({
    queryKey: clave('tendencia', hasta, meses),
    queryFn: async () =>
      tendenciaSchema.parse(await pedir(conParams('/finanzas/tendencia', { hasta, meses }))),
  })

export const useRitmo = (mes: string) =>
  useQuery({
    queryKey: clave('ritmo', mes),
    queryFn: async () => ritmoSchema.parse(await pedir(conParams('/finanzas/ritmo', { mes }))),
  })

// ─── Ahorros (RF-F11) ────────────────────────────────────────────────────────

export const useAhorros = (hasta: string, meses = 12) =>
  useQuery({
    queryKey: clave('ahorros', hasta, meses),
    queryFn: async () =>
      ahorrosSchema.parse(await pedir(conParams('/finanzas/ahorros', { hasta, meses }))),
  })
