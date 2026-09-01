import { Plus, Search, Timer } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { fechaConDia, hoy, mesActual, nombreDeMes } from '@/dominio/fechas.ts'
import { useResumen } from '@/finanzas/consultas.ts'
import { formatearMonto } from '@/finanzas/dinero.ts'
import { cn } from '@/lib/utils.ts'
import { useNotas } from '@/notas/consultas.ts'
import { ListaNotas } from '@/notas/ListaNotas.tsx'
import { enCurso, usePomodoro } from '@/pomodoro/contexto.ts'
import { formatear, NOMBRE_DE_FASE, TEXTO_DE_FASE } from '@/pomodoro/pomodoro.ts'
import { useAgenda } from '@/tareas/consultas.ts'
import { Grupo } from '@/tareas/Grupo.tsx'

/** Cuántas notas entran sin empujar el resto de la home fuera de pantalla. */
const NOTAS_EN_LA_HOME = 3

/**
 * La home "Hoy" (HU-H1 a H5): la pantalla que reemplaza el hábito de abrir
 * cuatro apps. Es la que cierra la etapa 5 y, con eso, el proyecto: si para
 * empezar el día hay que entrar a otro lado, no sirvió.
 *
 * **No tiene endpoint propio.** Se arma con la agenda, el resumen del mes y el
 * listado de notas, que ya existían y ya están en la cache de sus módulos: abrir
 * la home deja el módulo de tareas cargado y viceversa. Un `/api/home` habría
 * sido una cuarta consulta que devuelve lo mismo, con una invalidación más de
 * la que acordarse en cada mutación.
 *
 * El orden es el de la mañana y no el de los módulos: primero lo que hay que
 * hacer hoy, después lo que se anota al pasar (el gasto, el pomodoro), y al
 * final lo que se mira de vez en cuando.
 */
export const Inicio = () => (
  <div className="mx-auto max-w-2xl space-y-6">
    <header className="flex items-start justify-between gap-3">
      <div>
        <h1 className="font-medium text-xl">Hoy</h1>
        {/* En español el día de la semana va en minúscula; acá arranca una
            línea, así que la primera letra sube. */}
        <p className="text-muted-foreground text-sm first-letter:uppercase">{fechaConDia(hoy())}</p>
      </div>

      {/* RF-X1: la búsqueda global se entra desde acá. En la barra de
          navegación no cabe un sexto ítem, y buscar no es un módulo. */}
      <Button asChild variant="ghost" size="icon" aria-label="Buscar">
        <Link to="/buscar">
          <Search aria-hidden />
        </Link>
      </Button>
    </header>

    <Atajos />
    <Pendientes />
    <GastoDelMes />
    <UltimasNotas />
  </div>
)

/**
 * RF-H2 y RF-H3, las dos acciones que se hacen desde la home sin leer nada.
 *
 * La carga de gasto va como botón principal: es lo que se toca varias veces por
 * día y con esto queda a dos taps desde cualquier pantalla (P4). El pomodoro,
 * al lado, muestra la fase y el tiempo restante **si hay una sesión** — es lo
 * que pide RF-H3 y lo que hace que en la home no haga falta el widget flotante.
 */
const Atajos = () => {
  const pomodoro = usePomodoro()
  const activo = enCurso(pomodoro)

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Button asChild className="min-h-14">
        <Link to="/finanzas">
          <Plus aria-hidden />
          Cargar gasto
        </Link>
      </Button>

      <Button asChild variant="outline" className="min-h-14">
        <Link to="/pomodoro">
          <Timer aria-hidden />
          {activo ? (
            <span className="flex items-baseline gap-2">
              <span className={cn('font-medium', TEXTO_DE_FASE[pomodoro.fase])}>
                {NOMBRE_DE_FASE[pomodoro.fase]}
                {pomodoro.corriendo ? '' : ' en pausa'}
              </span>
              <span className="tabular-nums">{formatear(pomodoro.restante)}</span>
            </span>
          ) : (
            'Pomodoro'
          )}
        </Link>
      </Button>
    </div>
  )
}

