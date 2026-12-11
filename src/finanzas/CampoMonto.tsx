import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input.tsx'
import { cn } from '@/lib/utils.ts'
import { aCentavos, formatearMonto } from './dinero.ts'

/**
 * El campo de monto.
 *
 * **Nunca `type="number"`**: su teclado en el celular es inconsistente entre
 * navegadores, acepta `e` y exponentes, y `valueAsNumber` devuelve un `float`,
 * que es justo lo que RNF-D1 prohíbe. Con `inputMode="decimal"` el teclado es
 * numérico y el valor sigue siendo texto hasta que `aCentavos` lo convierte con
 * aritmética entera.
 *
 * Debajo va lo que se entendió, formateado. Es la única forma de que el usuario
 * vea que "1.234" son mil doscientos treinta y cuatro pesos y no uno con
 * veintitrés, sin tener que explicarle la regla.
 *
 * `formatear` es para los dólares de un movimiento de ahorro: la regla de
 * escritura es la misma, lo que cambia es la moneda que se muestra debajo.
 */
export const CampoMonto = ({
  valor,
  onCambiar,
  formatear = formatearMonto,
  className,
  ...props
}: Omit<ComponentProps<'input'>, 'value' | 'onChange'> & {
  valor: string
  onCambiar: (texto: string) => void
  formatear?: (centavos: number) => string
}) => {
  const centavos = aCentavos(valor)

  return (
    <div className="space-y-1">
      <Input
        {...props}
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0,00"
        className={cn('text-2xl tabular-nums', className)}
      />

      {/* Ocupa el alto siempre, así el teclado no empuja la pantalla al aparecer
          y desaparecer mientras se escribe. */}
      <p className="min-h-5 text-muted-foreground text-sm tabular-nums">
        {centavos === null ? '' : formatear(centavos)}
      </p>
    </div>
  )
}
