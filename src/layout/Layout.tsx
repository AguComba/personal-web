import { Outlet } from 'react-router'
import { Flotante } from '@/pomodoro/Flotante.tsx'
import { IrAAjustes } from './IrAAjustes.tsx'
import { Navegacion } from './Navegacion.tsx'
import { Salir } from './Salir.tsx'

/**
 * El shell de la app: encabezado, contenido y navegación. Es una layout route,
 * así que las pantallas se montan en el `<Outlet />` y la barra no se vuelve a
 * montar al navegar — lo que importa desde la etapa 1, porque el timer del
 * pomodoro tiene que seguir corriendo mientras se navega (RF-P6).
 *
 * `<Flotante>` vive acá y no en `<Pomodoro>` por la misma razón: tiene que
 * verse en cualquier otro módulo, y se esconde solo cuando la ruta ya es
 * `/pomodoro`.
 *
 * Queda por dentro de `<Sesion>`: sin sesión no se llega hasta acá.
 */
export const Layout = () => (
  <div className="min-h-dvh bg-background text-foreground">
    {/* Encabezado — solo celular: en desktop la marca y el salir están en el
        rail. Sticky para que cerrar sesión no obligue a subir del todo. */}
    <header className="sticky top-0 z-10 flex items-center justify-between border-border border-b bg-card px-4 py-2 md:hidden">
      <p className="font-medium text-lg">personal</p>

      <div className="flex items-center">
        <IrAAjustes />
        <Salir />
      </div>
    </header>

    <Flotante />

    <Navegacion />

    {/* El padding inferior deja el contenido por encima de la barra fija del
        celular; en desktop se corre a la derecha del rail. */}
    <main className="px-4 py-6 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-6 md:pl-60">
      <Outlet />
    </main>
  </div>
)
