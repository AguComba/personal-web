import { Link } from 'react-router'
import { Seccion } from '@/components/Encabezado.tsx'
import { Barra } from './Barra.tsx'
import { formatearMonto } from './dinero.ts'
import type { CategoriaDelResumen, TipoCategoria } from './finanzas.ts'

const TITULO: Record<TipoCategoria, string> = {
  ingreso: 'Ingresos por categoría',
  egreso: 'Egresos por categoría',
  ahorro: 'Ahorro por fondo',
}

/**
 * RF-F5: en qué se fue la plata, por categoría.
 *
 * Se dibuja una lista por tipo porque el porcentaje que trae la API es **contra
 * el total de su propio tipo**: mezclar ingresos y egresos en una sola escala
 * daría barras que no significan nada.
 *
 * El monto va en `foreground`, como en el listado. El color está en la barra.
 *
 * Cada fila lleva al listado de ese mes filtrado por la categoría: después de
 * ver que algo se llevó el 30%, lo siguiente que uno quiere es ver en qué.
 */
export const Desglose = ({
  mes,
  categorias,
  tipo,
}: {
  mes: string
  categorias: CategoriaDelResumen[]
  tipo: TipoCategoria
}) => {
  const delTipo = categorias.filter((categoria) => categoria.tipo === tipo)

  if (delTipo.length === 0) return null

  return (
    <Seccion titulo={TITULO[tipo]}>
      <ul className="space-y-3">
        {delTipo.map(({ id, nombre, color, total, porcentaje }) => (
          <li key={id} className="space-y-1.5">
            <Link
              to={`/movimientos?mes=${mes}&categoria=${id}`}
              className="flex items-baseline justify-between gap-3 rounded-sm text-sm hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0 truncate">{nombre}</span>

              <span className="shrink-0 space-x-2 tabular-nums">
                {/* Negativo solo puede quedar por un reintegro: me devolvieron
                    más de lo que gasté ahí este mes. Es plata a favor, y un
                    "-$" en la lista de egresos se leería como un gasto. En un
                    fondo de ahorro, es que retiré más de lo que puse. */}
                {total < 0 ? (
                  <span className="text-muted-foreground text-xs">
                    {tipo === 'ahorro' ? 'retirado' : 'a favor'}
                  </span>
                ) : (
                  <span className="text-muted-foreground text-xs">{porcentaje}%</span>
                )}
                <span>{formatearMonto(Math.abs(total))}</span>
              </span>
            </Link>

            <Barra porcentaje={porcentaje} color={color} />
          </li>
        ))}
      </ul>
    </Seccion>
  )
}
