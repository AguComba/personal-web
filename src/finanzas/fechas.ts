import { TZDate } from '@date-fns/tz'
import { format, isSameYear, parse } from 'date-fns'
import { es } from 'date-fns/locale'

// Las fechas de finanzas son **fechas civiles** (`YYYY-MM-DD`), no instantes:
// un gasto pasó el 15 de agosto, no a las 03:00 UTC del 16. Es el mismo formato
// que devuelve un `<input type="date">` y el mismo que guarda la base, así que
// entre el campo y la API no hay ninguna conversión.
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

const correrMes = (mes: string, meses: number) => {
  const anio = Number(mes.slice(0, 4))
  const numero = Number(mes.slice(5, 7)) + meses
  const desbordado = new Date(Date.UTC(anio, numero - 1, 1))

  return format(desbordado, 'yyyy-MM')
}

export const mesAnterior = (mes: string) => correrMes(mes, -1)

export const mesSiguiente = (mes: string) => correrMes(mes, 1)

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

/** La fecha completa, para el `title` de un `<time>`. */
export const fechaLarga = (fecha: string) =>
  format(deTexto(fecha), "d 'de' MMMM 'de' yyyy", { locale: es })
