import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Input } from '@/components/ui/input.tsx'
import { fondoDeColor } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'
import { useCategorias, useCrearCategoria } from './consultas.ts'
import { Cargando } from './estados.tsx'
import {
  type Categoria,
  LIMITES,
  PLURAL_DE_TIPO_DE_CATEGORIA as PLURAL,
  type TipoCategoria,
} from './finanzas.ts'

/**
 * En la carga rápida los egresos van primero: es la pantalla de anotar un
 * gasto, y los ingresos están acá solo para no tener que ir al formulario
 * completo por el reintegro de una obra social dos veces al año.
 *
 * Los fondos de ahorro no están: un aporte lleva dólares, y la carga rápida no
 * tiene dónde escribirlos. Se cargan desde el formulario completo.
 */
const ORDEN: TipoCategoria[] = ['egreso', 'ingreso']

/** Sin acentos y en minúsculas: escribir "cafe" tiene que encontrar «Café». */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

/**
 * La salida de la grilla de ocho: **todas** las categorías, y la que falte se
 * crea acá mismo (RF-F2, RF-F3).
 *
 * `/rapido` devuelve las ocho más usadas y eso cubre el 95% de los gastos. El
 * 5% restante —el regalo, el service del auto, la categoría que todavía no
 * existe— no puede costar irse a `/ajustes`, crearla, volver y
 * escribir el monto de nuevo: ahí es donde se abandona la carga y el gasto
 * termina sin anotar.
 *
 * Se despliega **en el lugar**, como el selector de cuenta y por el mismo
 * motivo: esto no justifica traer `@radix-ui/react-dialog` (stack.md §7).
 *
 * El mismo campo busca y crea. Son la misma intención escrita igual —el nombre
 * de la categoría que quiero— y separarlas en dos controles obligaría a decidir
 * antes de escribir si la categoría ya existe, que es justo lo que uno no
 * recuerda.
 */
export const OtraCategoria = ({
  onElegir,
  puedeCargar,
  onCerrar,
}: {
  /** Cargar el movimiento con esa categoría. Es el mismo submit de la grilla. */
  onElegir: (categoria: Categoria) => void
  /**
   * Si el monto y la cuenta están para mandar. Se pregunta **antes** de crear:
   * sin esto, escribir el nombre con el monto vacío deja la categoría creada y
   * el movimiento sin cargar, y esa basura hay que ir a borrarla a ajustes.
   */
  puedeCargar: () => boolean
  onCerrar: () => void
}) => {
  const [texto, setTexto] = useState('')
  const categorias = useCategorias()
  const crear = useCrearCategoria()

  const todas = categorias.data ?? []
  const buscado = normalizar(texto)
  const nombre = texto.trim()

  const encontradas = buscado
    ? todas.filter((categoria) => normalizar(categoria.nombre).includes(buscado))
    : todas

  // `category.name` no es único en la base: el duplicado lo evita esto o no lo
  // evita nadie. Se compara normalizado porque «Café» y «cafe» son la misma.
  const sePuedeCrear =
    nombre !== '' && !todas.some((categoria) => normalizar(categoria.nombre) === buscado)

  const elegir = (categoria: Categoria) => {
    // Con el monto vacío el panel queda abierto y el aviso sale abajo: cerrarlo
    // obligaría a volver a buscar la categoría que ya se había encontrado.
    if (!puedeCargar()) return

    onElegir(categoria)
    onCerrar()
  }

  const crearYCargar = () => {
    if (!puedeCargar()) return

    // Sin color: el backend lo deriva del nombre con el mismo hash estable
    // (`colorPorNombre`). Elegirlo acá sería una decisión más en el medio de
    // una carga, y se cambia en ajustes cuando moleste.
    crear.mutate(
      { nombre, tipo: 'egreso' },
      {
        onSuccess: (categoria) => {
          onElegir(categoria)
          onCerrar()
        },
      },
    )
  }

  /**
   * Enter hace lo obvio: si lo escrito deja una sola categoría, esa; si no deja
   * ninguna y el nombre es nuevo, la crea. Con varias no adivina.
   */
  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault()

    if (encontradas.length === 1) {
      elegir(encontradas[0])
      return
    }

    if (sePuedeCrear && encontradas.length === 0) crearYCargar()
  }

  return (
    <form
      onSubmit={enviar}
      className="space-y-3 rounded-lg border border-border border-dashed bg-card p-3"
    >
      <Input
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        maxLength={LIMITES.nombre}
        placeholder="Buscar o crear una categoría"
        aria-label="Buscar o crear una categoría"
        autoFocus
      />

      {categorias.isPending && <Cargando />}

      {categorias.error && (
        <p role="alert" className="text-destructive text-sm">
          {categorias.error.message}
        </p>
      )}

      {categorias.data && (
        // La lista completa no puede empujar los atajos fuera de la pantalla:
        // con veinte categorías scrollea adentro y el campo queda a la vista.
        <div className="max-h-72 space-y-3 overflow-y-auto">
          {ORDEN.map((tipo) => {
            const delTipo = encontradas.filter((categoria) => categoria.tipo === tipo)

            if (delTipo.length === 0) return null

            return (
              <div key={tipo} className="space-y-2">
                <h3 className="text-muted-foreground text-sm">{PLURAL[tipo]}</h3>

                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {delTipo.map((categoria) => (
                    <li key={categoria.id}>
                      <button
                        type="button"
                        onClick={() => elegir(categoria)}
                        disabled={crear.isPending}
                        className={cn(
                          'flex min-h-11 w-full items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-left text-sm transition-colors',
                          'hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                          'disabled:pointer-events-none disabled:opacity-50',
                        )}
                      >
                        <span
                          className={cn(
                            'size-2.5 shrink-0 rounded-full',
                            fondoDeColor[categoria.color],
                          )}
                          aria-hidden
                        />
                        <span className="truncate">{categoria.nombre}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}

          {encontradas.length === 0 && !sePuedeCrear && (
            <p className="text-muted-foreground text-sm">
              No hay categorías todavía. Escribí un nombre para crear la primera.
            </p>
          )}
        </div>
      )}

      {sePuedeCrear && (
        // Un solo botón para crear **y** cargar: crear la categoría y después
        // tener que buscarla en la lista para el mismo gasto que la motivó
        // serían dos taps para una acción que es una sola.
        <button
          type="submit"
          disabled={crear.isPending}
          className="flex min-h-11 w-full items-center gap-2 rounded-md border border-primary border-dashed px-3 py-2 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50"
        >
          <Plus className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className="truncate">
            {crear.isPending ? 'Creando…' : `Crear «${nombre}» y cargar el gasto`}
          </span>
        </button>
      )}

      {crear.isError && (
        <p role="alert" className="text-destructive text-sm">
          {crear.error.message}
        </p>
      )}

      <button
        type="button"
        onClick={onCerrar}
        className="min-h-11 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Cancelar
      </button>
    </form>
  )
}
