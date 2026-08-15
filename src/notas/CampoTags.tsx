import { X } from 'lucide-react'
import { type KeyboardEvent, useId, useState } from 'react'
import { Input } from '@/components/ui/input.tsx'
import { colorPorNombre } from '@/dominio/colores.ts'
import { cn } from '@/lib/utils.ts'
import { Chip } from './Chip.tsx'
import { agregarTags, LIMITES, separarTags } from './notas.ts'

/**
 * RF-N3: los tags se crean al vuelo al escribirlos, sin cortar el flujo de
 * escritura. No hay selector de color ni ABM de tags: el color sale del nombre
 * con `colorPorNombre` —el mismo hash que usa el backend— así que el chip ya se
 * ve del color definitivo antes de guardarse.
 *
 * Las sugerencias van en un `<datalist>` nativo: el navegador lo resuelve solo,
 * anda igual en el celular y no necesita un combobox propio ni una dependencia.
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
  const idLista = useId()

  const confirmar = () => {
    const nuevos = separarTags(texto)
    if (nuevos.length > 0) onCambiar(agregarTags(tags, nuevos))
    setTexto('')
  }

  const alTeclear = (evento: KeyboardEvent<HTMLInputElement>) => {
    // Enter confirma sin enviar nada: el editor no es un formulario que se manda.
    if (evento.key === 'Enter' || evento.key === ',') {
      evento.preventDefault()
      confirmar()
      return
    }

    // Backspace con el campo vacío saca el último, que es lo que uno espera
    // después de escribir uno de más.
    if (evento.key === 'Backspace' && texto === '' && tags.length > 0) {
      onCambiar(tags.slice(0, -1))
    }
  }

  const disponibles = sugerencias.filter((nombre) => !tags.includes(nombre))
  const lleno = tags.length >= LIMITES.tagsPorNota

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

      <Input
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        onKeyDown={alTeclear}
        // Sin esto, escribir un tag y salir del campo lo pierde en silencio.
        onBlur={confirmar}
        disabled={lleno}
        maxLength={LIMITES.tag}
        list={idLista}
        placeholder={lleno ? `Máximo ${LIMITES.tagsPorNota} tags` : 'Agregar un tag y Enter…'}
        aria-label="Tags de la nota"
      />

      <datalist id={idLista}>
        {disponibles.map((nombre) => (
          <option key={nombre} value={nombre} />
        ))}
      </datalist>
    </div>
  )
}
