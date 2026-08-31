import { z } from 'zod'

// ─── Copia de api/README.md ───────────────────────────────────────────────────
// Se copian a mano, como el resto: los dos repos son independientes a propósito
// (alcance §3). Si cambia el contrato allá, cambia acá.

export const tareaSchema = z.object({
  id: z.number(),
  titulo: z.string(),
  descripcion: z.string().nullable(),
  // Una fecha civil `YYYY-MM-DD`, no un instante: la tarea vence ese día entero.
  fecha: z.iso.date().nullable(),
  completadaEn: z.iso.datetime().nullable(),
  creadaEn: z.iso.datetime(),
})

/** RF-T3: la vista de lista no es un listado, son cinco montones excluyentes. */
export const agendaSchema = z.object({
  hoy: z.iso.date(),
  vencidas: z.array(tareaSchema),
  deHoy: z.array(tareaSchema),
  proximas: z.array(tareaSchema),
  sinFecha: z.array(tareaSchema),
  completadas: z.array(tareaSchema),
})

export type Tarea = z.infer<typeof tareaSchema>
export type Agenda = z.infer<typeof agendaSchema>

/** Los límites del backend, para no mandar lo que va a rebotar con un 400. */
export const LIMITES = {
  titulo: 200,
  descripcion: 2_000,
}

// ─── Dominio ──────────────────────────────────────────────────────────────────

export const estaCompletada = (tarea: Tarea) => tarea.completadaEn !== null

/**
 * Los montones de la agenda en el orden en que se leen, con el nombre que lleva
 * cada uno en pantalla.
 *
 * Es una lista y no cinco bloques escritos a mano para que el orden esté en un
 * solo lugar: lo vencido primero porque es lo que ya se pasó, lo de hoy después
 * porque es lo que toca, y lo demás abajo.
 */
export const GRUPOS = [
  { clave: 'vencidas', titulo: 'Vencidas' },
  { clave: 'deHoy', titulo: 'Hoy' },
  { clave: 'proximas', titulo: 'Próximas' },
  { clave: 'sinFecha', titulo: 'Sin fecha' },
  { clave: 'completadas', titulo: 'Completadas hoy' },
] as const satisfies { clave: keyof Omit<Agenda, 'hoy'>; titulo: string }[]

export const agendaVacia = (agenda: Agenda) =>
  GRUPOS.every(({ clave }) => agenda[clave].length === 0)
