import { Route, Routes } from 'react-router'
import { Sesion } from '@/auth/Sesion.tsx'
import { Layout } from '@/layout/Layout.tsx'
import { EnConstruccion } from '@/paginas/EnConstruccion.tsx'
import { Inicio } from '@/paginas/Inicio.tsx'
import { NoEncontrada } from '@/paginas/NoEncontrada.tsx'

/**
 * `<Sesion>` queda por fuera de `<Routes>`: es la puerta de toda la app y no
 * una ruta. Por eso no hay `/login` y la URL en la que estabas se conserva.
 *
 * Los cuatro módulos ya son rutas reales con un placeholder. Cada etapa
 * reemplaza un solo `element` de esta lista.
 */
const App = () => (
  <Sesion>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/pomodoro" element={<EnConstruccion />} />
        <Route path="/notas" element={<EnConstruccion />} />
        <Route path="/finanzas" element={<EnConstruccion />} />
        <Route path="/tareas" element={<EnConstruccion />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  </Sesion>
)

export default App
