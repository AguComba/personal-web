import { GripVertical, Pause, Play, RotateCcw } from 'lucide-react'
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { cn } from '@/lib/utils.ts'
import { enCurso, usePomodoro } from './contexto.ts'
import { formatear, NOMBRE_DE_FASE, TEXTO_DE_FASE } from './pomodoro.ts'

type Posicion = { x: number; y: number }

/** Dónde quedó el widget la última vez que se arrastró. Vive fuera del estado
 * del pomodoro (`almacenamiento.ts`) porque es una preferencia de la interfaz,
 * no del timer: mezclarlas obligaría al esquema Zod del dominio a saber de
 * píxeles de pantalla. */
const CLAVE_POSICION = 'pomodoro-flotante-posicion'

const leerPosicion = (): Posicion | null => {
  try {
    const guardado = localStorage.getItem(CLAVE_POSICION)
    if (!guardado) return null

    const { x, y } = JSON.parse(guardado)
    return typeof x === 'number' && typeof y === 'number' ? { x, y } : null
  } catch {
    return null
  }
}

const guardarPosicion = (posicion: Posicion) => {
  try {
    localStorage.setItem(CLAVE_POSICION, JSON.stringify(posicion))
  } catch {
    // Sin espacio o bloqueado: se pierde la posición para la próxima carga y
    // el widget sigue arrastrándose igual, como en almacenamiento.ts.
  }
}

const acotar = (valor: number, min: number, max: number) =>
  Math.min(Math.max(valor, min), Math.max(max, min))

/**
 * RF-P6 en su cara visible: el timer sigue corriendo al navegar a otro
 * módulo, pero sin esto solo se sabía entrando de nuevo a `/pomodoro`.
 *
 * Se esconde en dos casos: en `/pomodoro` mismo (ya está el reloj grande) y
 * cuando no hay sesión en curso (sin arrancar nunca, o recién reiniciada) —
 * fijar un rincón vacío no aporta nada.
 */
export const Flotante = () => {
  const { pathname } = useLocation()
  const pomodoro = usePomodoro()
  const { corriendo, fase, iniciar, pausar, reiniciar, restante } = pomodoro

  // Se esconde en las dos pantallas que ya muestran la sesión: `/pomodoro`, que
  // tiene el reloj grande, y la home, que muestra el estado por RF-H3. Tapar
  // con un widget flotante lo mismo que la pantalla ya dice es ruido.
  const visible = pathname !== '/pomodoro' && pathname !== '/' && enCurso(pomodoro)

  const contenedor = useRef<HTMLDivElement>(null)
  const [posicion, setPosicion] = useState(leerPosicion)
  const [arrastrando, setArrastrando] = useState(false)
  // El drag lee y escribe estas dos en cada `pointermove`: van en refs y no en
  // estado para no forzar un render de React sesenta veces por segundo.
  const offset = useRef<Posicion>({ x: 0, y: 0 })
  const posicionActual = useRef(posicion)

  useEffect(() => {
    posicionActual.current = posicion
  }, [posicion])

  // Solo al aparecer: si la ventana se achicó (rotar el celular) desde el
  // último arrastre, el widget guardado puede haber quedado fuera de pantalla.
  // No depende de `posicion` a propósito — reclamar en cada `pointermove` de
  // un arrastre en curso sería trabajo de sobra, porque `mover` ya acota ahí.
  useEffect(() => {
    const elemento = contenedor.current
    if (!visible || !elemento || !posicionActual.current) return

    const rect = elemento.getBoundingClientRect()
    const acotada = {
      x: acotar(posicionActual.current.x, 0, window.innerWidth - rect.width),
      y: acotar(posicionActual.current.y, 0, window.innerHeight - rect.height),
    }

    if (acotada.x !== posicionActual.current.x || acotada.y !== posicionActual.current.y) {
      setPosicion(acotada)
    }
  }, [visible])

  useEffect(() => {
    if (!arrastrando) return

    const mover = (evento: PointerEvent) => {
      const elemento = contenedor.current
      if (!elemento) return

      const rect = elemento.getBoundingClientRect()
      setPosicion({
        x: acotar(evento.clientX - offset.current.x, 0, window.innerWidth - rect.width),
        y: acotar(evento.clientY - offset.current.y, 0, window.innerHeight - rect.height),
      })
    }

    const soltar = () => {
      setArrastrando(false)
      if (posicionActual.current) guardarPosicion(posicionActual.current)
    }

    document.addEventListener('pointermove', mover)
    document.addEventListener('pointerup', soltar)

    return () => {
      document.removeEventListener('pointermove', mover)
      document.removeEventListener('pointerup', soltar)
    }
  }, [arrastrando])

  const iniciarArrastre = (evento: ReactPointerEvent) => {
    const rect = contenedor.current?.getBoundingClientRect()
    if (!rect) return

    offset.current = { x: evento.clientX - rect.left, y: evento.clientY - rect.top }
    setArrastrando(true)
  }

  if (!visible) return null

  return (
    // role="timer" y no "status": ese es el que trae aria-live="off" por
    // default, así el lector de pantalla no anuncia el segundero entero.
    <div
      ref={contenedor}
      role="timer"
      style={posicion ? { left: posicion.x, top: posicion.y } : undefined}
      className={cn(
        'fixed z-20 flex select-none items-center gap-1 rounded-md border border-border bg-card py-1 pr-1 pl-1',
        !posicion && 'top-20 right-4 md:top-4',
      )}
    >
      {/* Agarre de arrastre: separado del tiempo y de los botones para que
          apretar y soltar ahí adentro siga siendo un tap normal. */}
      <div
        aria-hidden
        onPointerDown={iniciarArrastre}
        className="grid h-11 w-5 shrink-0 touch-none place-items-center text-muted-foreground active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </div>

      <Link to="/pomodoro" className="flex flex-col leading-tight pr-2">
        <span className={cn('font-medium text-xs', TEXTO_DE_FASE[fase])}>
          {NOMBRE_DE_FASE[fase]}
          {corriendo ? '' : ' en pausa'}
        </span>
        <span className="font-medium text-lg tabular-nums">{formatear(restante)}</span>
      </Link>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        onClick={corriendo ? pausar : iniciar}
        aria-label={corriendo ? 'Pausar' : 'Reanudar'}
      >
        {corriendo ? <Pause aria-hidden /> : <Play aria-hidden />}
      </Button>

      <Button type="button" size="icon" variant="ghost" onClick={reiniciar} aria-label="Reiniciar">
        <RotateCcw aria-hidden />
      </Button>
    </div>
  )
}
