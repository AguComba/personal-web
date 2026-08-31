import type { LucideIcon } from 'lucide-react'
import { House, ListChecks, NotebookPen, Timer, Wallet } from 'lucide-react'

export type Modulo = {
  ruta: string
  etiqueta: string
  Icono: LucideIcon
  /** La etapa que lo construye (plan-de-implementacion.md §2). */
  etapa: number
}

/**
 * Los destinos de la navegación, en el orden en que aparecen en la barra.
 *
 * Es la fuente única: de acá salen los ítems de la barra. Agregar un módulo es
 * agregar una fila.
 *
 * `etapa` ya no lo consume nadie: existía para el placeholder de los módulos sin
 * construir, que desapareció con la etapa 4 —los cuatro son pantallas de verdad—.
 * Queda como el mapa de qué trajo cada cosa.
 *
 * Los módulos se distinguen por **ícono, no por color** (sistema-de-diseno.md
 * §4): ningún ítem lleva color propio, porque pintar cada módulo consumiría la
 * paleta y competiría con lo semántico (ingreso, egreso, vencida…).
 */
export const modulos: Modulo[] = [
  { ruta: '/', etiqueta: 'Inicio', Icono: House, etapa: 5 },
  { ruta: '/pomodoro', etiqueta: 'Pomodoro', Icono: Timer, etapa: 1 },
  { ruta: '/notas', etiqueta: 'Notas', Icono: NotebookPen, etapa: 2 },
  { ruta: '/finanzas', etiqueta: 'Finanzas', Icono: Wallet, etapa: 3 },
  { ruta: '/tareas', etiqueta: 'Tareas', Icono: ListChecks, etapa: 4 },
]
