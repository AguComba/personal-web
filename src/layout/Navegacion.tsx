import { NavLink } from 'react-router'
import { cn } from '@/lib/utils.ts'
import { destinos } from './destinos.ts'

// Activo en `primary`, inactivo en `muted-foreground`. El fondo del hover es
// `accent` (que en shadcn NO es el color de marca). Ningún `dark:`: los tokens
// ya cambian solos.
const estado = (activo: boolean) =>
  activo ? 'text-primary' : 'text-muted-foreground hover:text-foreground'

/**
 * La navegación de la app, en dos formas según el ancho:
 *
 * - **Celular:** barra inferior fija. Va abajo y no arriba porque P4 pide toda
 *   acción frecuente en ≤ 2 taps y ahí es donde llega el pulgar.
 * - **Desktop (`md:`):** rail lateral izquierdo, con la marca arriba.
 *
 * `NavLink` pone `aria-current="page"` solo en el activo, así que el estado no
 * depende únicamente del color (criterio D2 del sistema de diseño). En el rail,
 * además, el activo lleva fondo.
 *
 * `end` solo en la home: sin eso quedaría activa en toda ruta. Movimientos
 * tiene que seguir activo en `/movimientos/7`.
 */
export const Navegacion = () => (
  <>
    {/* Barra inferior — solo celular */}
    <nav
      aria-label="Navegación principal"
      // El padding de safe-area es lo que evita que el indicador del iPhone
      // quede encima de los ítems (index.html ya trae viewport-fit=cover).
      className="fixed inset-x-0 bottom-0 z-20 flex border-border border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {destinos.map(({ ruta, etiqueta, Icono }) => (
        <NavLink
          key={ruta}
          to={ruta}
          end={ruta === '/'}
          className={({ isActive }) =>
            cn(
              'flex min-h-11 flex-1 flex-col items-center justify-center gap-1 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
              estado(isActive),
            )
          }
        >
          <Icono className="size-5" aria-hidden />
          {etiqueta}
        </NavLink>
      ))}
    </nav>

    {/* Rail lateral — solo desktop */}
    <div className="fixed inset-y-0 left-0 hidden w-56 flex-col border-border border-r bg-card p-3 md:flex">
      <p className="px-3 py-4 font-medium text-lg">Finanzas</p>

      <nav aria-label="Navegación principal" className="flex flex-col gap-1">
        {destinos.map(({ ruta, etiqueta, Icono }) => (
          <NavLink
            key={ruta}
            to={ruta}
            end={ruta === '/'}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive ? 'bg-accent font-medium text-primary' : estado(false),
              )
            }
          >
            <Icono className="size-5" aria-hidden />
            {etiqueta}
          </NavLink>
        ))}
      </nav>
    </div>
  </>
)
