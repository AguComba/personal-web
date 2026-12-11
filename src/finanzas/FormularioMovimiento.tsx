import { useState } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Select } from '@/components/ui/select.tsx'
import { fondoDeColor } from '@/dominio/colores.ts'
import { hoy } from '@/dominio/fechas.ts'
import { cn } from '@/lib/utils.ts'
import { CampoMonto } from './CampoMonto.tsx'
import { useCategorias, useCuentas } from './consultas.ts'
import { aCentavos } from './dinero.ts'
import { Cargando } from './estados.tsx'
import { LIMITES, type Movimiento, textoDeMonto, tipoCategoriaSchema } from './finanzas.ts'
import { GastoOReintegro } from './MarcaReintegro.tsx'

export type ValoresMovimiento = {
  monto: number
  fecha: string
  descripcion: string | null
  cuentaId: number
  categoriaId: number
  reintegro: boolean
}

/**
 * RF-F1 y RF-F6: el movimiento con todos sus campos.
 *
 * **Sin autoguardado, con botón de guardar.** Un movimiento a medio cargar no es
 * un borrador útil —a diferencia de una nota— y crearlo al primer tecleo dejaría
 * basura en la base cada vez que se entra sin terminar.
 *
 * La fecha es un `<input type="date">` nativo: su valor es literalmente
 * `YYYY-MM-DD`, que es lo que guarda la base, así que entre el campo y la API no
 * hay ninguna conversión ni zona horaria en el camino. Y en el celular abre el
 * calendario del sistema, sin librería.
 */
export const FormularioMovimiento = ({
  movimiento,
  onGuardar,
  guardando,
  error,
}: {
  movimiento?: Movimiento
  onGuardar: (valores: ValoresMovimiento) => void
  guardando: boolean
  error?: string
}) => {
  // Las inactivas también: sirve para cargar un gasto viejo de una tarjeta ya
  // dada de baja, y para poder editar uno que ya la usaba.
  const cuentas = useCuentas({ incluirInactivas: true })
  const categorias = useCategorias()

  const [monto, setMonto] = useState(movimiento ? textoDeMonto(movimiento.monto) : '')
  const [fecha, setFecha] = useState(movimiento?.fecha ?? hoy())
  const [descripcion, setDescripcion] = useState(movimiento?.descripcion ?? '')
  const [cuentaId, setCuentaId] = useState(movimiento?.cuenta.id ?? 0)
  const [categoriaId, setCategoriaId] = useState(movimiento?.categoria.id ?? 0)
  const [reintegro, setReintegro] = useState(movimiento?.reintegro ?? false)
  const [aviso, setAviso] = useState<string | null>(null)

  if (cuentas.isPending || categorias.isPending) return <Cargando />

  const listaCuentas = cuentas.data ?? []
  const listaCategorias = categorias.data ?? []

  // Sin elección previa, la primera opción del select es la que el navegador
  // muestra: el estado tiene que coincidir o se guardaría un id que no es.
  const cuentaElegida = cuentaId || listaCuentas[0]?.id || 0
  const categoriaElegida = categoriaId || listaCategorias[0]?.id || 0

  const enviar = () => {
    const centavos = aCentavos(monto)

    if (centavos === null) {
      setAviso(monto.trim() ? 'Ese monto no se entiende.' : 'Escribí el monto.')
      return
    }

    if (!cuentaElegida || !categoriaElegida) {
      setAviso('Hacen falta una cuenta y una categoría. Creálas en Cuentas y categorías.')
      return
    }

    setAviso(null)

    onGuardar({
      monto: centavos,
      fecha,
      descripcion: descripcion.trim() || null,
      cuentaId: cuentaElegida,
      categoriaId: categoriaElegida,
      // Se manda lo que se ve: pasar un reintegro a una categoría de ingreso
      // esconde la elección, y el estado escondido no puede viajar o la API
      // contesta 400 por algo que no está en pantalla.
      reintegro: esEgreso && reintegro,
    })
  }

  const elegida = listaCategorias.find(({ id }) => id === categoriaElegida)
  const color = elegida?.color
  const esEgreso = elegida?.tipo === 'egreso'

  return (
    <form
      className="space-y-4"
      onSubmit={(evento) => {
        evento.preventDefault()
        enviar()
      }}
    >
      <div className="space-y-1">
        <label htmlFor="movimiento-monto" className="text-muted-foreground text-sm">
          Monto
        </label>
        <CampoMonto
          id="movimiento-monto"
          valor={monto}
          onCambiar={(texto) => {
            setMonto(texto)
            setAviso(null)
          }}
          aria-invalid={aviso !== null}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="movimiento-fecha" className="text-muted-foreground text-sm">
          Fecha
        </label>
        <Input
          id="movimiento-fecha"
          type="date"
          value={fecha}
          onChange={(evento) => setFecha(evento.target.value)}
          className="tabular-nums"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="movimiento-cuenta" className="text-muted-foreground text-sm">
          Cuenta
        </label>
        <Select
          id="movimiento-cuenta"
          value={cuentaElegida}
          onChange={(evento) => setCuentaId(Number(evento.target.value))}
        >
          {listaCuentas.map(({ id, nombre, activa }) => (
            <option key={id} value={id}>
              {activa ? nombre : `${nombre} (inactiva)`}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-1">
        <label htmlFor="movimiento-categoria" className="text-muted-foreground text-sm">
          Categoría
        </label>

        {/* El punto de color va al lado del select y no adentro: un `<option>`
            no se puede pintar de forma confiable, y el color de una categoría
            nunca pinta texto igual (sistema-de-diseno.md §4). */}
        <div className="flex items-center gap-2">
          {color && (
            <span
              className={cn('size-2.5 shrink-0 rounded-full', fondoDeColor[color])}
              aria-hidden
            />
          )}

          <Select
            id="movimiento-categoria"
            value={categoriaElegida}
            onChange={(evento) => setCategoriaId(Number(evento.target.value))}
          >
            {/* Agrupadas por tipo: es lo que deja claro que elegir "Sueldo"
                convierte el movimiento en un ingreso, sin un campo más. */}
            {tipoCategoriaSchema.options.map((tipo) => (
              <optgroup key={tipo} label={tipo === 'ingreso' ? 'Ingresos' : 'Egresos'}>
                {listaCategorias
                  .filter((categoria) => categoria.tipo === tipo)
                  .map(({ id, nombre }) => (
                    <option key={id} value={id}>
                      {nombre}
                    </option>
                  ))}
              </optgroup>
            ))}
          </Select>
        </div>
      </div>

      {/* Solo en egresos: un reintegro es plata que vuelve por un gasto, y en
          una categoría de ingreso no significa nada. */}
      {esEgreso && <GastoOReintegro reintegro={reintegro} onCambiar={setReintegro} />}

      <div className="space-y-1">
        <label htmlFor="movimiento-descripcion" className="text-muted-foreground text-sm">
          Descripción <span className="text-xs">(opcional)</span>
        </label>
        <Input
          id="movimiento-descripcion"
          value={descripcion}
          onChange={(evento) => setDescripcion(evento.target.value)}
          maxLength={LIMITES.descripcion}
        />
      </div>

      <Button type="submit" disabled={guardando} className="w-full">
        {guardando ? 'Guardando…' : 'Guardar'}
      </Button>

      {(aviso ?? error) && (
        <p role="alert" className="text-destructive text-sm">
          {aviso ?? error}
        </p>
      )}
    </form>
  )
}