/**
 * RF-H1: lo vencido y lo de hoy, con la casilla para completarlo sin entrar a
 * ningún lado. Son los mismos montones de la agenda —`Grupo` y su `ItemTarea`—,
 * así que completar acá invalida `['tareas']` y la tarea desaparece sola.
 *
 * Lo de mañana y lo que no tiene fecha no está: la home es hoy. Para el resto,
 * "Ver todas".
 */
const Pendientes = () => {
  const agenda = useAgenda()

  const vencidas = agenda.data?.vencidas ?? []
  const deHoy = agenda.data?.deHoy ?? []

  return (
    <Bloque titulo="Tareas" ruta="/tareas" verTodo="Ver todas">
      {agenda.isPending && <p className="text-muted-foreground text-sm">Cargando…</p>}

      {agenda.error && (
        <p role="alert" className="text-destructive text-sm">
          {agenda.error.message}
        </p>
      )}

      {agenda.data && vencidas.length === 0 && deHoy.length === 0 && (
        <p className="text-muted-foreground text-sm">No tenés nada para hoy.</p>
      )}

      {agenda.data && (
        <div className="space-y-4">
          <Grupo titulo="Vencidas" tareas={vencidas} hoy={agenda.data.hoy} vencido />
          <Grupo titulo="Hoy" tareas={deHoy} hoy={agenda.data.hoy} />
        </div>
      )}
    </Bloque>
  )
}

/**
 * RF-H4: cuánto va gastado en el mes.
 *
 * **Va en `foreground` y sin signo**, no en rojo: `egreso` está reservado para
 * los totales del resumen y para un balance negativo (sistema-de-diseno.md §4).
 * Acá el número no se compara con nada, así que el color no distinguiría nada.
 */
const GastoDelMes = () => {
  const mes = mesActual()
  const resumen = useResumen(mes)

  return (
    <Bloque titulo="Finanzas" ruta="/finanzas/resumen" verTodo="Ver el resumen">
      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-muted-foreground text-sm first-letter:uppercase">
          Gastado en {nombreDeMes(mes)}
        </p>

        <p className="font-medium text-2xl tabular-nums">
          {resumen.data ? formatearMonto(resumen.data.egresos) : '—'}
        </p>

        {resumen.error && (
          <p role="alert" className="text-destructive text-sm">
            {resumen.error.message}
          </p>
        )}
      </div>
    </Bloque>
  )
}

/** RF-H5: lo último que estuve escribiendo, para poder retomarlo. */
const UltimasNotas = () => {
  const notas = useNotas({ archivadas: false })
  const ultimas = notas.data?.slice(0, NOTAS_EN_LA_HOME) ?? []

  return (
    <Bloque titulo="Notas" ruta="/notas" verTodo="Ver todas">
      {notas.isPending && <p className="text-muted-foreground text-sm">Cargando…</p>}

      {notas.error && (
        <p role="alert" className="text-destructive text-sm">
          {notas.error.message}
        </p>
      )}

      {notas.data && ultimas.length === 0 && (
        <p className="text-muted-foreground text-sm">Todavía no escribiste ninguna nota.</p>
      )}

      {ultimas.length > 0 && <ListaNotas notas={ultimas} />}
    </Bloque>
  )
}

/** Un bloque de la home: su título, el link al módulo y lo que muestre. */
const Bloque = ({
  titulo,
  ruta,
  verTodo,
  children,
}: {
  titulo: string
  ruta: string
  verTodo: string
  children: ReactNode
}) => (
  <section className="space-y-2">
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-medium text-sm">{titulo}</h2>

      <Link
        to={ruta}
        className="rounded-md px-1 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {verTodo}
      </Link>
    </div>

    {children}
  </section>
)
