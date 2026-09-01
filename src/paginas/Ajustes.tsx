import type { LucideIcon } from 'lucide-react'
import { Download, Monitor, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import { cn } from '@/lib/utils.ts'
import { type Tema, useTema } from '@/tema/tema.ts'

/**
 * Lo que no es un módulo: cómo se ve la app (RF-X4) y cómo sacar los datos de
 * ella (RF-X3).
 *
 * Son las dos cosas que se tocan una vez y no todos los días, así que la
 * pantalla cuelga del engranaje del encabezado y no de la barra de navegación.
 */
export const Ajustes = () => (
  <div className="mx-auto max-w-2xl space-y-8">
    <h1 className="font-medium text-xl">Ajustes</h1>

    <Apariencia />
    <TusDatos />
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
    <section className="space-y-3">
      <div>
        <h2 className="font-medium">Apariencia</h2>
        <p className="text-muted-foreground text-sm">
          Se guarda en este dispositivo: el celular y la computadora pueden estar distintos.
        </p>
      </div>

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
    </section>
  )
}

/**
 * RF-X3 y el principio P5: los datos son míos y portables.
 *
 * **Son dos `<a>` y no dos `fetch`.** El backend contesta con
 * `Content-Disposition: attachment`, así que el navegador se encarga de la
 * descarga —con su barra de progreso y su carpeta— y la cookie de sesión la
 * adjunta él. Con `fetch` habría que armar un Blob y un `<a download>` sintético
 * para terminar en el mismo lugar.
 */
const TusDatos = () => (
  <section className="space-y-3">
    <div>
      <h2 className="font-medium">Tus datos</h2>
      <p className="text-muted-foreground text-sm">
        Todo lo que hay en la Pi, en un archivo. El JSON sirve para no perder nada; los `.md` se
        abren en cualquier editor de notas.
      </p>
    </div>

    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline">
        <a href="/api/export/json">
          <Download aria-hidden />
          Toda la base (JSON)
        </a>
      </Button>

      <Button asChild variant="outline">
        <a href="/api/export/notas.zip">
          <Download aria-hidden />
          Las notas (.md en un ZIP)
        </a>
      </Button>
    </div>

    <p className="text-muted-foreground text-xs">
      El export incluye lo archivado: si no, no serviría de respaldo.
    </p>
  </section>
)
