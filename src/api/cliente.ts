/** Un error con el código HTTP a mano, para poder distinguir un 401 de un 429. */
export class ErrorApi extends Error {
  status: number
  reintentarEn?: number

  constructor(status: number, mensaje: string, reintentarEn?: number) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.status = status
    this.reintentarEn = reintentarEn
  }
}

/**
 * En producción el mismo proceso sirve el SPA y la API, y en dev el proxy de
 * Vite manda `/api` al backend: siempre es same-origin. Por eso no hace falta
 * CORS ni `credentials: 'include'` — el navegador adjunta la cookie de sesión
 * solo, y como es HttpOnly el front nunca la ve ni la maneja.
 */
export const pedir = async <T>(ruta: string, opciones?: RequestInit) => {
  let respuesta: Response

  try {
    respuesta = await fetch(`/api${ruta}`, {
      headers: { 'content-type': 'application/json' },
      ...opciones,
    })
  } catch {
    // fetch solo rechaza cuando no hubo respuesta: la Pi está apagada, reiniciando
    // o el dispositivo se salió de la tailnet. No es lo mismo que un error del backend.
    throw new ErrorApi(0, 'No se pudo conectar con el servidor')
  }

  const cuerpo = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    // El backend contesta { error } en todos los casos, y suma reintentarEn en el 429.
    // Si no hay cuerpo que leer, es que la respuesta no vino de él: en dev el proxy
    // de Vite contesta 500 cuando la Pi está caída, en vez de fallar el fetch.
    const generico =
      respuesta.status >= 500 ? 'El servidor no está respondiendo' : 'Error inesperado'

    throw new ErrorApi(respuesta.status, cuerpo?.error ?? generico, cuerpo?.reintentarEn)
  }

  return cuerpo as T
}
