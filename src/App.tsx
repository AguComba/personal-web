import { Route, Routes } from 'react-router'
import { Sesion } from '@/auth/Sesion.tsx'
import { useLogout } from '@/auth/sesion.ts'

const Home = () => {
  const logout = useLogout()

  return (
    <main className="grid min-h-dvh place-items-center gap-4 bg-background text-foreground">
      <p className="text-muted-foreground text-sm tracking-wide">personal-web</p>

      {/* Provisional: se va a la barra de navegación cuando haya una. */}
      <button
        type="button"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        className="min-h-11 rounded-md border border-input px-3 py-2 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50"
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
