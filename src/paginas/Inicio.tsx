/**
 * La pantalla vacía de la etapa 0. Es el criterio de cierre: se entra desde el
 * celular y se llega hasta acá.
 *
 * La home de verdad —tareas de hoy, gasto del mes, últimas notas y el estado
 * del pomodoro— es la etapa 5 (HU-H1 a HU-H5).
 */
export const Inicio = () => (
  <div className="mx-auto max-w-2xl space-y-2">
    <h1 className="font-medium text-xl">Inicio</h1>
    <p className="text-muted-foreground text-sm">
      Acá va a estar el resumen del día: las tareas de hoy, el gasto del mes y las últimas notas.
    </p>
  </div>
)
