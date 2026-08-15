import { Route, Routes } from 'react-router'
import { Sesion } from '@/auth/Sesion.tsx'
import { Layout } from '@/layout/Layout.tsx'
import { EditarNota } from '@/paginas/EditarNota.tsx'
import { EnConstruccion } from '@/paginas/EnConstruccion.tsx'
import { Inicio } from '@/paginas/Inicio.tsx'
import { NoEncontrada } from '@/paginas/NoEncontrada.tsx'
import { Nota } from '@/paginas/Nota.tsx'
import { Notas } from '@/paginas/Notas.tsx'
import { Pomodoro } from '@/paginas/Pomodoro.tsx'
import { ProveedorPomodoro } from '@/pomodoro/Proveedor.tsx'

/**
 * `<Sesion>` queda por fuera de `<Routes>`: es la puerta de toda la app y no
 * una ruta. Por eso no hay `/login` y la URL en la que estabas se conserva.
 *
 * `<ProveedorPomodoro>` va por encima de las rutas y no en `/pomodoro`, porque
 * el timer tiene que seguir corriendo mientras se navega (RF-P6) y la home va a
 * mostrar su estado (RF-H3). Adentro de `<Sesion>` porque no hay nada que
 * temporizar en la pantalla de login.
 *
 * Los módulos que faltan siguen siendo rutas reales con un placeholder. Cada
 * etapa reemplaza un solo `element` de esta lista.
 */
const App = () => (
  <Sesion>
    <ProveedorPomodoro>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/notas" element={<Notas />} />
          {/* Tocar una nota la abre para leerla; editarla es un paso aparte, y
              por eso son dos rutas. `/notas/nueva` va antes que `/notas/:id`
              para leerse en orden, pero el que gana no es el primero:
              react-router prefiere el segmento estático al dinámico sin importar
              en qué orden estén. */}
          <Route path="/notas/nueva" element={<EditarNota />} />
          <Route path="/notas/:id" element={<Nota />} />
          <Route path="/notas/:id/editar" element={<EditarNota />} />
          <Route path="/finanzas" element={<EnConstruccion />} />
          <Route path="/tareas" element={<EnConstruccion />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </ProveedorPomodoro>
  </Sesion>
)

export default App
