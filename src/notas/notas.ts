import { TZDate } from '@date-fns/tz'
import { format, isSameDay, isSameYear } from 'date-fns'
import { es } from 'date-fns/locale'
import { z } from 'zod'
import { colorSchema } from '@/dominio/colores.ts'

// ─── Copia de api/README.md ───────────────────────────────────────────────────
// Se copian a mano, como el resto: los dos repos son independientes a propósito
// (alcance §3). Si cambia el contrato allá, cambia acá.

export const tagSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  color: colorSchema,
})

export const notaSchema = z.object({
  id: z.number(),
  titulo: z.string(),
  contenido: z.string(),
  creadaEn: z.iso.datetime(),
  modificadaEn: z.iso.datetime(),
  archivada: z.boolean(),
  tags: z.array(tagSchema),
})

/** En el listado la nota viene sin contenido, con un extracto en su lugar. */
export const notaEnListaSchema = notaSchema
  .omit({ contenido: true, creadaEn: true })
  .extend({ extracto: z.string() })

export const tagEnUsoSchema = tagSchema.extend({ notas: z.number() })

export type Tag = z.infer<typeof tagSchema>
export type Nota = z.infer<typeof notaSchema>
export type NotaEnLista = z.infer<typeof notaEnListaSchema>
export type TagEnUso = z.infer<typeof tagEnUsoSchema>

/** Los límites del backend, para no mandar lo que va a rebotar con un 400. */
export const LIMITES = {
  titulo: 200,
  contenido: 100_000,
  tag: 40,
  tagsPorNota: 20,
}

// ─── Dominio ──────────────────────────────────────────────────────────────────

/** RNF-D2: las fechas se guardan en UTC y se muestran siempre en esta zona. */
const ZONA = 'America/Argentina/Cordoba'

const enZona = (iso: string) => new TZDate(iso, ZONA)

/**
 * La fecha de modificación del listado (RF-N4). Es un metadato al costado del
 * título, así que gana la brevedad: de hoy alcanza la hora, de este año no hace
 * falta el año.
 */
export const fechaCorta = (iso: string) => {
  const fecha = enZona(iso)
  const ahora = TZDate.tz(ZONA)

  if (isSameDay(fecha, ahora)) return format(fecha, 'HH:mm')
  if (isSameYear(fecha, ahora)) return format(fecha, 'd MMM', { locale: es })

  return format(fecha, 'd MMM yyyy', { locale: es })
}

/**
 * El backend manda el extracto en Markdown crudo, que es como está guardado.
 * Mostrar `## Título` o `**negrita**` en una lista es ruido, así que se sacan
 * las marcas —no se renderiza: en un extracto de dos líneas, un `<h2>` a media
 * frase desordena la tarjeta más de lo que ayuda.
 *
 * Es a propósito una limpieza superficial y no un parser de Markdown: lo único
 * que tiene que lograr es que el texto se lea.
 */
export const limpiarMarkdown = (texto: string) =>
  texto
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** Una nota sin título existe: con autoguardado, toda nota empieza así. */
export const tituloVisible = (titulo: string) => titulo.trim() || 'Sin título'

/**
 * RF-N3: los tags se escriben, no se eligen. Se separan por coma para poder
 * pegar varios de una, y se normalizan igual que en el backend —minúscula y sin
 * espacios en los extremos— para que lo que se ve mientras se escribe sea lo
 * que se va a guardar.
 */
export const normalizarTag = (texto: string) => texto.trim().toLowerCase().slice(0, LIMITES.tag)

export const separarTags = (texto: string) => texto.split(',').map(normalizarTag).filter(Boolean)

/** Sin repetidos y respetando el tope del backend. */
export const agregarTags = (actuales: string[], nuevos: string[]) =>
  [...new Set([...actuales, ...nuevos])].slice(0, LIMITES.tagsPorNota)
