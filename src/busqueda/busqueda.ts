import { z } from 'zod'
import { notaEnListaSchema } from '@/notas/notas.ts'
import { tareaSchema } from '@/tareas/tareas.ts'

// ─── Copia de api/README.md ───────────────────────────────────────────────────
// Se copian a mano, como el resto: los dos repos son independientes a propósito
// (alcance §3). Si cambia el contrato allá, cambia acá.

/**
 * RF-X1: notas y tareas. **Los movimientos no entran** (alcance §5.6): un gasto
 * no se busca por texto sino por mes, cuenta y categoría, que es lo que hace el
 * listado de finanzas.
 *
 * Las dos listas son las mismas formas que ya usan sus módulos, así que los
 * resultados se dibujan con `ListaNotas` e `ItemTarea` sin traducir nada.
 */
export const resultadosSchema = z.object({
  q: z.string(),
  notas: z.array(notaEnListaSchema),
  tareas: z.array(tareaSchema),
})

export type Resultados = z.infer<typeof resultadosSchema>

export const sinResultados = ({ notas, tareas }: Resultados) =>
  notas.length === 0 && tareas.length === 0
