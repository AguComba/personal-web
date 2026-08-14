import { Route, Routes } from 'react-router'
import { Sesion } from '@/auth/Sesion.tsx'
import { useLogout } from '@/auth/sesion.ts'

const Home = () => {
  const logout = useLogout()

  return (
    <main className="grid min-h-dvh place-items-center gap-4 bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <p className="text-neutral-500 text-sm tracking-wide">personal-web</p>

      {/* Provisional: se va a la barra de navegación cuando haya una. */}
      <button
        type="button"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm disabled:opacity-50 dark:border-neutral-700"
      >
        Cerrar sesión
      </button>
    </main>
  )
}

const App = () => (
  <Sesion>
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  </Sesion>
)

export default App
