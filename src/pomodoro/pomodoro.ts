import { z } from 'zod'

/**
 * El dominio del pomodoro: los tipos, los esquemas con los que se lee lo
 * guardado y el reducer. Todo acá es puro y no toca React, `localStorage` ni el
 * reloj del sistema — el instante llega siempre como dato en la acción.
 *
 * El módulo es exclusivamente de cliente (alcance §5.4): no hay entidad en la
 * base ni endpoint que lo respalde.
 */

/**
 * Dos fases y no tres: el "descanso largo" no existe en el alcance (§5.4) y
 * RF-P1 configura una sola duración de descanso.
 */
const faseSchema = z.enum(['foco', 'descanso'])

export type Fase = z.infer<typeof faseSchema>

/** Los límites de RF-P1. Los minutos y las repeticiones se validan una sola vez
 * acá: de esta tabla salen tanto el esquema Zod como las reglas del formulario. */
export const LIMITES = {
  foco: { min: 1, max: 120 },
  descanso: { min: 1, max: 60 },
  repeticiones: { min: 1, max: 12 },
} as const

const entero = ({ min, max }: { min: number; max: number }) => z.number().int().min(min).max(max)

export const configuracionSchema = z.object({
  /** Minutos de foco. */
  foco: entero(LIMITES.foco),
  /** Minutos de descanso. */
  descanso: entero(LIMITES.descanso),
  /** Cuántos focos tiene la sesión. */
  repeticiones: entero(LIMITES.repeticiones),
})

export type Configuracion = z.infer<typeof configuracionSchema>

export const CONFIGURACION_POR_DEFECTO: Configuracion = { foco: 50, descanso: 10, repeticiones: 4 }

/**
 * Cómo se nombra y cómo se pinta cada fase. Vive en el dominio y no en un
 * componente porque lo usan tres —el reloj grande, el widget flotante y la
 * home (RF-H3)— y hasta la etapa 5 estaba copiado en dos.
 *
 * Las clases se escriben enteras, como `fondoDeColor`: Tailwind las busca como
 * texto en el fuente y un `text-${fase}` armado en runtime no genera regla.
 */
export const NOMBRE_DE_FASE: Record<Fase, string> = {
  foco: 'Foco',
  descanso: 'Descanso',
}

export const TEXTO_DE_FASE: Record<Fase, string> = {
  foco: 'text-foco',
  descanso: 'text-descanso',
}

/**
 * Mientras corre, el reloj guarda **el instante en que termina la fase**, no
 * los milisegundos que faltan.
 *
 * Es la decisión que sostiene RF-P6 y la que evita el bug clásico del timer que
 * se atrasa: el tiempo restante se calcula contra el reloj del sistema en vez de
 * irse descontando de a un segundo, así que un refresh o un tab congelado en
 * segundo plano no le hacen nada. El intervalo solo redibuja; no cuenta.
 */
const relojSchema = z.discriminatedUnion('corriendo', [
  z.object({ corriendo: z.literal(true), finEn: z.number() }),
  z.object({ corriendo: z.literal(false), restante: z.number().min(0) }),
])

const estadoSchema = z.object({
  fase: faseSchema,
  /** El ciclo en curso, de 1 a `repeticiones` (RF-P4). */
  ciclo: z.number().int().min(1),
  reloj: relojSchema,
  /** Se completaron todas las repeticiones y no queda nada por correr. */
  terminado: z.boolean(),
})

export type Estado = z.infer<typeof estadoSchema>

/** Lo que se persiste entero en `localStorage` y lo que recibe el reducer. */
export const pomodoroSchema = z.object({
  configuracion: configuracionSchema,
  estado: estadoSchema,
})

export type Pomodoro = z.infer<typeof pomodoroSchema>

const MINUTO = 60_000

export const duracionDeFase = (fase: Fase, { foco, descanso }: Configuracion) =>
  (fase === 'foco' ? foco : descanso) * MINUTO

