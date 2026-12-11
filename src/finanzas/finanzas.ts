import { z } from 'zod'
import { colorSchema } from '@/dominio/colores.ts'
import { formatearMonto } from './dinero.ts'

// ─── Copia de api/README.md ───────────────────────────────────────────────────
// Se copian a mano, como el resto: los dos repos son independientes a propósito
// (alcance §3). Si cambia el contrato allá, cambia acá.

export const tipoCuentaSchema = z.enum(['efectivo', 'debito', 'credito'])
export const tipoCategoriaSchema = z.enum(['ingreso', 'egreso', 'ahorro'])

export const cuentaSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  tipo: tipoCuentaSchema,
  activa: z.boolean(),
  movimientos: z.number(),
})

export const categoriaSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  tipo: tipoCategoriaSchema,
  color: colorSchema,
  movimientos: z.number(),
})

export const movimientoSchema = z.object({
  id: z.number(),
  // Centavos y **siempre positivo**: el signo lo da el tipo de la categoría y lo
  // dibuja este lado. Ver `signoDe`.
  monto: z.number(),
  fecha: z.iso.date(),
  descripcion: z.string().nullable(),
  // Plata que vuelve por un gasto: va en la categoría de egreso que devuelve y
  // suma en vez de restar. Ver `signoDe`. En una de ahorro es un retiro.
  reintegro: z.boolean(),
  // Centavos de dólar: solo en movimientos de ahorro, `null` en el resto.
  dolares: z.number().nullable(),
  cuenta: z.object({ id: z.number(), nombre: z.string() }),
  categoria: z.object({
    id: z.number(),
    nombre: z.string(),
    tipo: tipoCategoriaSchema,
    color: colorSchema,
  }),
})

export const rapidoSchema = z.object({
  cuentaPorDefecto: z.number().nullable(),
  cuentas: z.array(cuentaSchema),
  categorias: z.array(categoriaSchema),
})

export const resumenSchema = z.object({
  mes: z.string(),
  ingresos: z.number(),
  egresos: z.number(),
  balance: z.number(),
  // Pesos que fueron a ahorro, netos de retiros, y lo que quedó a mano: el
  // balance menos el ahorro.
  ahorro: z.number(),
  disponible: z.number(),
  categorias: z.array(
    categoriaSchema.omit({ movimientos: true }).extend({
      total: z.number(),
      porcentaje: z.number(),
    }),
  ),
})

export const comparativaSchema = z.object({
  mes: z.string(),
  mesAnterior: z.string(),
  categorias: z.array(
    categoriaSchema.omit({ movimientos: true }).extend({
      actual: z.number(),
      anterior: z.number(),
      diferencia: z.number(),
      variacion: z.number().nullable(),
    }),
  ),
})

export const semillaSchema = z.object({ cuentas: z.number(), categorias: z.number() })

export const tendenciaSchema = z.array(
  z.object({
    mes: z.string(),
    ingresos: z.number(),
    egresos: z.number(),
    balance: z.number(),
    ahorro: z.number(),
    disponible: z.number(),
  }),
)

// Todo en centavos de dólar, salvo `dolarPromedio`: centavos de peso por dólar.
export const ahorrosSchema = z.object({
  dolares: z.number(),
  fondos: z.array(
    z.object({
      id: z.number(),
      nombre: z.string(),
      color: colorSchema,
      dolares: z.number(),
      dolarPromedio: z.number().nullable(),
    }),
  ),
  meses: z.array(
    z.object({
      mes: z.string(),
      aportado: z.number(),
      acumulado: z.number(),
    }),
  ),
})

export const ritmoSchema = z.object({
  mes: z.string(),
  mesAnterior: z.string(),
  corte: z.number(),
  dias: z.array(
    z.object({
      dia: z.number(),
      actual: z.number().nullable(),
      anterior: z.number().nullable(),
    }),
  ),
  actual: z.number(),
  anteriorAlMismoDia: z.number(),
  anteriorTotal: z.number(),
})

export type TipoCuenta = z.infer<typeof tipoCuentaSchema>
export type TipoCategoria = z.infer<typeof tipoCategoriaSchema>
export type Cuenta = z.infer<typeof cuentaSchema>
export type Categoria = z.infer<typeof categoriaSchema>
export type Movimiento = z.infer<typeof movimientoSchema>
export type Rapido = z.infer<typeof rapidoSchema>
export type Resumen = z.infer<typeof resumenSchema>
export type Comparativa = z.infer<typeof comparativaSchema>
export type CategoriaDelResumen = Resumen['categorias'][number]
export type CategoriaComparada = Comparativa['categorias'][number]
export type Tendencia = z.infer<typeof tendenciaSchema>
export type MesDeTendencia = Tendencia[number]
export type Ritmo = z.infer<typeof ritmoSchema>
export type Ahorros = z.infer<typeof ahorrosSchema>

/** Los límites del backend, para no mandar lo que va a rebotar con un 400. */
export const LIMITES = {
  nombre: 40,
  descripcion: 200,
}

// ─── Dominio ──────────────────────────────────────────────────────────────────

export const NOMBRE_DE_TIPO_DE_CUENTA: Record<TipoCuenta, string> = {
  efectivo: 'Efectivo',
  debito: 'Débito',
  credito: 'Crédito',
}

