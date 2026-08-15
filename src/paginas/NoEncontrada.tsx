import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'

/**
 * El 404 del lado del cliente. nginx nunca devuelve uno propio: el fallback de
 * SPA manda cualquier ruta al index.html, así que quien decide que una URL no
 * existe es react-router.
 */
export const NoEncontrada = () => (
  <div className="mx-auto max-w-2xl space-y-4">
    <div className="space-y-2">
      <h1 className="font-medium text-xl">Esta página no existe</h1>
      <p className="text-muted-foreground text-sm">
        La dirección a la que entraste no corresponde a ninguna pantalla de la app.
      </p>
    </div>

    <Button asChild>
      <Link to="/">Ir al inicio</Link>
    </Button>
  </div>
)
