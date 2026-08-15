import { cn } from '@/lib/utils.ts'
import { usePomodoro } from './contexto.ts'
import { type Fase, formatear } from './pomodoro.ts'

// Los mapas se escriben enteros, como `fondoDeColor`: Tailwind busca las clases
// como texto en el fuente y un `stroke-${fase}` armado en runtime no genera
// ninguna regla.
const trazoDeFase: Record<Fase, string> = {
  foco: 'stroke-foco',
  descanso: 'stroke-descanso',
}

const textoDeFase: Record<Fase, string> = {
  foco: 'text-foco',
  descanso: 'text-descanso',
}

const nombreDeFase: Record<Fase, string> = {
  foco: 'Foco',
  descanso: 'Descanso',
}

const RADIO = 45
const VUELTA = 2 * Math.PI * RADIO

/**
 * RF-P4: el tiempo restante y el ciclo en curso.
 *
 * El anillo se vacía a medida que pasa la fase, pero es redundante a propósito:
 * el estado también está escrito con todas las letras. Nada acá depende de ver
 * un color (criterio D2 del sistema de diseño).
 */
export const Reloj = () => {
  const { ciclo, configuracion, corriendo, fase, progreso, restante, terminado } = usePomodoro()

  const encabezado = terminado
    ? 'Sesión completa'
    : `${nombreDeFase[fase]}${corriendo ? '' : ' en pausa'}`

  return (
    <div className="relative grid size-64 place-items-center" role="timer">
      {/* El giro pone el arranque del arco a las 12 en vez de a las 3. */}
      <svg viewBox="0 0 100 100" className="-rotate-90 absolute size-full" aria-hidden="true">
        <circle cx="50" cy="50" r={RADIO} fill="none" strokeWidth="4" className="stroke-muted" />
        <circle
          cx="50"
          cy="50"
          r={RADIO}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={VUELTA}
          strokeDashoffset={VUELTA * progreso}
          className={trazoDeFase[fase]}
        />
      </svg>

      <div className="flex flex-col items-center gap-1">
        <p className={cn('font-medium text-sm', textoDeFase[fase])}>{encabezado}</p>

        {/* La única cifra de display de la app: ver sistema-de-diseno.md §4. */}
        <p className="font-medium text-6xl tabular-nums">{formatear(restante)}</p>

        <p className="text-muted-foreground text-sm">
          Ciclo {ciclo} de {configuracion.repeticiones}
        </p>
      </div>
    </div>
  )
}
