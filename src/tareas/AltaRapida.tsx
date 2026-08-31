import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useCrearTarea } from './consultas.ts'
import { LIMITES } from './tareas.ts'

/**
 * RF-T1: "anotar un pendiente sin tener que definir todo de entrada".
 *
 * Es el equivalente de la carga rápida de finanzas y por el mismo motivo: lo que
 * se hace veinte veces por semana es anotar un título suelto, y mandar eso a un
 * formulario de tres campos es lo que hace que uno termine anotándolo en otro
 * lado. Se escribe, Enter, y la tarea queda en "Sin fecha".
 *
 * La fecha se le pone después —tocando la tarea, o creándola desde un día del
 * calendario—, que es cuando uno realmente sabe para cuándo es.
 */
export const AltaRapida = ({ fecha }: { fecha?: string }) => {
  const [titulo, setTitulo] = useState('')
  const crear = useCrearTarea()

  const enviar = () => {
    const limpio = titulo.trim()
    if (!limpio) return

    // El campo se vacía al mandar y no al confirmar: anotar tres pendientes
    // seguidos no puede depender de que la Pi conteste entre uno y otro. Si
    // falla, el error queda abajo y el texto se vuelve a escribir.
    setTitulo('')
    crear.mutate({ titulo: limpio, fecha })
  }

  return (
    <form
      className="space-y-2"
      onSubmit={(evento) => {
        evento.preventDefault()
        enviar()
      }}
    >
      <div className="flex gap-2">
        <Input
          value={titulo}
          onChange={(evento) => setTitulo(evento.target.value)}
          placeholder="Anotar un pendiente…"
          maxLength={LIMITES.titulo}
          aria-label="Nueva tarea"
        />

        <Button type="submit" size="icon" aria-label="Agregar" disabled={!titulo.trim()}>
          <Plus aria-hidden />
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
