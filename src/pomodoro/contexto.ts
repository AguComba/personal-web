import { createContext, useContext } from 'react'
import type { Configuracion, Fase } from './pomodoro.ts'

/**
 * El pomodoro es la única excepción a "TanStack Query es el único estado
 * global" (stack.md §3): no hay datos de servidor que cachear, y el timer tiene
 * que seguir corriendo mientras se navega entre módulos (RF-P6) y poder mostrar
 * su estado en la home (RF-H3, etapa 5).
 *
 * Lo que se expone es el estado ya derivado, no el reducer: quien consume el
 * contexto no tiene por qué saber que adentro hay un `finEn`.
 */
export type ValorPomodoro = {
  configuracion: Configuracion
  fase: Fase
  /** El ciclo en curso, de 1 a `configuracion.repeticiones` (RF-P4). */
  ciclo: number
  corriendo: boolean
  /** Se completaron todas las repeticiones. */
  terminado: boolean
  /** Milisegundos que faltan en la fase actual. */
  restante: number
  /** Cuánto se lleva consumido de la fase actual, de 0 a 1. */
  progreso: number
  iniciar: () => void
  pausar: () => void
  reiniciar: () => void
  configurar: (configuracion: Configuracion) => void
}

/**
 * Si hay una sesión que mostrar: arrancada y sin terminar, aunque esté en pausa.
 *
 * Lo usan el widget flotante y la home (RF-H3), que muestran el estado solo
 * cuando existe: un rincón con "Foco 50:00" sin haber arrancado nada no dice
 * nada, y es lo mismo que ver la pantalla del pomodoro sin abrirla.
 */
export const enCurso = ({ corriendo, progreso, terminado }: ValorPomodoro) =>
  !terminado && (corriendo || progreso > 0)

const ContextoPomodoro = createContext<ValorPomodoro | null>(null)

export const usePomodoro = () => {
  const valor = useContext(ContextoPomodoro)

  if (!valor) throw new Error('usePomodoro() se usa adentro de <ProveedorPomodoro>.')

  return valor
}

export { ContextoPomodoro }
