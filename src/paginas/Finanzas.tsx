import { ArrowRight, PieChart, Settings } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { CargaRapida } from '@/finanzas/CargaRapida.tsx'
import { useRapido, useSembrar } from '@/finanzas/consultas.ts'
import { Cargando, ErrorDeCarga } from '@/finanzas/estados.tsx'
import type { Rapido } from '@/finanzas/finanzas.ts'

/**
 * El home del módulo **es la carga rápida** (RF-F2), no un tablero con un botón
 * que lleve a ella.
 *
 * Con la barra inferior, `/finanzas` está a un tap desde cualquier pantalla. Si
 * acá hubiera un menú, la acción que se hace veinte veces por semana costaría un
 * tap más, para siempre; el resumen, que se mira una vez por mes, se banca estar
 * a dos. Es lo que decide P4.
 */
export const Finanzas = () => {
  const rapido = useRapido()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-medium text-xl">Finanzas</h1>

        <Button asChild variant="ghost" size="icon" aria-label="Cuentas y categorías">
          <Link to="/finanzas/ajustes">
            <Settings aria-hidden />
          </Link>
        </Button>
      </div>

      {rapido.isPending && <Cargando />}

      {rapido.error && (
        <ErrorDeCarga mensaje={rapido.error.message} onReintentar={() => rapido.refetch()} />
      )}

      {rapido.data &&
        (rapido.data.cuentas.length === 0 ? (
          <SinDatos />
        ) : (
          <>
            <CargaRapida rapido={rapido.data} />
            <Atajos rapido={rapido.data} />
          </>
        ))}
    </div>
  )
}

/**
 * La base arranca vacía y sin cuentas la carga rápida no puede hacer nada. Un
 * botón que crea el set típico saca de acá en un tap; crear diez categorías a
 * mano antes de poder anotar el primer gasto sería el peor primer minuto
 * posible.
 */
const SinDatos = () => {
  const sembrar = useSembrar()

  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4">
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
        <Link to="/finanzas/ajustes" className="underline underline-offset-4">
          creá las tuyas
        </Link>{' '}
        una por una.
      </p>
    </div>
  )
}

/** Las otras tres pantallas del módulo, al pie y sin quitarle lugar al monto. */
const Atajos = ({ rapido }: { rapido: Rapido }) => (
  <div className="flex flex-col gap-1 border-border border-t pt-2">
    <Atajo to="/finanzas/movimientos" icono={<ArrowRight aria-hidden />}>
      Ver los movimientos del mes
    </Atajo>
    <Atajo to="/finanzas/resumen" icono={<PieChart aria-hidden />}>
      Resumen y comparativa
    </Atajo>

    {rapido.categorias.length === 0 && (
      <p className="px-2 py-1 text-muted-foreground text-sm">
        No hay categorías de egreso todavía.{' '}
        <Link to="/finanzas/ajustes" className="underline underline-offset-4">
          Creá una
        </Link>
        .
      </p>
    )}
  </div>
)

const Atajo = ({
  to,
  icono,
  children,
}: {
  to: string
  icono: React.ReactNode
  children: React.ReactNode
}) => (
  <Link
    to={to}
    className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
  >
    {icono}
    {children}
  </Link>
)
