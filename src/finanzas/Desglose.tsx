import { Barra } from './Barra.tsx'
import { formatearMonto } from './dinero.ts'
import type { CategoriaDelResumen, TipoCategoria } from './finanzas.ts'

/**
 * RF-F5: en qué se fue la plata, por categoría.
 *
 * Se dibuja una lista por tipo porque el porcentaje que trae la API es **contra
 * el total de su propio tipo**: mezclar ingresos y egresos en una sola escala
 * daría barras que no significan nada.
 *
 * El monto va en `foreground`, como en el listado. El color está en la barra.
 */
export const Desglose = ({
  categorias,
  tipo,
}: {
  categorias: CategoriaDelResumen[]
  tipo: TipoCategoria
}) => {
  const delTipo = categorias.filter((categoria) => categoria.tipo === tipo)

  if (delTipo.length === 0) return null

  return (
    <section className="space-y-3">
      <h2 className="font-medium text-sm">{tipo === 'ingreso' ? 'Ingresos' : 'Egresos'}</h2>

      <ul className="space-y-3">
        {delTipo.map(({ id, nombre, color, total, porcentaje }) => (
          <li key={id} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">{nombre}</span>

              <span className="shrink-0 space-x-2 tabular-nums">
                {/* Negativo solo puede quedar por un reintegro: me devolvieron
                    más de lo que gasté ahí este mes. Es plata a favor, y un
                    "-$" en la lista de egresos se leería como un gasto. */}
                {total < 0 ? (
                  <span className="text-muted-foreground text-xs">a favor</span>
                ) : (
                  <span className="text-muted-foreground text-xs">{porcentaje}%</span>
                )}
                <span>{formatearMonto(Math.abs(total))}</span>
              </span>
            </div>

            <Barra porcentaje={porcentaje} color={color} />
          </li>
        ))}
      </ul>
    </section>
  )
}
