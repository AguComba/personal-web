import { Outlet } from 'react-router'
import { Aviso } from '@/components/Aviso.tsx'
import { Navegacion } from './Navegacion.tsx'

/**
 * El shell de la app: navegación y contenido. Es una layout route, así que las
 * pantallas se montan en el `<Outlet />` y la barra no se vuelve a montar al
 * navegar.
 *
 * **En celular no hay encabezado fijo.** Hasta la etapa 5 llevaba la marca, el
 * engranaje de ajustes y el botón de salir; con Ajustes en la barra inferior
 * (y salir adentro de Ajustes) lo único que le quedaba era repetir el título de
 * la pantalla, y en un celular esos 50px son una fila más de movimientos.
 *
 * Queda por dentro de `<Sesion>`: sin sesión no se llega hasta acá.
 */
export const Layout = () => (
  <div className="min-h-dvh bg-background text-foreground">
    <Navegacion />

    {/* El padding inferior deja el contenido por encima de la barra fija del
        celular; en desktop se corre a la derecha del rail. El superior respeta
        el notch cuando la PWA está instalada. */}
    <main className="px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] md:pt-8 md:pr-8 md:pb-8 md:pl-64">
      <Outlet />
    </main>

    <Aviso />
  </div>
)
