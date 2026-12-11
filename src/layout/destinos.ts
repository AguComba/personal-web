import type { LucideIcon } from 'lucide-react'
import { ChartColumn, House, List, Settings } from 'lucide-react'

export type Destino = {
  ruta: string
  etiqueta: string
  Icono: LucideIcon
}

/**
 * Los destinos de la navegación, en el orden en que aparecen en la barra. Es la
 * fuente única: de acá salen los ítems de la barra del celular y del rail.
 *
 * Hasta la etapa 5 eran los cuatro módulos más la home. Con la etapa 6 la app
 * quedó solo con finanzas, y los destinos pasaron a ser **sus pantallas**: lo
 * que antes se recorría con links "← Finanzas" ahora está a un tap desde
 * cualquier lado. Ajustes entra en la barra porque ya no compite con cinco
 * módulos, y es donde quedaron cuentas, categorías, el tema y cerrar sesión.
 *
 * Se distinguen por **ícono, no por color** (sistema-de-diseno.md §4).
 */
export const destinos: Destino[] = [
  { ruta: '/', etiqueta: 'Inicio', Icono: House },
  { ruta: '/movimientos', etiqueta: 'Movimientos', Icono: List },
  { ruta: '/resumen', etiqueta: 'Resumen', Icono: ChartColumn },
  { ruta: '/ajustes', etiqueta: 'Ajustes', Icono: Settings },
]
