import { CalendarDays } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { AltaRapida } from '@/tareas/AltaRapida.tsx'
import { useAgenda } from '@/tareas/consultas.ts'
import { Cargando, ErrorDeCarga } from '@/tareas/estados.tsx'
import { Grupo } from '@/tareas/Grupo.tsx'
import { type Agenda, agendaVacia, GRUPOS } from '@/tareas/tareas.ts'

/**
 * RF-T3: la vista de lista, que es la pantalla principal del módulo.
 *
 * **`/tareas` es la agenda y no un menú**, igual que `/finanzas` es la carga
 * rápida: lo que uno viene a hacer acá es ver qué falta y anotar algo, y el
 * calendario —que se mira una vez por semana— se banca estar a un tap.
 *
 * Los cinco montones y su orden salen de `GRUPOS`, no de cinco bloques escritos
 * a mano: el que está vacío no se dibuja.
 */
export const Tareas = () => {
  const agenda = useAgenda()

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-medium text-xl">Tareas</h1>

        <Button asChild variant="outline">
          <Link to="/tareas/calendario">
            <CalendarDays aria-hidden />
            Calendario
          </Link>
        </Button>
      </div>

      <AltaRapida />

      {agenda.isPending && <Cargando />}

      {agenda.error && (
        <ErrorDeCarga mensaje={agenda.error.message} onReintentar={() => agenda.refetch()} />
      )}

      {agenda.data && <Montones agenda={agenda.data} />}
    </div>
  )
}

const Montones = ({ agenda }: { agenda: Agenda }) => {
  if (agendaVacia(agenda)) {
    return (
      <p className="text-muted-foreground text-sm">
        No tenés nada pendiente. Escribí arriba lo primero que no te quieras olvidar.
      </p>
    )
  }

  return (
    <div className="space-y-6">
      {GRUPOS.map(({ clave, titulo }) => (
        <Grupo
          key={clave}
          titulo={titulo}
          tareas={agenda[clave]}
          hoy={agenda.hoy}
          vencido={clave === 'vencidas'}
        />
      ))}
    </div>
  )
}