/** Una sesión sin arrancar: el primer foco, pausado y entero. */
export const estadoInicial = (configuracion: Configuracion): Estado => ({
  fase: 'foco',
  ciclo: 1,
  reloj: { corriendo: false, restante: duracionDeFase('foco', configuracion) },
  terminado: false,
})

export const restanteDe = ({ reloj }: Estado, ahora: number) =>
  reloj.corriendo ? Math.max(0, reloj.finEn - ahora) : reloj.restante

/** `mm:ss`. Redondea para arriba, así arranca en `25:00` y recién marca `00:00`
 * cuando no queda nada. */
export const formatear = (restante: number) => {
  const segundos = Math.ceil(restante / 1000)
  const minutos = Math.floor(segundos / 60)

  return `${String(minutos).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`
}

export type Accion =
  | { tipo: 'iniciar'; ahora: number }
  | { tipo: 'pausar'; ahora: number }
  | { tipo: 'avanzar'; ahora: number; finEn: number }
  | { tipo: 'reiniciar' }
  | { tipo: 'configurar'; configuracion: Configuracion }

/**
 * RF-P3: el foco encadena al descanso y el descanso al foco siguiente, hasta
 * completar las repeticiones.
 *
 * El último foco cierra la sesión y no lleva descanso: un descanso que no
 * termina en otro foco no es un descanso, es el final. Por eso `repeticiones`
 * se lee como "cuántos focos", que es lo que se configura.
 */
const avanzar = (estado: Estado, configuracion: Configuracion, ahora: number): Estado => {
  if (estado.fase === 'foco' && estado.ciclo >= configuracion.repeticiones) {
    return { ...estado, reloj: { corriendo: false, restante: 0 }, terminado: true }
  }

  const fase: Fase = estado.fase === 'foco' ? 'descanso' : 'foco'

  return {
    fase,
    ciclo: estado.fase === 'descanso' ? estado.ciclo + 1 : estado.ciclo,
    // La fase nueva arranca ahora y no en el `finEn` de la anterior: si el
    // navegador tuvo el tab congelado media hora, no se reconstruyen los ciclos
    // que "habrían pasado" dormidos. Se sigue desde que volviste.
    reloj: { corriendo: true, finEn: ahora + duracionDeFase(fase, configuracion) },
    terminado: false,
  }
}

export const reducir = (pomodoro: Pomodoro, accion: Accion): Pomodoro => {
  const { configuracion, estado } = pomodoro

  switch (accion.tipo) {
    case 'iniciar': {
      // Iniciar con la sesión terminada empieza una nueva, que es lo que se
      // espera del único botón que queda a mano cuando no hay nada corriendo.
      const base = estado.terminado ? estadoInicial(configuracion) : estado
      if (base.reloj.corriendo) return pomodoro

      const reloj = { corriendo: true, finEn: accion.ahora + base.reloj.restante } as const

      return { configuracion, estado: { ...base, reloj } }
    }

    case 'pausar': {
      if (!estado.reloj.corriendo) return pomodoro

      const restante = Math.max(0, estado.reloj.finEn - accion.ahora)

      return { configuracion, estado: { ...estado, reloj: { corriendo: false, restante } } }
    }

    case 'avanzar': {
      // Un aviso de fin que no coincide con la fase que está corriendo se
      // descarta. Sin esto la sesión se saltearía una fase cada vez que el
      // efecto que lo dispara corre dos veces, que es justo lo que hace
      // StrictMode en desarrollo al montar.
      if (!estado.reloj.corriendo || estado.reloj.finEn !== accion.finEn) return pomodoro

      return { configuracion, estado: avanzar(estado, configuracion, accion.ahora) }
    }

    case 'reiniciar':
      return { configuracion, estado: estadoInicial(configuracion) }

    // Cambiar las duraciones vuelve la sesión al primer foco: dejar corriendo
    // una fase de 25 minutos contra una configuración que ahora dice 15 sería
    // un estado que no se puede mostrar sin mentir.
    case 'configurar':
      return { configuracion: accion.configuracion, estado: estadoInicial(accion.configuracion) }
  }
}
