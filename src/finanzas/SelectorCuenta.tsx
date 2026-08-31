import { Check } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils.ts'
import type { Cuenta } from './finanzas.ts'

/**
 * La cuenta de la carga rápida (RF-F2). Es una línea, no un campo: la cuenta se
 * acierta sola casi siempre —el backend ofrece la del último movimiento— y
 * ponerla como un selector más le daría el mismo peso visual que al monto, que
 * es lo único que se escribe.
 *
 * Cambiarla despliega la lista **en el lugar**, sin diálogo. Es el mismo
 * criterio que el borrado de una nota: un menú de tres opciones no justifica
 * traer `@radix-ui/react-dialog` (stack.md §7).
 */
export const SelectorCuenta = ({
  cuentas,
  elegida,
  onElegir,
}: {
  cuentas: Cuenta[]
  elegida: number | null
  onElegir: (id: number) => void
}) => {
  const [abierto, setAbierto] = useState(false)

  const actual = cuentas.find(({ id }) => id === elegida)

  if (cuentas.length === 0) return null

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="text-foreground">{actual?.nombre ?? 'Elegí una cuenta'}</span>
        <span aria-hidden>·</span>
        {abierto ? 'listo' : 'cambiar'}
      </button>

      {abierto && (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {cuentas.map(({ id, nombre }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => {
                  onElegir(id)
                  setAbierto(false)
                }}
                aria-pressed={id === elegida}
                className={cn(
                  'flex min-h-11 w-full items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 text-left text-sm transition-colors',
                  'hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  id === elegida && 'bg-accent',
                )}
              >
                <span className="truncate">{nombre}</span>
                {/* El elegido lleva tilde y no solo fondo: el criterio D2 no
                    deja distinguir un estado únicamente por color. */}
                {id === elegida && <Check className="size-4 shrink-0" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
