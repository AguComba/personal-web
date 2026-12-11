import { Check, Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils.ts'

/**
 * Si el movimiento es un gasto o un reintegro de esa categoría: plata que vuelve
 * por algo que pagué, como el karting que adelanté entero y me devolvieron en
 * parte. Un reintegro suma y resta del total de la categoría, en vez de inflar
 * los ingresos y los egresos a la vez.
 *
 * **En la carga rápida es un botón que se prende, no una pregunta.** Casi todo
 * lo que se carga ahí es gasto: dos opciones del mismo peso le sumarían una
 * decisión a cada carga. Se prende para el reintegro de vez en cuando y la
 * carga rápida lo apaga sola después de guardar, para que el gasto siguiente no
 * salga como reintegro sin querer.
 *
 * Estado marcado con `aria-pressed`, tilde y fondo: no depende solo del color
 * (criterio D2 del sistema de diseño).
 */
export const MarcaReintegro = ({
  activo,
  onCambiar,
}: {
  activo: boolean
  onCambiar: (activo: boolean) => void
}) => (
  <button
    type="button"
    aria-pressed={activo}
    onClick={() => onCambiar(!activo)}
    className={cn(
      'inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      activo
        ? 'bg-accent text-foreground'
        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
    )}
  >
    {activo ? (
      <Check className="size-4 shrink-0" aria-hidden />
    ) : (
      <Undo2 className="size-4 shrink-0" aria-hidden />
    )}
    {activo ? 'Es un reintegro' : 'Reintegro'}
  </button>
)

/**
 * La misma elección en el formulario completo, donde sí son dos opciones del
 * mismo peso: ahí se edita un movimiento ya cargado y lo que importa es ver qué
 * es, no ahorrar un tap.
 */
export const GastoOReintegro = ({
  reintegro,
  onCambiar,
}: {
  reintegro: boolean
  onCambiar: (reintegro: boolean) => void
}) => (
  <Opciones
    valor={reintegro}
    onCambiar={onCambiar}
    opciones={[
      { valor: false, etiqueta: 'Gasto' },
      { valor: true, etiqueta: 'Reintegro' },
    ]}
  />
)

/**
 * Opciones del mismo peso, una sola elegida. Es el control de tres opciones del
 * tema de `/ajustes`, y el que eligen gasto o reintegro y el modo de un
 * movimiento de ahorro.
 */
export const Opciones = <T,>({
  valor,
  onCambiar,
  opciones,
}: {
  valor: T
  onCambiar: (valor: T) => void
  opciones: { valor: T; etiqueta: string }[]
}) => (
  <div className="flex gap-2">
    {opciones.map((opcion) => (
      <button
        key={opcion.etiqueta}
        type="button"
        aria-pressed={valor === opcion.valor}
        onClick={() => onCambiar(opcion.valor)}
        className={cn(
          'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          valor === opcion.valor
            ? 'border-primary bg-accent font-medium text-foreground'
            : 'border-input text-muted-foreground hover:bg-accent hover:text-foreground',
        )}
      >
        {opcion.etiqueta}
      </button>
    ))}
  </div>
)
