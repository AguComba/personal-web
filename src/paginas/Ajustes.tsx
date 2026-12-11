import type { LucideIcon } from 'lucide-react'
import { Download, LogOut, Monitor, Moon, Sun } from 'lucide-react'
import { useLogout } from '@/auth/sesion.ts'
import { Encabezado, Seccion } from '@/components/Encabezado.tsx'
import { Button } from '@/components/ui/button.tsx'
import { AbmCategorias } from '@/finanzas/AbmCategorias.tsx'
import { AbmCuentas } from '@/finanzas/AbmCuentas.tsx'
import { cn } from '@/lib/utils.ts'
import { type Tema, useTema } from '@/tema/tema.ts'

/**
 * Todo lo que se toca una vez cada tanto, en una sola pantalla: cuentas y
 * categorías (RF-F3), el tema (RF-X4), el export (RF-X3) y cerrar sesión.
 *
 * Hasta la etapa 5 eran dos pantallas —`/finanzas/ajustes` y `/ajustes`, detrás
 * de dos engranajes distintos— más el botón de salir en el encabezado. Con la
 * app reducida a finanzas no había motivo para que siguieran separadas.
 *
 * En desktop, las dos listas van a la izquierda y lo demás a la derecha.
 */
export const Ajustes = () => (
  <div className="mx-auto max-w-5xl space-y-6">
    <Encabezado titulo="Ajustes" />

    <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-4">
          <AbmCuentas />
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <AbmCategorias />
        </div>
      </div>

      <div className="space-y-6">
        <Apariencia />
        <TusDatos />
        <Sesion />
      </div>
    </div>
  </div>
)

const OPCIONES: { tema: Tema; etiqueta: string; Icono: LucideIcon }[] = [
  { tema: 'sistema', etiqueta: 'Sistema', Icono: Monitor },
  { tema: 'claro', etiqueta: 'Claro', Icono: Sun },
  { tema: 'oscuro', etiqueta: 'Oscuro', Icono: Moon },
]

/**
 * RF-X4.
 *
 * **Son tres opciones y no un interruptor, y el default es "Sistema".** Es lo
 * que hace que la app se ponga oscura de noche sin acordarse de tocar nada;
 * claro y oscuro existen para cuando el sistema no es lo que uno quiere en ese
 * dispositivo.
 *
 * El elegido se marca con `aria-pressed` y con el fondo: el estado no depende
 * solo del color (criterio D2 del sistema de diseño).
 */
const Apariencia = () => {
  const { tema, cambiar } = useTema()

  return (
    <Seccion titulo="Apariencia">
      <div className="flex gap-2">
        {OPCIONES.map(({ tema: opcion, etiqueta, Icono }) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={tema === opcion}
            onClick={() => cambiar(opcion)}
            className={cn(
              'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              tema === opcion
                ? 'border-primary bg-accent font-medium text-foreground'
                : 'border-input text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            <Icono className="size-4" aria-hidden />
            {etiqueta}
          </button>
        ))}
      </div>

      <p className="text-muted-foreground text-xs">
        Se guarda en este dispositivo: el celular y la computadora pueden estar distintos.
      </p>
    </Seccion>
  )
}

/**
 * RF-X3 y el principio P5: los datos son míos y portables.
 *
 * **Es un `<a>` y no un `fetch`.** El backend contesta con
 * `Content-Disposition: attachment`, así que el navegador se encarga de la
 * descarga —con su barra de progreso y su carpeta— y la cookie de sesión la
 * adjunta él.
 */
const TusDatos = () => (
  <Seccion titulo="Tus datos">
    <p className="text-sm">
      Cuentas, categorías y movimientos en un archivo JSON, con los montos en centavos para no
      perder nada.
    </p>

    <Button asChild variant="outline">
      <a href="/api/export/json">
        <Download aria-hidden />
        Descargar (JSON)
      </a>
    </Button>
  </Seccion>
)

/** Cerrar sesión: antes vivía en el encabezado y en el rail; ahora, acá. */
const Sesion = () => {
  const logout = useLogout()

  return (
    <Seccion titulo="Sesión">
      <Button
        type="button"
        variant="outline"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
      >
        <LogOut aria-hidden />
        Cerrar sesión
      </Button>
    </Seccion>
  )
}
