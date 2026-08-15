import {
  CONFIGURACION_POR_DEFECTO,
  estadoInicial,
  type Pomodoro,
  pomodoroSchema,
} from './pomodoro.ts'

/**
 * RF-P6: la configuración y el estado del timer viven en `localStorage`.
 *
 * Se guarda el objeto entero —configuración y estado juntos— porque es lo mismo
 * que maneja el reducer: no hay dos claves que puedan quedar desfasadas entre sí.
 */
const CLAVE = 'pomodoro'

const inicial = (): Pomodoro => ({
  configuracion: CONFIGURACION_POR_DEFECTO,
  estado: estadoInicial(CONFIGURACION_POR_DEFECTO),
})

/**
 * Lo guardado se valida con Zod en vez de confiar en el `JSON.parse`: lo
 * escribió una versión anterior de esta misma app, y una forma vieja o a medias
 * reventaría el timer en el arranque, cuando ya no hay dónde mostrar el error.
 * Si no parsea, se empieza de cero.
 */
export const leerPomodoro = (): Pomodoro => {
  try {
    const guardado = localStorage.getItem(CLAVE)
    if (!guardado) return inicial()

    const leido = pomodoroSchema.safeParse(JSON.parse(guardado))

    return leido.success ? leido.data : inicial()
  } catch {
    return inicial()
  }
}

export const guardarPomodoro = (pomodoro: Pomodoro) => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(pomodoro))
  } catch {
    // Sin espacio o con el almacenamiento bloqueado por el navegador. El timer
    // sigue corriendo en memoria y solo se pierde el refresh: no hay nada que
    // avisar ni nada que el usuario pueda hacer al respecto.
  }
}
