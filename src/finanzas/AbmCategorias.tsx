import { Pencil, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Select } from '@/components/ui/select.tsx'
import { type Color, colorPorNombre, colorSchema, fondoDeColor } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'
import {
  useBorrarCategoria,
  useCategorias,
  useCrearCategoria,
  useGuardarCategoria,
} from './consultas.ts'
import { Cargando, ErrorDeCarga } from './estados.tsx'
import {
  type Categoria,
  LIMITES,
  NOMBRE_DE_TIPO_DE_CATEGORIA,
  PLURAL_DE_TIPO_DE_CATEGORIA,
  type TipoCategoria,
  tipoCategoriaSchema,
} from './finanzas.ts'
import { SelectorColor } from './SelectorColor.tsx'

/** RF-F3, el lado de las categorías. Separadas por tipo, que es como se piensan. */
export const AbmCategorias = () => {
  const categorias = useCategorias()

  return (
    <section className="space-y-3">
      <h2 className="font-medium">Categorías</h2>

      {categorias.isPending && <Cargando />}
      {categorias.error && (
        <ErrorDeCarga
          mensaje={categorias.error.message}
          onReintentar={() => categorias.refetch()}
        />
      )}

      {categorias.data &&
        tipoCategoriaSchema.options.map((tipo) => {
          const delTipo = categorias.data.filter((categoria) => categoria.tipo === tipo)

          return (
            <div key={tipo} className="space-y-2">
              <h3 className="text-muted-foreground text-sm">{PLURAL_DE_TIPO_DE_CATEGORIA[tipo]}</h3>

              {delTipo.length === 0 ? (
                <p className="text-muted-foreground text-sm">Ninguna todavía.</p>
              ) : (
                <ul className="space-y-2">
                  {delTipo.map((categoria) => (
                    <Fila
                      key={categoria.id}
                      categoria={categoria}
                      hermanas={delTipo.filter(({ id }) => id !== categoria.id)}
                    />
                  ))}
                </ul>
              )}
            </div>
          )
        })}

      <Nueva />
    </section>
  )
}

type Modo = 'ver' | 'editar' | 'borrar'

const Fila = ({ categoria, hermanas }: { categoria: Categoria; hermanas: Categoria[] }) => {
  const [modo, setModo] = useState<Modo>('ver')

  return (
    <li className="rounded-lg border border-border bg-card p-3">
      {modo === 'editar' ? (
        <Edicion categoria={categoria} onCerrar={() => setModo('ver')} />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={cn('size-2.5 shrink-0 rounded-full', fondoDeColor[categoria.color])}
                aria-hidden
              />
              <div className="min-w-0 space-y-0.5">
                <p className="truncate">{categoria.nombre}</p>
                <p className="text-muted-foreground text-xs">
                  {categoria.movimientos === 1
                    ? '1 movimiento'
                    : `${categoria.movimientos} movimientos`}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Editar ${categoria.nombre}`}
                onClick={() => setModo('editar')}
              >
                <Pencil aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Borrar ${categoria.nombre}`}
                onClick={() => setModo(modo === 'borrar' ? 'ver' : 'borrar')}
              >
                <X aria-hidden />
              </Button>
            </div>
          </div>

          {modo === 'borrar' && (
            <Borrado categoria={categoria} hermanas={hermanas} onCerrar={() => setModo('ver')} />
          )}
        </>
      )}
    </li>
  )
}

/**
 * El tipo no se edita, y no es un olvido: darlo vuelta con movimientos cargados
 * daría vuelta el signo de meses ya cerrados y el balance del mes pasado
 * cambiaría solo. Una categoría con el tipo mal y sin movimientos se borra y se
 * crea de nuevo.
 */
const Edicion = ({ categoria, onCerrar }: { categoria: Categoria; onCerrar: () => void }) => {
  const [nombre, setNombre] = useState(categoria.nombre)
  const [color, setColor] = useState<Color>(categoria.color)
  const guardar = useGuardarCategoria()

  return (
    <form
      className="space-y-3"
      onSubmit={(evento) => {
        evento.preventDefault()
        guardar.mutate({ id: categoria.id, nombre: nombre.trim(), color }, { onSuccess: onCerrar })
      }}
    >
      <Input
        value={nombre}
        onChange={(evento) => setNombre(evento.target.value)}
        maxLength={LIMITES.nombre}
        aria-label="Nombre"
        autoFocus
      />

      <SelectorColor valor={color} onElegir={setColor} />

      <p className="text-muted-foreground text-xs">
        {NOMBRE_DE_TIPO_DE_CATEGORIA[categoria.tipo]} — el tipo no se puede cambiar.
      </p>

      <div className="flex gap-2">
        <Button type="submit" disabled={!nombre.trim() || guardar.isPending}>
          Guardar
        </Button>
        <Button type="button" variant="ghost" onClick={onCerrar}>
          Cancelar
        </Button>
      </div>

      {guardar.isError && (
        <p role="alert" className="text-destructive text-sm">
          {guardar.error.message}
        </p>
      )}
    </form>
  )
}

