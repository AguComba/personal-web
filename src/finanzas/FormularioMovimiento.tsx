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
import {
  formatearDolares,
  LIMITES,
  type ModoDeAhorro,
  type Movimiento,
  modoDeAhorro,
  NOMBRE_DE_MODO_DE_AHORRO,
  PLURAL_DE_TIPO_DE_CATEGORIA,
  textoDeMonto,
  tipoCategoriaSchema,
} from './finanzas.ts'
import { GastoOReintegro, Opciones } from './MarcaReintegro.tsx'

export type ValoresMovimiento = {
  monto: number
  fecha: string
  descripcion: string | null
  cuentaId: number
  categoriaId: number
  reintegro: boolean
  dolares: number | null
}

/** Qué dice cada campo en un movimiento de ahorro, según el modo. */
const ETIQUETAS_DE_AHORRO: Record<ModoDeAhorro, { pesos: string; dolares: string }> = {
  aporte: { pesos: 'Pesos que pusiste', dolares: 'Dólares que compraste' },
  retiro: { pesos: 'Pesos que recibiste', dolares: 'Dólares que vendiste' },
  enDolares: { pesos: '', dolares: 'Dólares que entraron' },
}

/**
 * RF-F1 y RF-F6: el movimiento con todos sus campos.
 *
 * **Sin autoguardado, con botón de guardar.** Un movimiento a medio cargar no es
 * un borrador útil y crearlo al primer tecleo dejaría
 * basura en la base cada vez que se entra sin terminar.
 *
 * La fecha es un `<input type="date">` nativo: su valor es literalmente
 * `YYYY-MM-DD`, que es lo que guarda la base, así que entre el campo y la API no
 * hay ninguna conversión ni zona horaria en el camino. Y en el celular abre el
 * calendario del sistema, sin librería.
 *
 * **Con un fondo de ahorro elegido, el movimiento lleva dos montos** (RF-F11):
 * los pesos que dejaron de estar a mano y los dólares que entraron al fondo. El
 * ingreso en dólares es el único sin pesos: dólares que ya estaban o intereses
 * del fondo, y por eso esconde ese campo y manda 0.
 */
