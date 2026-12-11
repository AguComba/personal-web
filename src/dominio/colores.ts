import { z } from 'zod'

// ─── Copia de api/src/dominio/colores.ts ──────────────────────────────────────
// Se copia a mano, como el resto de los esquemas Zod: los dos repos son
// independientes a propósito. Si cambia allá, cambia acá.

/**
 * Los colores de `category.color` son una lista cerrada de slugs,
 * no hex libres (../../documentacion/sistema-de-diseno.md).
 *
 * El motivo es el modo oscuro: un hex elegido sobre fondo blanco se apaga sobre
 * zinc-950 y no hay forma de arreglarlo sin recalcularlo. Guardando el slug, el
 * front decide el valor por tema.
 */
export const COLORES = [
  'rojo',
  'ambar',
  'verde',
  'teal',
  'azul',
  'violeta',
  'rosa',
  'gris',
] as const

export const colorSchema = z.enum(COLORES)

export type Color = z.infer<typeof colorSchema>

/**
 * El color por defecto de una categoría nueva, derivado del nombre: la misma
 * categoría cae siempre en el mismo color sin consultar las que ya existen. Es
 * el mismo hash que corre el backend. Nació para los tags creados al vuelo
 * (RF-N3, retirado en la etapa 6) y quedó para la carga rápida, que crea
 * categorías sin preguntar el color.
 */
export const colorPorNombre = (nombre: string): Color => {
  let hash = 5381
  for (let i = 0; i < nombre.length; i++) {
    hash = (hash * 33 + nombre.charCodeAt(i)) % 0xffffffff
  }

  return COLORES[hash % COLORES.length]
}

// ─── Solo front ───────────────────────────────────────────────────────────────

/**
 * El slug se traduce a una clase escrita entera y a mano. Tailwind busca las
 * clases como texto en el fuente: un `bg-etiqueta-${color}` armado en runtime no
 * lo encuentra y la regla nunca se genera.
 *
 * Solo hay fondo: el color de una etiqueta nunca pinta texto, es un punto o una
 * barra, y el texto va siempre en `foreground`. Así el contraste está garantizado
 * en los dos temas sin verificar cada combinación.
 */
export const fondoDeColor: Record<Color, string> = {
  rojo: 'bg-etiqueta-rojo',
  ambar: 'bg-etiqueta-ambar',
  verde: 'bg-etiqueta-verde',
  teal: 'bg-etiqueta-teal',
  azul: 'bg-etiqueta-azul',
  violeta: 'bg-etiqueta-violeta',
  rosa: 'bg-etiqueta-rosa',
  gris: 'bg-etiqueta-gris',
}
