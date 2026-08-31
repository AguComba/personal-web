import { ArrowLeft } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { SelectorMes } from '@/components/SelectorMes.tsx'
import { fechaLarga, hoy as hoyEnCordoba, mesActual, mesDe } from '@/dominio/fechas.ts'
import { AltaRapida } from '@/tareas/AltaRapida.tsx'
import { Calendario } from '@/tareas/Calendario.tsx'
import { useTareasDelMes } from '@/tareas/consultas.ts'
import { Cargando, ErrorDeCarga } from '@/tareas/estados.tsx'
import { ItemTarea } from '@/tareas/ItemTarea.tsx'
import type { Tarea } from '@/tareas/tareas.ts'

/**
 * RF-T4: la vista de calendario mensual.
 *
 * **El mes y el día elegido viven en la URL**, como los filtros del listado de
 * notas y el mes del de movimientos: es lo que hace que el botón atrás del
 * celular deshaga un cambio de mes en vez de salir del módulo, y que volver
 * desde una tarea devuelva el calendario como estaba.
 *
 * El día elegido es un valor derivado y no un estado: si el `?dia=` de la URL no
 * cae en el mes que se está mirando —porque se pasó de mes— vale el default de
 * ese mes. Sincronizarlos con un efecto dejaría un render con el día del mes
 * anterior seleccionado.
 */
export const CalendarioTareas = () => {
  const [params, setParams] = useSearchParams()

  const hoy = hoyEnCordoba()
  const mes = params.get('mes') ?? mesActual()
  const pedido = params.get('dia')

  // El mes en curso abre en hoy; cualquier otro, en su primer día.
  const porDefecto = mesDe(hoy) === mes ? hoy : `${mes}-01`
  const dia = pedido !== null && mesDe(pedido) === mes ? pedido : porDefecto

  const cambiar = (cambios: Record<string, string>) => {
    setParams(new URLSearchParams({ mes, ...cambios }), { replace: true })
  }

  const tareas = useTareasDelMes(mes)

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        to="/tareas"
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Tareas
      </Link>

      <SelectorMes mes={mes} onCambiar={(nuevo) => setParams({ mes: nuevo }, { replace: true })} />

      {tareas.isPending && <Cargando />}

      {tareas.error && (
        <ErrorDeCarga mensaje={tareas.error.message} onReintentar={() => tareas.refetch()} />
      )}

      {tareas.data && (
        <>
          <Calendario
            mes={mes}
            tareas={tareas.data}
            hoy={hoy}
            seleccionado={dia}
            onSeleccionar={(elegido) => cambiar({ dia: elegido })}
          />

          <DelDia dia={dia} hoy={hoy} tareas={tareas.data.filter(({ fecha }) => fecha === dia)} />
        </>
      )}
    </div>
  )
}

/**
 * El detalle del día elegido. Es lo que hace que el calendario sirva en el
 * celular, donde la celda solo alcanza para un punto por tarea, y es también de
 * donde se crea una tarea ya fechada: el `AltaRapida` de acá nace con la fecha
 * del día, así que anotar algo para el jueves es tocar el jueves y escribir.
 */
const DelDia = ({ dia, hoy, tareas }: { dia: string; hoy: string; tareas: Tarea[] }) => (
  <section className="space-y-3 border-border border-t pt-4">
    <h2 className="font-medium text-sm first-letter:uppercase">{fechaLarga(dia)}</h2>

    <AltaRapida fecha={dia} />

    {tareas.length === 0 ? (
      <p className="text-muted-foreground text-sm">No hay nada para este día.</p>
    ) : (
      <ul className="space-y-2">
        {tareas.map((tarea) => (
          <ItemTarea key={tarea.id} tarea={tarea} hoy={hoy} desde="calendario" />
        ))}
      </ul>
    )}
  </section>
)
