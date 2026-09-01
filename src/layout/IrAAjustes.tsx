import { Settings } from 'lucide-react'
import { NavLink } from 'react-router'
import { cn } from '@/lib/utils.ts'

/**
 * La entrada a los ajustes: el tema (RF-X4) y el export (RF-X3).
 *
 * Está al lado de "Cerrar sesión" —en el encabezado en celular, al pie del rail
 * en desktop— y no en la barra de navegación: son dos cosas que se tocan una
 * vez cada tanto, y la barra es para los cinco destinos de todos los días.
 */
export const IrAAjustes = () => (
  <NavLink
    to="/ajustes"
    aria-label="Ajustes"
    className={({ isActive }) =>
      cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 font-medium text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full md:justify-start',
        isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
      )
    }
  >
    <Settings className="size-4" aria-hidden />
    <span className="hidden md:inline">Ajustes</span>
  </NavLink>
)