export const NOMBRE_DE_TIPO_DE_CATEGORIA: Record<TipoCategoria, string> = {
  ingreso: 'Ingreso',
  egreso: 'Egreso',
  ahorro: 'Ahorro',
}

/** El título de cada grupo en los selectores y en el ABM. */
export const PLURAL_DE_TIPO_DE_CATEGORIA: Record<TipoCategoria, string> = {
  ingreso: 'Ingresos',
  egreso: 'Egresos',
  ahorro: 'Ahorro',
}

/**
 * El signo no está en el monto —que siempre es positivo— sino en el tipo de la
 * categoría. Es lo que evita que exista un egreso con monto positivo, un estado
 * contradictorio que ninguna validación barata detecta.
 *
 * La única vuelta es el reintegro: va en una categoría de egreso, pero es plata
 * que entra, así que suma. La API no lo acepta en ingresos.
 *
 * Un aporte a ahorro resta como un gasto: son pesos que dejan de estar a mano,
 * aunque no se hayan gastado. Un retiro —el `reintegro` de una categoría de
 * ahorro— suma: los pesos vuelven.
 */
export const signoDe = (tipo: TipoCategoria, reintegro = false): 1 | -1 =>
  tipo !== 'ingreso' && !reintegro ? -1 : 1

export const montoConSigno = (monto: number, tipo: TipoCategoria, reintegro = false) =>
  formatearMonto(monto, { signo: signoDe(tipo, reintegro) })

/**
 * Centavos al texto que espera el campo de monto: `123456` → `'1234,56'`. Es la
 * vuelta de `aCentavos`, para poder editar un movimiento ya guardado.
 *
 * Sin separador de miles: el campo se edita, no se lee, y los puntos molestan
 * más de lo que ayudan al corregir un número. Aritmética entera, como todo lo
 * que toca un monto (RNF-D1).
 */
export const textoDeMonto = (centavos: number) =>
  `${Math.trunc(centavos / 100)},${String(centavos % 100).padStart(2, '0')}`

/** El neto de un grupo de movimientos, con el signo de cada uno. */
export const netoDe = (movimientos: Movimiento[]) =>
  movimientos.reduce(
    (suma, { monto, categoria, reintegro }) => suma + monto * signoDe(categoria.tipo, reintegro),
    0,
  )

/** Un neto con su signo, en pesos: `-123456` → `'-$ 1.234,56'`. */
export const textoDeNeto = (neto: number) =>
  formatearMonto(Math.abs(neto), { signo: neto < 0 ? -1 : 1 })

export type Grupo = { clave: string; movimientos: Movimiento[]; neto: number }

/**
 * Corta la lista en grupos consecutivos según `claveDe`: por día en el
 * listado del mes, por mes en una búsqueda. **No reordena**: el orden lo trae
 * la API (fecha descendente) y por eso alcanza con mirar el anterior.
 */
export const agrupar = (movimientos: Movimiento[], claveDe: (m: Movimiento) => string) => {
  const grupos: Grupo[] = []

  for (const movimiento of movimientos) {
    const clave = claveDe(movimiento)
    const ultimo = grupos.at(-1)

    if (ultimo?.clave === clave) ultimo.movimientos.push(movimiento)
    else grupos.push({ clave, movimientos: [movimiento], neto: 0 })
  }

  for (const grupo of grupos) grupo.neto = netoDe(grupo.movimientos)

  return grupos
}

const compacto = new Intl.NumberFormat('es-AR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

/**
 * Un monto en pocas letras, para donde no entra entero: `123456789` (centavos)
 * → `'1,2 M'`. Es solo para leer de reojo —las barras de la tendencia—; el
 * monto exacto siempre está a un tap. Dividir por 100 da un float, pero acá es
 * presentación y se redondea a un decimal: RNF-D1 cuida lo que se guarda.
 */
export const montoCompacto = (centavos: number) => compacto.format(centavos / 100)

const formateadorDeDolares = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD' })

/**
 * Centavos de dólar para mostrar: `500000` → `'US$ 5.000,00'`. Va acá y no en
 * `dinero.ts` porque ese archivo es copia del de la API, que no formatea nada.
 */
export const formatearDolares = (centavos: number) =>
  formateadorDeDolares.format(centavos / 100 || 0)

/** Los tres casos de un movimiento de ahorro, que la API guarda con dos datos. */
export type ModoDeAhorro = 'aporte' | 'retiro' | 'enDolares'

/**
 * Un retiro es el `reintegro` de un fondo, y un ingreso en dólares es un aporte
 * que no costó pesos (monto 0): dólares que ya estaban antes de empezar a
 * anotar, o los intereses que paga el fondo.
 */
export const modoDeAhorro = ({
  monto,
  reintegro,
}: Pick<Movimiento, 'monto' | 'reintegro'>): ModoDeAhorro =>
  reintegro ? 'retiro' : monto === 0 ? 'enDolares' : 'aporte'

export const NOMBRE_DE_MODO_DE_AHORRO: Record<ModoDeAhorro, string> = {
  aporte: 'Aporte',
  retiro: 'Retiro',
  enDolares: 'Ingreso en dólares',
}
