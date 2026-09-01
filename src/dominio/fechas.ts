import { TZDate } from '@date-fns/tz'
import { format, isSameYear, parse } from 'date-fns'
import { es } from 'date-fns/locale'

// Las **fechas civiles** (`YYYY-MM-DD`) del proyecto: no son instantes. Un gasto
// pasó el 15 de agosto y una tarea vence ese día entero, no a las 03:00 UTC del
// 16. Es el mismo formato que devuelve un `<input type="date">` y el mismo que
// guarda la base, así que entre el campo y la API no hay ninguna conversión.
//
// Vive en `dominio/` y no adentro de un módulo porque finanzas y tareas cortan
// por mes con las mismas funciones. Entró con finanzas (etapa 3) y subió acá al
// llegar tareas (etapa 4), que si no tendría que importar del módulo de al lado.
//
// La trampa que estas funciones evitan es `new Date('2026-08-15')`, que es
// medianoche **UTC** y en Córdoba se formatea como el 14. Una fecha civil se
// parsea con `parse`, que la lee en local y no mueve nada; `TZDate` se reserva
// para lo que sí es un instante: qué día es hoy.

/** RNF-D2: la zona es fija y no sale de la configuración del dispositivo. */
const ZONA = 'America/Argentina/Cordoba'

const deTexto = (fecha: string) => parse(fecha, 'yyyy-MM-dd', new Date())

const mesDeTexto = (mes: string) => parse(mes, 'yyyy-MM', new Date())

/** Hoy en Córdoba, en el formato que espera un `<input type="date">`. */
export const hoy = () => format(TZDate.tz(ZONA), 'yyyy-MM-dd')

/** El mes en curso en Córdoba, `YYYY-MM`. */
export const mesActual = () => format(TZDate.tz(ZONA), 'yyyy-MM')

export const mesDe = (fecha: string) => fecha.slice(0, 7)

/**
 * Corre el mes uno para adelante o para atrás.
 *
 * **El día 1 se construye en hora local y no en UTC.** Es la misma trampa del
 * encabezado, del otro lado: `format` lee la fecha en local, así que medianoche
 * UTC del 1 de septiembre en Córdoba (UTC-3) todavía es el 31 de agosto, y el
 * mes que salía era el de antes — "siguiente" devolvía el mismo mes y "anterior"
 * se saltaba uno.
 *
 * El desborde de año lo normaliza el constructor solo: el mes 12 es enero del
 * año que viene y el -1 es diciembre del anterior.
 */
const correrMes = (mes: string, meses: number) => {
  const anio = Number(mes.slice(0, 4))
  const numero = Number(mes.slice(5, 7)) + meses

  return format(new Date(anio, numero - 1, 1), 'yyyy-MM')
}

export const mesAnterior = (mes: string) => correrMes(mes, -1)

export const mesSiguiente = (mes: string) => correrMes(mes, 1)

/** El mes solo, sin año: `'2026-08'` → `'agosto'`. Es el que va en la home. */
export const nombreDeMes = (mes: string) => format(mesDeTexto(mes), 'MMMM', { locale: es })

/** El encabezado del selector de mes: `'2026-08'` → `'agosto 2026'`. */
export const etiquetaDeMes = (mes: string) => format(mesDeTexto(mes), 'MMMM yyyy', { locale: es })

/**
 * La fecha de una fila del listado. Es un metadato al costado del monto, así
 * que gana la brevedad: dentro del año en curso no hace falta el año.
 */
export const fechaCorta = (fecha: string) => {
  const dia = deTexto(fecha)

  return isSameYear(dia, TZDate.tz(ZONA))
    ? format(dia, 'd MMM', { locale: es })
    : format(dia, 'd MMM yyyy', { locale: es })
}

/**
 * El día de hoy escrito entero, con el día de la semana: `'domingo 31 de
 * agosto'`. Es el subtítulo de la home (HU-H1) y por eso no lleva el año — en
 * la pantalla que dice "Hoy", el año no agrega nada.
 */
export const fechaConDia = (fecha: string) =>
  format(deTexto(fecha), "EEEE d 'de' MMMM", { locale: es })

/** La fecha completa, para el `title` de un `<time>`. */
export const fechaLarga = (fecha: string) =>
  format(deTexto(fecha), "d 'de' MMMM 'de' yyyy", { locale: es })

/**
 * Corre una fecha civil. Es lo que hay detrás de los atajos de reprogramación
 * de RF-T5 ("mañana", "en una semana").
 *
 * La aritmética va en UTC a propósito: los dos extremos son fechas civiles, no
 * instantes, así que no hay zona de la que preocuparse y `Date.UTC` normaliza
 * los desbordes de mes solo.
 */
export const sumarDias = (fecha: string, dias: number) => {
  const anio = Number(fecha.slice(0, 4))
  const mes = Number(fecha.slice(5, 7))
  const dia = Number(fecha.slice(8, 10))

  return new Date(Date.UTC(anio, mes - 1, dia + dias)).toISOString().slice(0, 10)
}

/**
 * El día de la semana y el número, para el encabezado de un día: `'sáb 30'`.
 * Va en el panel del calendario, donde el mes ya está arriba.
 */
export const diaYNumero = (fecha: string) => format(deTexto(fecha), 'EEE d', { locale: es })

/**
 * La fecha de una tarea vista desde hoy (RF-T3): lo que se necesita saber de un
 * pendiente es si es para hoy, para mañana o para dentro de un mes, no su fecha
 * exacta. Las dos palabras evitan tener que hacer la cuenta mentalmente, que es
 * lo que uno hace igual al leer "3 sep".
 */
export const fechaRelativa = (fecha: string, referencia = hoy()) => {
  if (fecha === referencia) return 'hoy'
  if (fecha === sumarDias(referencia, 1)) return 'mañana'
  if (fecha === sumarDias(referencia, -1)) return 'ayer'

  return fechaCorta(fecha)
}
