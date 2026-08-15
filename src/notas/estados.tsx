import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'

// Los estados de carga de una nota, compartidos por las dos pantallas que la
// abren: la de lectura y la de edición.

export const Cargando = () => (
  <p className="mx-auto max-w-2xl text-muted-foreground text-sm">Cargando…</p>
)

/**
 * Que la Pi no conteste no es lo mismo que una nota que no existe, y el mensaje
 * lo distingue solo: `pedir()` ya devuelve el texto del backend o el de "no se
 * pudo conectar". Lo único que hay que ofrecer son las dos salidas.
 */
export const ErrorDeCarga = ({
  mensaje,
  onReintentar,
}: {
  mensaje: string
  onReintentar: () => void
}) => (
  <div className="mx-auto max-w-2xl space-y-3">
    <p className="text-sm">{mensaje}</p>

    <div className="flex gap-2">
      <Button type="button" variant="outline" onClick={onReintentar}>
        Reintentar
      </Button>
      <Button asChild variant="ghost">
        <Link to="/notas">Volver</Link>
      </Button>
    </div>
  </div>
)
