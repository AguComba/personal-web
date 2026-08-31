import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { cn } from '@/lib/utils.ts'
import { agruparPorDia, DIAS_DE_LA_SEMANA, semanasDelMes } from './calendario.ts'
import { useGuardarTarea } from './consultas.ts'
import type { Tarea } from './tareas.ts'

/**
 * RF-T4: la grilla mensual con las tareas ubicadas en su día, y RF-T5 en
 * desktop: arrastrar una tarea a otro día la reprograma.
 *
 * **La celda muestra puntos en el celular y títulos en `md:`.** Siete columnas
 * en una pantalla de 360px dan unos 50px por día: un título recortado ahí no se
 * lee, y un punto por tarea sí dice lo único que se necesita de un vistazo, que
 * es qué días están cargados. El detalle del día se lee en el panel de abajo.
 *
 * **El arrastre es solo de mouse.** Los `useDraggable` van con `disabled` cuando
 * el puntero es grueso: en una pantalla táctil, un arrastre de 8px es un scroll,
 * y RF-T5 ya está cumplido en mobile por la fecha del formulario y sus atajos.
 */
export const Calendario = ({
  mes,
  tareas,
  hoy,
  seleccionado,
  onSeleccionar,
}: {
  mes: string
  tareas: Tarea[]
  hoy: string
  seleccionado: string
  onSeleccionar: (dia: string) => void
}) => {
  const guardar = useGuardarTarea()
  const puedeArrastrar = usePunteroFino()
  const porDia = agruparPorDia(tareas)

  // Sin la distancia mínima, cualquier click sobre una tarea empieza un arrastre
  // y el `onClick` que abre la tarea no llega a dispararse.
  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  const alSoltar = ({ active, over }: DragEndEvent) => {
    const dia = over?.id
    if (typeof dia !== 'string') return

    const tarea = active.data.current?.tarea as Tarea | undefined
    if (!tarea || tarea.fecha === dia) return

    guardar.mutate({ id: tarea.id, fecha: dia })
  }

  return (
    <DndContext sensors={sensores} onDragEnd={alSoltar}>
      <div className="space-y-1">
        <div className="grid grid-cols-7 gap-1">
          {DIAS_DE_LA_SEMANA.map((dia) => (
            <div key={dia} className="py-1 text-center text-muted-foreground text-xs">
              {dia}
            </div>
          ))}
        </div>

        {semanasDelMes(mes).map((semana) => (
          <div key={semana[0]} className="grid grid-cols-7 gap-1">
            {semana.map((dia) => (
              <Dia
                key={dia}
                dia={dia}
                tareas={porDia.get(dia) ?? []}
                delMes={dia.slice(0, 7) === mes}
                esHoy={dia === hoy}
                seleccionado={dia === seleccionado}
                onSeleccionar={onSeleccionar}
                puedeArrastrar={puedeArrastrar}
              />
            ))}
          </div>
        ))}
      </div>
    </DndContext>
  )
}

/** Cuántas tareas se listan en una celda de `md:` antes del "+N". */
const VISIBLES_POR_DIA = 2

const Dia = ({
  dia,
  tareas,
  delMes,
  esHoy,
  seleccionado,
  onSeleccionar,
  puedeArrastrar,
}: {
  dia: string
  tareas: Tarea[]
  delMes: boolean
  esHoy: boolean
  seleccionado: boolean
  onSeleccionar: (dia: string) => void
  puedeArrastrar: boolean
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: dia })
  const numero = Number(dia.slice(8, 10))

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'relative min-h-14 rounded-md border border-border bg-card p-1 transition-colors md:min-h-24',
        // Los días del mes de al lado se ven, porque la semana no se corta, pero
        // no compiten con los de este.
        !delMes && 'bg-transparent text-muted-foreground',
        seleccionado && 'border-primary',
        // El día donde se está por soltar: el único feedback que hace falta es
        // saber cuál va a recibir la tarea.
        isOver && 'bg-accent ring-2 ring-ring',
      )}
    >
      {/* La capa de fondo es la que selecciona el día. Va como hermana y no como
          padre del contenido porque un `<button>` no puede contener a otro, y
          las tareas de `md:` son botones. */}
      <button
        type="button"
        onClick={() => onSeleccionar(dia)}
        aria-label={`Ver el ${dia}`}
        aria-pressed={seleccionado}
        className="absolute inset-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      <div className="pointer-events-none relative space-y-1">
        <span
          className={cn(
            'flex size-6 items-center justify-center rounded-full text-xs tabular-nums',
            esHoy && 'bg-primary font-medium text-primary-foreground',
          )}
        >
          {numero}
        </span>

        {/* Celular: un punto por tarea. Dice qué días están cargados, que es lo
            único que entra en 50px de ancho. */}
        <div className="flex flex-wrap gap-0.5 md:hidden">
          {tareas.map((tarea) => (
            <span
              key={tarea.id}
              className={cn(
                'size-1.5 rounded-full',
                tarea.completadaEn === null ? 'bg-primary' : 'bg-muted-foreground/40',
              )}
            />
          ))}
        </div>

        <div className="hidden space-y-0.5 md:block">
          {tareas.slice(0, VISIBLES_POR_DIA).map((tarea) => (
            <TareaEnDia key={tarea.id} tarea={tarea} arrastrable={puedeArrastrar} />
          ))}

          {tareas.length > VISIBLES_POR_DIA && (
            <p className="px-1 text-muted-foreground text-xs">
              +{tareas.length - VISIBLES_POR_DIA}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * El título de una tarea dentro de una celda: se arrastra a otro día (RF-T5) y
 * al soltarlo sin moverlo, abre la tarea.
 *
 * Es un `<button>` y no un `<a>`: el navegador arrastra los links solos con su
 * propio DnD nativo y eso pelea con el de dnd-kit.
 */
const TareaEnDia = ({ tarea, arrastrable }: { tarea: Tarea; arrastrable: boolean }) => {
  const navegar = useNavigate()

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `tarea-${tarea.id}`,
    data: { tarea },
    disabled: !arrastrable,
  })

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={() => navegar(`/tareas/${tarea.id}?desde=calendario`)}
      title={tarea.titulo}
      className={cn(
        'pointer-events-auto block w-full truncate rounded px-1 py-0.5 text-left text-xs transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        arrastrable && 'cursor-grab',
        isDragging && 'opacity-50',
        tarea.completadaEn === null ? 'text-foreground' : 'text-muted-foreground line-through',
      )}
      {...listeners}
      {...attributes}
    >
      {tarea.titulo}
    </button>
  )
}

/**
 * Si el dispositivo tiene mouse. Es lo que decide si el arrastre existe: en
 * táctil, el gesto de arrastrar es el de scrollear.
 */
const usePunteroFino = () => {
  const [fino, setFino] = useState(() => window.matchMedia('(pointer: fine)').matches)

  useEffect(() => {
    const consulta = window.matchMedia('(pointer: fine)')
    const alCambiar = () => setFino(consulta.matches)

    consulta.addEventListener('change', alCambiar)

    return () => consulta.removeEventListener('change', alCambiar)
  }, [])

  return fino
}
