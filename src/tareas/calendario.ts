import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  parse,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import type { Tarea } from './tareas.ts'

// La grilla mensual de RF-T4. Es una decisión ya cerrada de `stack.md` §3:
// **calendario propio con date-fns**, no FullCalendar. Una grilla con tareas por
// día son estas veinte líneas más el componente; la librería son 300 kB y un
// modelo de eventos que este proyecto no tiene.

/** La semana arranca el lunes, como el calendario de acá. */
const LUNES = 1 as const

export const DIAS_DE_LA_SEMANA = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']

/**
 * Las semanas del mes como fechas civiles, incluidos los días del mes anterior
 * y del siguiente que completan la primera y la última.
 *
 * Todo se hace en hora local y se vuelve a texto con `format`, así que no hay
 * conversión de zona en el medio: la trampa de `new Date('2026-08-01')` —que es
 * medianoche UTC y en Córdoba cae el 31 de julio— no aparece porque `parse`
 * construye la fecha en local.
 */
export const semanasDelMes = (mes: string): string[][] => {
  const primero = parse(mes, 'yyyy-MM', new Date())

  const dias = eachDayOfInterval({
    start: startOfWeek(startOfMonth(primero), { weekStartsOn: LUNES }),
    end: endOfWeek(endOfMonth(primero), { weekStartsOn: LUNES }),
  }).map((dia) => format(dia, 'yyyy-MM-dd'))

  return Array.from({ length: dias.length / 7 }, (_, i) => dias.slice(i * 7, i * 7 + 7))
}

/** Las tareas de un mes, indexadas por día, para no filtrar el array en cada celda. */
export const agruparPorDia = (tareas: Tarea[]) => {
  const porDia = new Map<string, Tarea[]>()

  for (const tarea of tareas) {
    if (tarea.fecha === null) continue

    const delDia = porDia.get(tarea.fecha)
    if (delDia) delDia.push(tarea)
    else porDia.set(tarea.fecha, [tarea])
  }

  return porDia
}
