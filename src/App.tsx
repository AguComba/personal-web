import { Navigate, Route, Routes, useLocation } from 'react-router'
import { Sesion } from '@/auth/Sesion.tsx'
import { Layout } from '@/layout/Layout.tsx'
import { Ajustes } from '@/paginas/Ajustes.tsx'
import { EditarMovimiento } from '@/paginas/EditarMovimiento.tsx'
import { Inicio } from '@/paginas/Inicio.tsx'
import { Movimientos } from '@/paginas/Movimientos.tsx'
import { NoEncontrada } from '@/paginas/NoEncontrada.tsx'
import { Resumen } from '@/paginas/Resumen.tsx'

/**
 * `<Sesion>` queda por fuera de `<Routes>`: es la puerta de toda la app y no
 * una ruta. Por eso no hay `/login` y la URL en la que estabas se conserva.
 *
 * Desde la etapa 6 la app es solo finanzas y sus pantallas cuelgan de la raíz.
 * `/` es el tablero con la carga rápida arriba: lo que se hace veinte veces por
 * semana sigue a cero taps al abrir (RF-F2, P4).
 *
 * `/movimientos/nuevo` va antes que `/movimientos/:id` para leerse en orden; el
 * que gana no es el primero, react-router prefiere el segmento estático.
 */
const App = () => (
  <Sesion>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/movimientos" element={<Movimientos />} />
        <Route path="/movimientos/nuevo" element={<EditarMovimiento />} />
        <Route path="/movimientos/:id" element={<EditarMovimiento />} />
        <Route path="/resumen" element={<Resumen />} />
        <Route path="/ajustes" element={<Ajustes />} />
        {/* Las rutas de antes de la etapa 6, para no romper lo que quedó
            guardado en la PWA o en el historial del navegador. */}
        <Route path="/finanzas/*" element={<RedirigirFinanzas />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  </Sesion>
)

/**
 * `/finanzas/x` → `/x`, conservando la query (`?mes=`). `/finanzas` sola era la
 * carga rápida, que ahora es la home, y `/finanzas/ajustes` se juntó con
 * `/ajustes`, así que el recorte de prefijo alcanza para todas.
 */
const RedirigirFinanzas = () => {
  const { pathname, search } = useLocation()
  const destino = pathname.replace(/^\/finanzas/, '') || '/'

  return <Navigate to={`${destino}${search}`} replace />
}

export default App
