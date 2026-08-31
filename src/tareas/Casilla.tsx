import { Check } from 'lucide-react'
import { cn } from '@/lib/utils.ts'
import { useGuardarTarea } from './consultas.ts'
import type { Tarea } from './tareas.ts'

/**
 * RF-T2: completar y revertir, que son la misma acción en los dos sentidos.
 *
 * Es un **botón de dos estados** (`aria-pressed`) y no un `<input
 * type="checkbox">`: el nativo no se puede dibujar de 44px sin escalarlo, y el
 * mínimo de área táctil vale para lo que más se toca de esta pantalla. Tampoco
 * es un `role="checkbox"` — acá no hay formulario que enviar: tocarlo dispara el
 * `PATCH` en el acto, que es un botón y no una casilla de un formulario.
 *
 * La mutación vive acá adentro y no en la pantalla: la casilla aparece en la
 * agenda, en el calendario y en el formulario, y en las tres hace exactamente lo
 * mismo. `useGuardarTarea` invalida `['tareas']` entera, así que la tarea salta
 * sola al montón que le toca.
 */
export const Casilla = ({ tarea }: { tarea: Tarea }) => {
  const guardar = useGuardarTarea()
  const completada = tarea.completadaEn !== null

  return (
    <button
      type="button"
      aria-pressed={completada}
      aria-label={completada ? `Reabrir ${tarea.titulo}` : `Completar ${tarea.titulo}`}
      disabled={guardar.isPending}
      onClick={() => guardar.mutate({ id: tarea.id, completada: !completada })}
      className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
    >
      <span
        className={cn(
          'flex size-5 items-center justify-center rounded-full border-2 transition-colors',
          completada
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-input hover:border-foreground',
        )}
      >
        {completada && <Check className="size-3" strokeWidth={3} aria-hidden />}
      </span>
    </button>
  )
}
