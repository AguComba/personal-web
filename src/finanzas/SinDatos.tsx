import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { useSembrar } from './consultas.ts'

/**
 * La base arranca vacía y sin cuentas la carga rápida no puede hacer nada. Un
 * botón que crea el set típico saca de acá en un tap; crear diez categorías a
 * mano antes de poder anotar el primer gasto sería el peor primer minuto
 * posible.
 */
export const SinDatos = () => {
  const sembrar = useSembrar()

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="space-y-1">
        <h2 className="font-medium">Todavía no hay cuentas ni categorías</h2>
        <p className="text-muted-foreground text-sm">
          Empezá con las típicas —Efectivo, Débito y Tarjeta, más diez categorías— y después editá
          lo que no te sirva.
        </p>
      </div>

      <Button type="button" onClick={() => sembrar.mutate()} disabled={sembrar.isPending}>
        {sembrar.isPending ? 'Creando…' : 'Crear las típicas'}
      </Button>

      {sembrar.isError && (
        <p role="alert" className="text-destructive text-sm">
          {sembrar.error.message}
        </p>
      )}

      <p className="text-muted-foreground text-sm">
        O{' '}
        <Link to="/ajustes" className="underline underline-offset-4">
          creá las tuyas
        </Link>{' '}
        una por una.
      </p>
    </div>
  )
}
