import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { usePomodoro } from './contexto.ts'
import { type Configuracion, LIMITES } from './pomodoro.ts'

type Campo = keyof Configuracion

const CAMPOS: { nombre: Campo; etiqueta: string; unidad: string }[] = [
  { nombre: 'foco', etiqueta: 'Foco', unidad: 'minutos' },
  { nombre: 'descanso', etiqueta: 'Descanso', unidad: 'minutos' },
  { nombre: 'repeticiones', etiqueta: 'Repeticiones', unidad: 'ciclos' },
]

// Las reglas salen de los mismos límites que valida Zod al leer localStorage:
// una sola tabla en pomodoro.ts y ningún número escrito dos veces.
const reglas = (nombre: Campo) => {
  const { min, max } = LIMITES[nombre]

  return {
    valueAsNumber: true,
    required: 'Poné un número.',
    min: { value: min, message: `Mínimo ${min}.` },
    max: { value: max, message: `Máximo ${max}.` },
    validate: (valor: number) => Number.isInteger(valor) || 'Tiene que ser un número entero.',
  }
}

/**
 * RF-P1: las duraciones y la cantidad de repeticiones.
 *
 * Guardar vuelve la sesión al primer foco, y se avisa antes de tocar nada: es
 * la consecuencia de cambiar la duración de una fase que podría estar corriendo.
 */
export const Ajustes = () => {
  const { configuracion, configurar } = usePomodoro()
  const { formState, handleSubmit, register, reset } = useForm<Configuracion>({
    defaultValues: configuracion,
  })

  const enviar = handleSubmit((valores) => {
    configurar(valores)
    // Deja el formulario limpio contra lo recién guardado, así el botón se
    // vuelve a deshabilitar hasta el próximo cambio.
    reset(valores)
  })

  return (
    <section className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-card p-4">
      <div className="space-y-1">
        <h2 className="font-medium text-sm">Configuración</h2>
        <p className="text-muted-foreground text-xs">Configurar vuelve la sesión al primer foco.</p>
      </div>

      <form onSubmit={enviar} noValidate className="space-y-4">
        {CAMPOS.map(({ nombre, etiqueta, unidad }) => {
          const error = formState.errors[nombre]?.message

          return (
            <div key={nombre} className="space-y-1">
              <label
                htmlFor={`pomodoro-${nombre}`}
                className="flex items-baseline justify-between gap-2"
              >
                <span className="text-sm">{etiqueta}</span>
                <span className="text-muted-foreground text-xs">{unidad}</span>
              </label>

              <Input
                {...register(nombre, reglas(nombre))}
                id={`pomodoro-${nombre}`}
                type="number"
                inputMode="numeric"
                min={LIMITES[nombre].min}
                max={LIMITES[nombre].max}
                aria-invalid={error !== undefined}
                className="tabular-nums"
              />

              {error && (
                <p role="alert" className="text-destructive text-sm">
                  {error}
                </p>
              )}
            </div>
          )
        })}

        <Button type="submit" disabled={!formState.isDirty} className="w-full">
          Configurar
        </Button>
      </form>
    </section>
  )
}
