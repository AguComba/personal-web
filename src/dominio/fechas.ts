import { TZDate } from '@date-fns/tz'
import { format, isSameYear, parse } from 'date-fns'
import { es } from 'date-fns/locale'

// Las **fechas civiles** (`YYYY-MM-DD`) del proyecto: no son instantes. Un gasto
// pasó el 15 de agosto, no a las 03:00 UTC del 16. Es el mismo formato que
// devuelve un `<input type="date">` y el mismo que guarda la base, así que entre
// el campo y la API no hay ninguna conversión.
//
// Vive en `dominio/` porque subió acá cuando tareas (etapa 4) también cortaba
// por mes con estas funciones. Tareas se retiró en la etapa 6 y el archivo quedó
// donde estaba: no es de un módulo, es del dominio.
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

/** El mes en tres letras, para el eje de la tendencia: `'2026-08'` → `'ago'`. */
export const mesCorto = (mes: string) => format(mesDeTexto(mes), 'MMM', { locale: es })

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
 * El encabezado de un día en el listado: `'hoy'`, `'ayer'` o `'lunes 8 de
 * diciembre'`. Lo que se busca al recorrer los gastos es "lo de hoy" y "lo de
 * ayer"; para el resto, el día de la semana ayuda a ubicarse más que el número.
 * Sin año: el listado es de un mes, y el mes está arriba.
 */
export const encabezadoDeDia = (fecha: string, referencia = hoy()) => {
  if (fecha === referencia) return 'hoy'
  if (fecha === sumarDias(referencia, -1)) return 'ayer'

  return format(deTexto(fecha), "EEEE d 'de' MMMM", { locale: es })
}

/** La fecha completa, para el `title` de un `<time>`. */
export const fechaLarga = (fecha: string) =>
  format(deTexto(fecha), "d 'de' MMMM 'de' yyyy", { locale: es })

/**
 * Corre una fecha civil.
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
