import { useState } from 'react'
import { Textarea } from '@/components/ui/textarea.tsx'
import { cn } from '@/lib/utils.ts'
import { LIMITES } from './notas.ts'
import { Vista } from './Vista.tsx'

/**
 * RF-N2: texto plano a la izquierda, preview a la derecha. Sin WYSIWYG.
 *
 * En el celular no entran dos columnas, así que son dos solapas; en `md:` se
 * ven las dos a la vez y las solapas se esconden. Es el mismo árbol con clases
 * responsive: montar y desmontar el `<textarea>` al cambiar de ancho perdería
 * la posición del cursor.
 *
 * No son `role="tab"` de verdad justamente por eso: en desktop los dos paneles
 * están visibles al mismo tiempo, y un tablist donde no hay nada oculto miente.
 * Dos botones con `aria-pressed` describen lo que realmente pasa en cada ancho.
 */
export const Editor = ({
  contenido,
  onCambiar,
}: {
  contenido: string
  onCambiar: (contenido: string) => void
}) => {
  const [solapa, setSolapa] = useState<'escribir' | 'vista'>('escribir')

  const claseSolapa = (propia: 'escribir' | 'vista') =>
    cn(
      'min-h-11 flex-1 rounded-md px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      solapa === propia ? 'bg-accent text-foreground' : 'text-muted-foreground',
    )

  return (
    <div className="space-y-2">
      {/* Sin etiqueta de grupo: los dos botones se nombran solos y su
          `aria-pressed` ya dice cuál está puesto. */}
      <div className="flex gap-1 md:hidden">
        <button
          type="button"
          onClick={() => setSolapa('escribir')}
          aria-pressed={solapa === 'escribir'}
          className={claseSolapa('escribir')}
        >
          Escribir
        </button>
        <button
          type="button"
          onClick={() => setSolapa('vista')}
          aria-pressed={solapa === 'vista'}
          className={claseSolapa('vista')}
        >
          Vista previa
        </button>
      </div>

      <div className="md:grid md:grid-cols-2 md:gap-4">
        <Textarea
          value={contenido}
          onChange={(evento) => onCambiar(evento.target.value)}
          maxLength={LIMITES.contenido}
          placeholder="Escribí en Markdown…"
          aria-label="Contenido de la nota"
          className={cn(solapa === 'escribir' ? 'block' : 'hidden', 'md:block')}
        />

        {/* El preview copia el alto y el borde del campo para que en desktop las
            dos columnas midan igual y el ojo las lea como un solo bloque. */}
        <div
          className={cn(
            'min-h-64 overflow-x-auto rounded-md border border-border px-3 py-2',
            solapa === 'vista' ? 'block' : 'hidden',
            'md:block',
          )}
        >
          <Vista contenido={contenido} />
        </div>
      </div>
    </div>
  )
}
