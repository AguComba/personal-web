import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import { etiquetaDeMes, mesAnterior, mesSiguiente } from '@/dominio/fechas.ts'

/**
 * El mes que se está mirando: el listado de movimientos (RF-F4) y el resumen
 * (RF-F5).
 *
 * Vive en `components/` porque desde la etapa 4 lo usaban dos módulos, y quedó
 * ahí. No está en `components/ui/`: eso es shadcn copiado, esto es del
 * proyecto.
 */
export const SelectorMes = ({
  mes,
  onCambiar,
}: {
  mes: string
  onCambiar: (mes: string) => void
}) => (
  <div className="flex items-center justify-between gap-2">
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Mes anterior"
      onClick={() => onCambiar(mesAnterior(mes))}
    >
      <ChevronLeft aria-hidden />
    </Button>

    {/* `first-letter:uppercase` y no un `toUpperCase` en JS: date-fns devuelve
        los meses en minúscula en español, que es lo correcto en una oración
        pero no como título. */}
    <p className="font-medium text-sm first-letter:uppercase">{etiquetaDeMes(mes)}</p>

    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Mes siguiente"
      onClick={() => onCambiar(mesSiguiente(mes))}
    >
      <ChevronRight aria-hidden />
    </Button>
  </div>
)
