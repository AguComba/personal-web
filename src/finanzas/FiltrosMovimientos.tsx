import { X } from 'lucide-react'
import { Select } from '@/components/ui/select.tsx'
import { useCategorias, useCuentas } from './consultas.ts'
import { PLURAL_DE_TIPO_DE_CATEGORIA, tipoCategoriaSchema } from './finanzas.ts'

/**
 * RF-F4: filtrar por cuenta y por categoría.
 *
 * Los dos son `<select>` nativos: acá no hay que ahorrar taps —se filtra de vez
 * en cuando, no veinte veces por semana— y la lista de categorías puede ser
 * larga. En el celular abre la rueda del sistema, que es mejor que cualquier
 * desplegable propio.
 *
 * Con algún filtro puesto aparece "Limpiar": sin eso, volver a ver todo son dos
 * selects que reabrir.
 */
export const FiltrosMovimientos = ({
  cuenta,
  categoria,
  onCambiar,
  onLimpiar,
}: {
  cuenta?: number
  categoria?: number
  onCambiar: (clave: 'cuenta' | 'categoria', valor?: number) => void
  onLimpiar: () => void
}) => {
  const hayFiltros = cuenta !== undefined || categoria !== undefined
  // Las inactivas también: si se filtra por una cuenta dada de baja es
  // justamente para mirar su historia.
  const cuentas = useCuentas({ incluirInactivas: true })
  const categorias = useCategorias()

  const leer = (valor: string) => (valor ? Number(valor) : undefined)

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={cuenta ?? ''}
          onChange={(evento) => onCambiar('cuenta', leer(evento.target.value))}
          aria-label="Filtrar por cuenta"
        >
          <option value="">Todas las cuentas</option>
          {(cuentas.data ?? []).map(({ id, nombre, activa }) => (
            <option key={id} value={id}>
              {activa ? nombre : `${nombre} (inactiva)`}
            </option>
          ))}
        </Select>

        <Select
          value={categoria ?? ''}
          onChange={(evento) => onCambiar('categoria', leer(evento.target.value))}
          aria-label="Filtrar por categoría"
        >
          <option value="">Todas las categorías</option>
          {tipoCategoriaSchema.options.map((tipo) => (
            <optgroup key={tipo} label={PLURAL_DE_TIPO_DE_CATEGORIA[tipo]}>
              {(categorias.data ?? [])
                .filter((c) => c.tipo === tipo)
                .map(({ id, nombre }) => (
                  <option key={id} value={id}>
                    {nombre}
                  </option>
                ))}
            </optgroup>
          ))}
        </Select>
      </div>

      {hayFiltros && (
        <button
          type="button"
          onClick={onLimpiar}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" aria-hidden />
          Limpiar filtros
        </button>
      )}
    </div>
  )
}
