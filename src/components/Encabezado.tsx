import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils.ts'

/**
 * El encabezado de una pantalla: el título, una acción opcional a la derecha y,
 * en las de detalle, el link para volver.
 *
 * Hasta la etapa 5 cada pantalla de finanzas escribía su "← Finanzas" a mano,
 * con las mismas clases copiadas cuatro veces. Con la barra de navegación
 * llevando a cada pantalla, el "volver" quedó solo en el formulario de un
 * movimiento, que es la única pantalla a la que no se llega desde la barra.
 */
export const Encabezado = ({
  titulo,
  subtitulo,
  volver,
  accion,
}: {
  titulo: string
  subtitulo?: ReactNode
  volver?: { to: string; etiqueta: string }
  accion?: ReactNode
}) => (
  <header className="space-y-1">
    {volver && (
      <Link
        to={volver.to}
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {volver.etiqueta}
      </Link>
    )}

    <div className="flex min-h-11 items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-semibold text-2xl tracking-tight">{titulo}</h1>
        {subtitulo && <p className="text-muted-foreground text-sm">{subtitulo}</p>}
      </div>

      {accion}
    </div>
  </header>
)

/**
 * Una sección del contenido, en tarjeta. Es la unidad visual de las pantallas
 * nuevas: un título chico, una acción opcional (casi siempre "Ver todo") y el
 * contenido. Bordes antes que sombras (sistema-de-diseno.md §4).
 */
export const Seccion = ({
  titulo,
  accion,
  children,
  className,
}: {
  titulo: string
  accion?: ReactNode
  children: ReactNode
  className?: string
}) => (
  <section className={cn('space-y-4 rounded-xl border border-border bg-card p-4', className)}>
    <div className="flex min-h-6 items-center justify-between gap-3">
      <h2 className="font-medium text-muted-foreground text-sm">{titulo}</h2>
      {accion}
    </div>

    {children}
  </section>
)

/** El link de la esquina de una `Seccion`: "Ver todos", "Ver resumen". */
export const LinkDeSeccion = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link
    to={to}
    className="-my-2 -mr-2 inline-flex min-h-11 items-center rounded-md px-2 text-primary text-sm transition-colors hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    {children}
  </Link>
)
