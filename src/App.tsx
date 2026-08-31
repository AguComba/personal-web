import { Route, Routes } from 'react-router'
import { Sesion } from '@/auth/Sesion.tsx'
import { Layout } from '@/layout/Layout.tsx'
import { AjustesFinanzas } from '@/paginas/AjustesFinanzas.tsx'
import { CalendarioTareas } from '@/paginas/CalendarioTareas.tsx'
import { EditarMovimiento } from '@/paginas/EditarMovimiento.tsx'
import { EditarNota } from '@/paginas/EditarNota.tsx'
import { EditarTarea } from '@/paginas/EditarTarea.tsx'
import { Finanzas } from '@/paginas/Finanzas.tsx'
import { Inicio } from '@/paginas/Inicio.tsx'
import { Movimientos } from '@/paginas/Movimientos.tsx'
import { NoEncontrada } from '@/paginas/NoEncontrada.tsx'
import { Nota } from '@/paginas/Nota.tsx'
import { Notas } from '@/paginas/Notas.tsx'
import { Pomodoro } from '@/paginas/Pomodoro.tsx'
import { Resumen } from '@/paginas/Resumen.tsx'
import { Tareas } from '@/paginas/Tareas.tsx'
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
 * Con la etapa 4 los cuatro módulos son pantallas de verdad y no queda ningún
 * placeholder: lo único que falta es la home, que es la etapa 5 (HU-H1 a H5).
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
          {/* `/finanzas` **es** la carga rápida, no un menú que lleve a ella:
              es lo que se hace veinte veces por semana y la barra inferior ya la
              deja a un tap (RF-F2, P4). El resto del módulo cuelga de ahí.
              `/nuevo` va antes que `/:id` para leerse en orden; el que gana no
              es el primero, react-router prefiere el segmento estático. */}
          <Route path="/finanzas" element={<Finanzas />} />
          <Route path="/finanzas/movimientos" element={<Movimientos />} />
          <Route path="/finanzas/movimientos/nuevo" element={<EditarMovimiento />} />
          <Route path="/finanzas/movimientos/:id" element={<EditarMovimiento />} />
          <Route path="/finanzas/resumen" element={<Resumen />} />
          <Route path="/finanzas/ajustes" element={<AjustesFinanzas />} />
          {/* `/tareas` **es** la agenda de RF-T3, no un menú: lo que uno
              viene a hacer es ver qué falta y anotar algo. El calendario se
              mira una vez por semana y se banca estar a un tap. `/nueva` va
              antes que `/:id` para leerse en orden; el que gana no es el
              primero, react-router prefiere el segmento estático. */}
          <Route path="/tareas" element={<Tareas />} />
          <Route path="/tareas/calendario" element={<CalendarioTareas />} />
          <Route path="/tareas/nueva" element={<EditarTarea />} />
          <Route path="/tareas/:id" element={<EditarTarea />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </ProveedorPomodoro>
  </Sesion>
)

export default App
