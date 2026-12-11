import type { LucideIcon } from 'lucide-react'
import { Link2 } from 'lucide-react'
import { z } from 'zod'
import { colorSchema } from '@/dominio/colores.ts'
import { tipoCategoriaSchema } from '@/finanzas/finanzas.ts'
import { modulos } from '@/layout/modulos.ts'

// ─── Copia de api/README.md ───────────────────────────────────────────────────
// Se copian a mano, como el resto: los dos repos son independientes a propósito
// (alcance §3). Si cambia el contrato allá, cambia acá.

/** Lo que se puede vincular: las tres entidades con pantalla propia (RF-N7). */
export const TIPOS = ['nota', 'tarea', 'movimiento'] as const

export const tipoEntidadSchema = z.enum(TIPOS)

export const referenciaSchema = z.object({ tipo: tipoEntidadSchema, id: z.number() })

/**
 * La entidad del otro lado del vínculo. **No es la entidad completa**: es lo
 * justo para dibujar una fila y llegar a su pantalla, porque un vínculo se lee
 * de reojo y traer tres detalles enteros por lista sería pagar de más.
 */
export const vinculadoSchema = z.discriminatedUnion('tipo', [
  z.object({
    tipo: z.literal('nota'),
    id: z.number(),
    titulo: z.string(),
    archivada: z.boolean(),
  }),
  z.object({
    tipo: z.literal('tarea'),
    id: z.number(),
    titulo: z.string(),
    fecha: z.iso.date().nullable(),
    completadaEn: z.iso.datetime().nullable(),
  }),
  z.object({
    tipo: z.literal('movimiento'),
    id: z.number(),
    monto: z.number(),
    fecha: z.iso.date(),
    descripcion: z.string().nullable(),
    reintegro: z.boolean(),
    categoria: z.object({
      nombre: z.string(),
      tipo: tipoCategoriaSchema,
      color: colorSchema,
    }),
  }),
])

/** `id` es el del vínculo, no el de la entidad: es lo que hace falta para borrarlo. */
export const vinculoSchema = z.object({ id: z.number(), entidad: vinculadoSchema })

export type TipoEntidad = z.infer<typeof tipoEntidadSchema>
export type Referencia = z.infer<typeof referenciaSchema>
export type Vinculado = z.infer<typeof vinculadoSchema>
export type Vinculo = z.infer<typeof vinculoSchema>

// ─── Dominio ──────────────────────────────────────────────────────────────────

/** De qué módulo es cada tipo de entidad. */
const MODULO_DE_TIPO: Record<TipoEntidad, string> = {
  nota: '/notas',
  tarea: '/tareas',
  movimiento: '/finanzas',
}

const iconoDelModulo = (tipo: TipoEntidad): LucideIcon =>
  modulos.find(({ ruta }) => ruta === MODULO_DE_TIPO[tipo])?.Icono ?? Link2

/**
 * **Un vínculo se distingue por ícono, no por color** (sistema-de-diseno.md §4):
 * lo que hay que reconocer de un vistazo es "esto es una nota". Pintar cada
 * módulo consumiría la paleta y competiría con lo semántico.
 *
 * El ícono **no se elige acá**: sale de `modulos.ts`, que es la fuente única de
 * la asignación ícono ↔ módulo (sistema-de-diseno.md §8). Si mañana las notas
 * cambian de ícono en la barra, cambian también en los vínculos. El genérico de
 * respaldo es para el caso de que alguien renombre una ruta: un vínculo sin
 * ícono se sigue pudiendo abrir, y la pantalla no se cae por un dibujo.
 */
export const ICONO_DE_TIPO: Record<TipoEntidad, LucideIcon> = {
  nota: iconoDelModulo('nota'),
  tarea: iconoDelModulo('tarea'),
  movimiento: iconoDelModulo('movimiento'),
}

export const NOMBRE_DE_TIPO: Record<TipoEntidad, string> = {
  nota: 'Nota',
  tarea: 'Tarea',
  movimiento: 'Movimiento',
}

/** A dónde lleva tocar un vínculo: la pantalla de esa entidad, en su módulo. */
export const rutaDe = ({ tipo, id }: Referencia) => {
  if (tipo === 'nota') return `/notas/${id}`
  if (tipo === 'tarea') return `/tareas/${id}`

  return `/finanzas/movimientos/${id}`
}

export const esLaMisma = (a: Referencia, b: Referencia) => a.tipo === b.tipo && a.id === b.id

export const referenciaDe = ({ tipo, id }: Vinculado): Referencia => ({ tipo, id })
