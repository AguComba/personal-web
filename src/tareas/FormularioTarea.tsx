import { useState } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Textarea } from '@/components/ui/textarea.tsx'
import { hoy, sumarDias } from '@/dominio/fechas.ts'
import { LIMITES, type Tarea } from './tareas.ts'

export type ValoresTarea = {
  titulo: string
  descripcion: string | null
  fecha: string | null
}

/**
 * RF-T1 (alta completa), RF-T5 (reprogramar) y la edición del título y la
 * descripción.
 *
 * **Con botón de guardar y sin autoguardado**, como el formulario de un
 * movimiento y a diferencia del editor de notas: los tres campos entran en una
 * pantalla y no hay nada que perder si uno se va a la mitad. Lo que sí se puede
 * anotar sin confirmar nada es el título suelto, y para eso está `AltaRapida`.
 *
 * La fecha es un `<input type="date">` nativo: su valor es literalmente
 * `YYYY-MM-DD`, que es lo que guarda la base, así que entre el campo y la API no
 * hay ninguna conversión ni zona horaria. Y en el celular abre el calendario del
 * sistema.
 */
export const FormularioTarea = ({
  tarea,
  fechaInicial,
  onGuardar,
  guardando,
  error,
}: {
  tarea?: Tarea
  /** Con qué fecha nace una tarea creada desde un día del calendario. */
  fechaInicial?: string
  onGuardar: (valores: ValoresTarea) => void
  guardando: boolean
  error?: string
}) => {
  const [titulo, setTitulo] = useState(tarea?.titulo ?? '')
  const [descripcion, setDescripcion] = useState(tarea?.descripcion ?? '')
  const [fecha, setFecha] = useState(tarea?.fecha ?? fechaInicial ?? '')
  const [aviso, setAviso] = useState<string | null>(null)

  const enviar = () => {
    const limpio = titulo.trim()

    if (!limpio) {
      setAviso('Escribí de qué se trata la tarea.')
      return
    }

    setAviso(null)

    onGuardar({
      titulo: limpio,
      descripcion: descripcion.trim() || null,
      // El campo vacío es `null` y no `''`: es lo que devuelve la tarea a los
      // pendientes sin fecha.
      fecha: fecha || null,
    })
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(evento) => {
        evento.preventDefault()
        enviar()
      }}
    >
      <div className="space-y-1">
        <label htmlFor="tarea-titulo" className="text-muted-foreground text-sm">
          Título
        </label>
        <Input
          id="tarea-titulo"
          value={titulo}
          onChange={(evento) => {
            setTitulo(evento.target.value)
            setAviso(null)
          }}
          maxLength={LIMITES.titulo}
          aria-invalid={aviso !== null}
          autoFocus={tarea === undefined}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="tarea-fecha" className="text-muted-foreground text-sm">
          Fecha <span className="text-xs">(opcional)</span>
        </label>

        <Input
          id="tarea-fecha"
          type="date"
          value={fecha}
          onChange={(evento) => setFecha(evento.target.value)}
          className="tabular-nums"
        />

        <AtajosDeFecha actual={fecha} onElegir={setFecha} />
      </div>

      <div className="space-y-1">
        <label htmlFor="tarea-descripcion" className="text-muted-foreground text-sm">
          Descripción <span className="text-xs">(opcional)</span>
        </label>
        <Textarea
          id="tarea-descripcion"
          value={descripcion}
          onChange={(evento) => setDescripcion(evento.target.value)}
          maxLength={LIMITES.descripcion}
          className="min-h-32"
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

/**
 * RF-T5 en mobile. Reprogramar es casi siempre correr algo un día o una semana,
 * y hacerlo en el calendario del sistema son tres taps y un mes que a veces hay
 * que pasar. Estos son uno.
 *
 * "Sin fecha" está en la misma fila a propósito: es la otra mitad de
 * reprogramar — sacarle la fecha a algo que no va a pasar esta semana lo saca
 * del calendario sin borrarlo.
 */
const AtajosDeFecha = ({
  actual,
  onElegir,
}: {
  actual: string
  onElegir: (fecha: string) => void
}) => {
  const desde = hoy()

  const atajos = [
    { etiqueta: 'Hoy', fecha: desde },
    { etiqueta: 'Mañana', fecha: sumarDias(desde, 1) },
    { etiqueta: 'En una semana', fecha: sumarDias(desde, 7) },
    { etiqueta: 'Sin fecha', fecha: '' },
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {atajos.map(({ etiqueta, fecha }) => (
        <Button
          key={etiqueta}
          type="button"
          variant={actual === fecha ? 'default' : 'outline'}
          onClick={() => onElegir(fecha)}
        >
          {etiqueta}
        </Button>
      ))}
    </div>
  )
}
