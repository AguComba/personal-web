import { Route, Routes } from 'react-router'

const Home = () => (
  <main className="grid min-h-dvh place-items-center bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
    <p className="text-sm tracking-wide text-neutral-500">personal-web</p>
  </main>
)

const App = () => (
  <Routes>
    <Route path="/" element={<Home />} />
  </Routes>
)

export default App