export const FormularioMovimiento = ({
  movimiento,
  categoriaInicial,
  onGuardar,
  guardando,
  error,
}: {
  movimiento?: Movimiento
  /** La categoría elegida al crear, para llegar con el fondo ya puesto. */
  categoriaInicial?: number
  onGuardar: (valores: ValoresMovimiento) => void
  guardando: boolean
  error?: string
}) => {
  // Las inactivas también: sirve para cargar un gasto viejo de una tarjeta ya
  // dada de baja, y para poder editar uno que ya la usaba.
  const cuentas = useCuentas({ incluirInactivas: true })
  const categorias = useCategorias()

  // Un ingreso en dólares tiene monto 0, y mostrarlo como "0,00" lo dejaría escrito
  // si se pasa a aporte: mejor el campo vacío.
  const [monto, setMonto] = useState(movimiento?.monto ? textoDeMonto(movimiento.monto) : '')
  const [dolares, setDolares] = useState(
    movimiento?.dolares ? textoDeMonto(movimiento.dolares) : '',
  )
  const [fecha, setFecha] = useState(movimiento?.fecha ?? hoy())
  const [descripcion, setDescripcion] = useState(movimiento?.descripcion ?? '')
  const [cuentaId, setCuentaId] = useState(movimiento?.cuenta.id ?? 0)
  const [categoriaId, setCategoriaId] = useState(movimiento?.categoria.id ?? categoriaInicial ?? 0)
  const [reintegro, setReintegro] = useState(movimiento?.reintegro ?? false)
  const [modo, setModo] = useState<ModoDeAhorro>(
    movimiento?.categoria.tipo === 'ahorro' ? modoDeAhorro(movimiento) : 'aporte',
  )
  const [aviso, setAviso] = useState<string | null>(null)

  if (cuentas.isPending || categorias.isPending) return <Cargando />

  const listaCuentas = cuentas.data ?? []
  const listaCategorias = categorias.data ?? []

  // Sin elección previa, la primera opción del select es la que el navegador
  // muestra: el estado tiene que coincidir o se guardaría un id que no es.
  //
  // La categoría por defecto es el primer egreso y no la primera de la lista:
  // la API ordena por tipo, y desde que existe `ahorro` la primera sería un
  // fondo. Casi todo lo que se carga es un gasto.
  const cuentaElegida = cuentaId || listaCuentas[0]?.id || 0
  const categoriaElegida =
    categoriaId ||
    listaCategorias.find(({ tipo }) => tipo === 'egreso')?.id ||
    listaCategorias[0]?.id ||
    0

  const enviar = () => {
    // El ingreso en dólares no tiene pesos: no salió ninguno por esos dólares.
    const centavos = esAhorro && modo === 'enDolares' ? 0 : aCentavos(monto)

    if (centavos === null) {
      setAviso(monto.trim() ? 'Ese monto no se entiende.' : 'Escribí el monto.')
      return
    }

    const centavosDolares = esAhorro ? aCentavos(dolares) : null

    if (esAhorro && centavosDolares === null) {
      setAviso(dolares.trim() ? 'Esos dólares no se entienden.' : 'Escribí los dólares.')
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
      // contesta 400 por algo que no está en pantalla. Lo mismo los dólares de
      // un fondo que se cambió por un gasto.
      reintegro: esAhorro ? modo === 'retiro' : esEgreso && reintegro,
      dolares: centavosDolares,
    })
  }

  const elegida = listaCategorias.find(({ id }) => id === categoriaElegida)
  const color = elegida?.color
  const esEgreso = elegida?.tipo === 'egreso'
  const esAhorro = elegida?.tipo === 'ahorro'
  const etiquetas = ETIQUETAS_DE_AHORRO[modo]
  const conPesos = !esAhorro || modo !== 'enDolares'

  return (
    <form
      className="space-y-4"
      onSubmit={(evento) => {
        evento.preventDefault()
        enviar()
      }}
    >
      {conPesos && (
        <div className="space-y-1">
          <label htmlFor="movimiento-monto" className="text-muted-foreground text-sm">
            {esAhorro ? etiquetas.pesos : 'Monto'}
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
      )}

      {esAhorro && (
        <div className="space-y-1">
          <label htmlFor="movimiento-dolares" className="text-muted-foreground text-sm">
            {etiquetas.dolares}
          </label>
          <CampoMonto
            id="movimiento-dolares"
            valor={dolares}
            onCambiar={(texto) => {
              setDolares(texto)
              setAviso(null)
            }}
            formatear={formatearDolares}
            aria-invalid={aviso !== null}
          />
        </div>
      )}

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
                convierte el movimiento en un ingreso, sin un campo más. Sin
                fondos de ahorro, su grupo no aparece. */}
            {tipoCategoriaSchema.options.map((tipo) => {
              const delTipo = listaCategorias.filter((categoria) => categoria.tipo === tipo)
              if (tipo === 'ahorro' && delTipo.length === 0) return null

              return (
                <optgroup key={tipo} label={PLURAL_DE_TIPO_DE_CATEGORIA[tipo]}>
                  {delTipo.map(({ id, nombre }) => (
                    <option key={id} value={id}>
                      {nombre}
                    </option>
                  ))}
                </optgroup>
              )
            })}
          </Select>
        </div>
      </div>

      {/* Solo en egresos: un reintegro es plata que vuelve por un gasto, y en
          una categoría de ingreso no significa nada. */}
      {esEgreso && <GastoOReintegro reintegro={reintegro} onCambiar={setReintegro} />}

      {esAhorro && (
        <Opciones
          valor={modo}
          onCambiar={(nuevo) => {
            setModo(nuevo)
            setAviso(null)
          }}
          opciones={(['aporte', 'retiro', 'enDolares'] as const).map((valor) => ({
            valor,
            etiqueta: NOMBRE_DE_MODO_DE_AHORRO[valor],
          }))}
        />
      )}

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
