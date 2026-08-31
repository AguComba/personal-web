import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { AbmCategorias } from '@/finanzas/AbmCategorias.tsx'
import { AbmCuentas } from '@/finanzas/AbmCuentas.tsx'

/**
 * RF-F3. Las dos listas en una sola pantalla y no en dos: se tocan poco y casi
 * siempre juntas —al empezar, y cuando aparece un gasto que no encaja en
 * ninguna categoría—, así que separarlas sería un nivel de navegación de más.
 */
export const AjustesFinanzas = () => (
  <div className="mx-auto max-w-2xl space-y-6">
    <div className="space-y-2">
      <Link
        to="/finanzas"
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Finanzas
      </Link>

      <h1 className="font-medium text-xl">Cuentas y categorías</h1>
    </div>

    <AbmCuentas />
    <AbmCategorias />
  </div>
)
