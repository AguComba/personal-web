import { z } from 'zod'
import { colorSchema } from '@/dominio/colores.ts'
import { formatearMonto } from './dinero.ts'

// ─── Copia de api/README.md ───────────────────────────────────────────────────
// Se copian a mano, como el resto: los dos repos son independientes a propósito
// (alcance §3). Si cambia el contrato allá, cambia acá.

export const tipoCuentaSchema = z.enum(['efectivo', 'debito', 'credito'])
export const tipoCategoriaSchema = z.enum(['ingreso', 'egreso'])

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
  // suma en vez de restar. Ver `signoDe`.
  reintegro: z.boolean(),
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
}

/**
 * El signo no está en el monto —que siempre es positivo— sino en el tipo de la
 * categoría. Es lo que evita que exista un egreso con monto positivo, un estado
 * contradictorio que ninguna validación barata detecta.
 *
 * La única vuelta es el reintegro: va en una categoría de egreso, pero es plata
 * que entra, así que suma. La API solo lo acepta en egresos.
 */
export const signoDe = (tipo: TipoCategoria, reintegro = false): 1 | -1 =>
  tipo === 'egreso' && !reintegro ? -1 : 1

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
