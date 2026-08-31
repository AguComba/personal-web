import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'

// Los estados de carga del módulo, compartidos por sus cinco pantallas.
// Calcado de `src/notas/estados.tsx`; lo único que cambia es a dónde vuelve.

export const Cargando = () => <p className="text-muted-foreground text-sm">Cargando…</p>

/**
 * Que la Pi no conteste no es lo mismo que un movimiento que no existe, y el
 * mensaje lo distingue solo: `pedir()` ya devuelve el texto del backend o el de
 * "no se pudo conectar". Lo único que hay que ofrecer son las dos salidas.
 */
export const ErrorDeCarga = ({
  mensaje,
  onReintentar,
}: {
  mensaje: string
  onReintentar: () => void
}) => (
  <div className="space-y-3">
    <p className="text-sm">{mensaje}</p>

    <div className="flex gap-2">
      <Button type="button" variant="outline" onClick={onReintentar}>
        Reintentar
      </Button>
      <Button asChild variant="ghost">
        <Link to="/finanzas">Volver</Link>
      </Button>
    </div>
  </div>
)
