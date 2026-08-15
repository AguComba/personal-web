import { ChevronDown, X } from 'lucide-react'
import { type KeyboardEvent, useId, useState } from 'react'
import { Input } from '@/components/ui/input.tsx'
import { colorPorNombre } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'
import { Chip } from './Chip.tsx'
import { agregarTags, LIMITES, normalizarTag, separarTags } from './notas.ts'

/**
 * RF-N3: los tags se crean al vuelo al escribirlos, sin cortar el flujo de
 * escritura. No hay selector de color ni ABM de tags: el color sale del nombre
 * con `colorPorNombre` —el mismo hash que usa el backend— así que el chip ya se
 * ve del color definitivo antes de guardarse.
 *
 * **Las sugerencias son una lista propia y no un `<datalist>`.** El desplegable
 * del datalist lo dibuja el navegador con su propio tema —fondo negro, tipografía
 * ajena, sin los puntos de color— y no hay CSS que lo alcance. Escribirlo cuesta
 * el teclado y el foco, y a cambio los tags se ven acá como se ven en todo el
 * resto de la app.
 */
export const CampoTags = ({
  tags,
  sugerencias,
  onCambiar,
}: {
  tags: string[]
  sugerencias: string[]
  onCambiar: (tags: string[]) => void
}) => {
  const [texto, setTexto] = useState('')
  const [abierto, setAbierto] = useState(false)
  const [resaltada, setResaltada] = useState(-1)
  const idLista = useId()

  const disponibles = sugerencias.filter((nombre) => !tags.includes(nombre))
  const filtradas = disponibles.filter((nombre) => nombre.includes(normalizarTag(texto)))
  const lleno = tags.length >= LIMITES.tagsPorNota
  const desplegada = abierto && !lleno && filtradas.length > 0

  const confirmar = (valor = texto) => {
    const nuevos = separarTags(valor)
    if (nuevos.length > 0) onCambiar(agregarTags(tags, nuevos))

    setTexto('')
    setResaltada(-1)
  }

  const escribir = (valor: string) => {
    setTexto(valor)
    setAbierto(true)
    // Lo que se venía resaltando ya no es lo mismo que se está filtrando.
    setResaltada(-1)
  }

  const mover = (paso: number) => {
    setAbierto(true)
    if (filtradas.length === 0) return

    // Las paradas son -1 (nada resaltado) y después cada opción, y el ciclo
    // envuelve: desde -1 bajar lleva a la primera y subir a la última. Se corre
    // todo un lugar para que el resto sea un módulo común y corriente.
    const paradas = filtradas.length + 1

    setResaltada((actual) => ((actual + 1 + paso + paradas) % paradas) - 1)
  }

  const alTeclear = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault()
      mover(evento.key === 'ArrowDown' ? 1 : -1)
      return
    }

    // Enter confirma sin enviar nada: el editor no es un formulario que se manda.
    if (evento.key === 'Enter' || evento.key === ',') {
      evento.preventDefault()
      confirmar(desplegada && resaltada >= 0 ? filtradas[resaltada] : texto)
      return
    }

    if (evento.key === 'Escape') {
      setAbierto(false)
      setResaltada(-1)
      return
    }

    // Backspace con el campo vacío saca el último, que es lo que uno espera
    // después de escribir uno de más.
    if (evento.key === 'Backspace' && texto === '' && tags.length > 0) {
      onCambiar(tags.slice(0, -1))
    }
  }

  return (
    <div className="space-y-2">
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {tags.map((nombre) => (
            <li key={nombre}>
              <button
                type="button"
                onClick={() => onCambiar(tags.filter((otro) => otro !== nombre))}
                aria-label={`Quitar el tag ${nombre}`}
                className={cn(
                  'rounded-md transition-colors hover:bg-accent',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                )}
              >
                <Chip nombre={nombre} color={colorPorNombre(nombre)} className="pr-1.5">
                  <X className="size-3.5 text-muted-foreground" aria-hidden />
                </Chip>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative">
        <Input
          value={texto}
          onChange={(evento) => escribir(evento.target.value)}
          onKeyDown={alTeclear}
          onFocus={() => setAbierto(true)}
          // Sin esto, escribir un tag y salir del campo lo pierde en silencio.
          // Elegir de la lista no llega acá: esos botones se quedan con el foco.
          onBlur={() => {
            setAbierto(false)
            confirmar()
          }}
          disabled={lleno}
          maxLength={LIMITES.tag}
          role="combobox"
          aria-expanded={desplegada}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-activedescendant={
            desplegada && resaltada >= 0 ? `${idLista}-${resaltada}` : undefined
          }
          placeholder={lleno ? `Máximo ${LIMITES.tagsPorNota} tags` : 'Agregar un tag y Enter…'}
          aria-label="Tags de la nota"
          className={cn(disponibles.length > 0 && 'pr-11')}
        />

        {/* Solo si hay algo para desplegar: una flecha que no abre nada hace
            pensar que algo se rompió, y en la primera nota no hay ningún tag. */}
        {disponibles.length > 0 && !lleno && (
          <button
            type="button"
            // `mousedown` y no `click`: para cuando el click termina, el input ya
            // perdió el foco y `onBlur` cerró la lista, así que el toggle vería
            // el estado al revés y no abriría nunca.
            onMouseDown={(evento) => {
              evento.preventDefault()
              setAbierto((estaba) => !estaba)
            }}
            aria-label={desplegada ? 'Cerrar los tags usados' : 'Ver los tags usados'}
            className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronDown
              className={cn('size-4 transition-transform', desplegada && 'rotate-180')}
              aria-hidden
            />
          </button>
        )}

        {/* Un popover es de lo poco que lleva sombra en este sistema: flota de
            verdad, y sobre el fondo oscuro un borde solo no lo despega. */}
        <ul
          id={idLista}
          // Vive siempre en el árbol aunque no se vea: `aria-controls` apunta acá.
          hidden={!desplegada}
          className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-md"
        >
          {filtradas.map((nombre, i) => (
            <li key={nombre}>
              <button
                type="button"
                id={`${idLista}-${i}`}
                // Igual que la flecha: el `blur` del input llega antes que el
                // click y cerraría la lista antes de que se elija nada.
                onMouseDown={(evento) => {
                  evento.preventDefault()
                  confirmar(nombre)
                }}
                onMouseEnter={() => setResaltada(i)}
                className={cn(
                  'flex min-h-11 w-full items-center rounded-md px-2 text-left transition-colors',
                  resaltada === i && 'bg-accent',
                )}
              >
                <Chip nombre={nombre} color={colorPorNombre(nombre)} className="border-none" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
