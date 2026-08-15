import { Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import { Ajustes } from '@/pomodoro/Ajustes.tsx'
import { usePomodoro } from '@/pomodoro/contexto.ts'
import { Reloj } from '@/pomodoro/Reloj.tsx'

/**
 * La pantalla del pomodoro (etapa 1). El estado no vive acá sino en
 * `<ProveedorPomodoro>`, montado sobre las rutas: entrar y salir de esta
 * pantalla no toca el timer.
 *
 * El encabezado es `sr-only` porque la cifra ya dice de qué pantalla se trata,
 * y un título más arriba del reloj lo empujaría abajo del pliegue en el celular.
 */
export const Pomodoro = () => {
  const { corriendo, iniciar, pausar, reiniciar, terminado } = usePomodoro()

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-8">
      <h1 className="sr-only">Pomodoro</h1>

      <Reloj />

      {/* RF-P2. El botón principal alterna, que es lo que hace que arrancar y
          frenar sean el mismo tap y no haya que buscar cuál de los dos toca. */}
      <div className="flex gap-3">
        <Button type="button" onClick={corriendo ? pausar : iniciar} className="min-w-36">
          {corriendo ? <Pause aria-hidden /> : <Play aria-hidden />}
          {corriendo ? 'Pausar' : terminado ? 'Empezar de nuevo' : 'Iniciar'}
        </Button>

        <Button type="button" variant="outline" onClick={reiniciar}>
          <RotateCcw aria-hidden />
          Reiniciar
        </Button>
      </div>

      <Ajustes />
    </div>
  )
}