/**
 * Con movimientos hay que decir a dónde van antes de borrar. Es lo que hace
 * falta para fusionar "Súper" con "Supermercado", que es el único motivo real
 * para borrar una categoría que se usó.
 *
 * El destino solo puede ser del mismo tipo (por eso `hermanas`): mandar egresos
 * a una categoría de ingreso daría vuelta el signo de todos.
 */
const Borrado = ({
  categoria,
  hermanas,
  onCerrar,
}: {
  categoria: Categoria
  hermanas: Categoria[]
  onCerrar: () => void
}) => {
  const [destino, setDestino] = useState(hermanas[0]?.id ?? 0)
  const borrar = useBorrarCategoria()
  const enUso = categoria.movimientos > 0

  return (
    <div className="mt-3 space-y-3 border-border border-t pt-3">
      {enUso ? (
        <>
          <p className="text-sm">
            «{categoria.nombre}» tiene movimientos. Para borrarla hay que mover esos movimientos a
            otra categoría.
          </p>

          {hermanas.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No hay otra categoría de {NOMBRE_DE_TIPO_DE_CATEGORIA[categoria.tipo].toLowerCase()} a
              la que moverlos. Creá una primero.
            </p>
          ) : (
            <Select
              value={destino}
              onChange={(evento) => setDestino(Number(evento.target.value))}
              aria-label="Mover los movimientos a"
            >
              {hermanas.map(({ id, nombre }) => (
                <option key={id} value={id}>
                  {nombre}
                </option>
              ))}
            </Select>
          )}
        </>
      ) : (
        <p className="text-sm">¿Borrar «{categoria.nombre}»?</p>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="destructive"
          disabled={borrar.isPending || (enUso && hermanas.length === 0)}
          onClick={() =>
            borrar.mutate(
              { id: categoria.id, reasignarA: enUso ? destino : undefined },
              { onSuccess: onCerrar },
            )
          }
        >
          {enUso ? 'Mover y borrar' : 'Borrar'}
        </Button>

        <Button type="button" variant="ghost" onClick={onCerrar}>
          Cancelar
        </Button>
      </div>

      {borrar.isError && (
        <p role="alert" className="text-destructive text-sm">
          {borrar.error.message}
        </p>
      )}
    </div>
  )
}

const Nueva = () => {
  const [abierto, setAbierto] = useState(false)
  const [nombre, setNombre] = useState('')
  const [tipo, setTipo] = useState<TipoCategoria>('egreso')
  const [color, setColor] = useState<Color | null>(null)
  const crear = useCrearCategoria()

  // Sin elegir nada, el color sale del nombre con el mismo hash estable del
  // backend: el camino común no tiene ninguna decisión que tomar, y el que
  // quiera otro lo cambia.
  const elegido = color ?? colorPorNombre(nombre)

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        <Plus aria-hidden />
        Nueva categoría
      </Button>
    )
  }

  return (
    <form
      className="space-y-3 rounded-lg border border-border bg-card p-3"
      onSubmit={(evento) => {
        evento.preventDefault()
        crear.mutate(
          { nombre: nombre.trim(), tipo, color: elegido },
          {
            onSuccess: () => {
              setNombre('')
              setColor(null)
              setAbierto(false)
            },
          },
        )
      }}
    >
      <Input
        value={nombre}
        onChange={(evento) => setNombre(evento.target.value)}
        maxLength={LIMITES.nombre}
        placeholder="Nombre de la categoría"
        aria-label="Nombre de la categoría"
        autoFocus
      />

      <Select
        value={tipo}
        onChange={(evento) => setTipo(tipoCategoriaSchema.parse(evento.target.value))}
        aria-label="Tipo"
      >
        {tipoCategoriaSchema.options.map((opcion) => (
          <option key={opcion} value={opcion}>
            {NOMBRE_DE_TIPO_DE_CATEGORIA[opcion]}
          </option>
        ))}
      </Select>

      {tipo === 'ahorro' && (
        <p className="text-muted-foreground text-xs">
          Un fondo de ahorro: cada movimiento lleva los dólares que entran o salen, y no cuenta como
          gasto.
        </p>
      )}

      <SelectorColor valor={elegido} onElegir={(nuevo) => setColor(colorSchema.parse(nuevo))} />

      <div className="flex gap-2">
        <Button type="submit" disabled={!nombre.trim() || crear.isPending}>
          Agregar
        </Button>
        <Button type="button" variant="ghost" onClick={() => setAbierto(false)}>
          Cancelar
        </Button>
      </div>

      {crear.isError && (
        <p role="alert" className="text-destructive text-sm">
          {crear.error.message}
        </p>
      )}
    </form>
  )
}
