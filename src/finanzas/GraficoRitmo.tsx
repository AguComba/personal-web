import { nombreDeMes } from '@/dominio/fechas.ts'
import { formatearMonto } from './dinero.ts'
import type { Ritmo } from './finanzas.ts'

const ANCHO = 300
const ALTO = 100

/**
 * RF-F9: el gasto acumulado día a día, contra el mes anterior.
 *
 * **SVG propio y no una librería** (stack.md §6, §7 pregunta 3): son dos
 * polilíneas sobre una escala lineal. El `viewBox` se estira al ancho con
 * `preserveAspectRatio="none"`, y `vector-effect: non-scaling-stroke` es lo que
 * evita que las líneas se ensanchen junto con él.
 *
 * El mes actual va en `primary` y sólido; el anterior, en `muted-foreground` y
 * punteado. **El color nunca es la única señal** (D2): el trazo distingue las
 * dos líneas aunque no se vean los colores, y la frase de abajo dice lo mismo
 * en palabras, que es además lo que lee un lector de pantalla.
 */
export const GraficoRitmo = ({ ritmo }: { ritmo: Ritmo }) => {
  const valores = ritmo.dias.flatMap((d) => [d.actual ?? 0, d.anterior ?? 0])
  const maximo = Math.max(1, ...valores)
  const minimo = Math.min(0, ...valores)

  const x = (dia: number) => ((dia - 1) / Math.max(1, ritmo.dias.length - 1)) * ANCHO
  const y = (valor: number) => ALTO - ((valor - minimo) / (maximo - minimo)) * ALTO

  const linea = (clave: 'actual' | 'anterior') =>
    ritmo.dias.flatMap((d) => (d[clave] === null ? [] : [`${x(d.dia)},${y(d[clave])}`])).join(' ')

  const ultimo = ritmo.corte > 0 ? ritmo.dias[ritmo.corte - 1] : undefined

  return (
    <figure className="space-y-3">
      <svg
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        preserveAspectRatio="none"
        className="h-28 w-full overflow-visible"
        role="img"
      >
        <title>Gasto acumulado día a día, este mes y el anterior</title>
        <line
          x1={0}
          x2={ANCHO}
          y1={y(0)}
          y2={y(0)}
          className="stroke-border"
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          points={linea('anterior')}
          fill="none"
          className="stroke-muted-foreground"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          points={linea('actual')}
          fill="none"
          className="stroke-primary"
          strokeWidth={2.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="-mt-1 flex justify-between text-muted-foreground text-xs tabular-nums">
        <span>1</span>
        {ultimo && <span>hoy: día {ultimo.dia}</span>}
        <span>{ritmo.dias.length}</span>
      </div>

      <figcaption className="space-y-2">
        <p className="text-sm">{frase(ritmo)}</p>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground text-xs">
          <li className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-primary" aria-hidden />
            Este mes
          </li>
          <li className="flex items-center gap-1.5">
            <span className="w-4 border-muted-foreground border-t-2 border-dashed" aria-hidden />
            <span className="first-letter:uppercase">{nombreDeMes(ritmo.mesAnterior)}</span>
          </li>
        </ul>
      </figcaption>
    </figure>
  )
}

/**
 * La lectura del gráfico en una oración. Es lo que responde "¿vengo bien?" sin
 * tener que interpretar dos líneas: cuánto llevo y contra qué.
 */
const frase = ({ corte, actual, anteriorAlMismoDia, mesAnterior }: Ritmo) => {
  if (corte === 0) return 'Este mes todavía no empezó.'

  const anterior = nombreDeMes(mesAnterior)
  const llevado = `Llevás ${formatearMonto(Math.max(actual, 0))} gastados`

  if (anteriorAlMismoDia <= 0) return `${llevado}. En ${anterior} a esta altura no había gastos.`

  const diferencia = actual - anteriorAlMismoDia
  if (diferencia === 0) return `${llevado}, lo mismo que en ${anterior} a esta altura.`

  const cuanto = formatearMonto(Math.abs(diferencia))
  return `${llevado}: ${cuanto} ${diferencia > 0 ? 'más' : 'menos'} que en ${anterior} a esta altura.`
}
