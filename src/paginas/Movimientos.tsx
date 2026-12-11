import { ArrowLeft, Plus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { SelectorMes } from '@/components/SelectorMes.tsx'
import { Button } from '@/components/ui/button.tsx'
import { mesActual } from '@/dominio/fechas.ts'
import { useMovimientos } from '@/finanzas/consultas.ts'
import { formatearMonto } from '@/finanzas/dinero.ts'
import { Cargando, ErrorDeCarga } from '@/finanzas/estados.tsx'
import { FiltrosMovimientos } from '@/finanzas/FiltrosMovimientos.tsx'
import { type Movimiento, signoDe } from '@/finanzas/finanzas.ts'
import { ListaMovimientos } from '@/finanzas/ListaMovimientos.tsx'

/**
 * RF-F4.
 *
 * **El mes y los filtros viven en la URL, no en un `useState`.** Es lo que hace
 * que el botón atrás del celular deshaga un filtro en vez de salir del módulo, y
 * que volver desde la edición de un movimiento devuelva la lista como estaba.
 */
export const Movimientos = () => {
  const [params, setParams] = useSearchParams()

  const mes = params.get('mes') ?? mesActual()
  const cuenta = params.get('cuenta') ? Number(params.get('cuenta')) : undefined
  const categoria = params.get('categoria') ? Number(params.get('categoria')) : undefined

  const cambiar = (clave: string, valor?: string | number) => {
    const siguientes = new URLSearchParams(params)
    if (valor === undefined || valor === '') siguientes.delete(clave)
    else siguientes.set(clave, String(valor))

    setParams(siguientes, { replace: true })
  }

  const movimientos = useMovimientos({ mes, cuenta, categoria })

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/finanzas"
          className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Finanzas
        </Link>

        <Button asChild>
          <Link to="/finanzas/movimientos/nuevo">
            <Plus aria-hidden />
            Nuevo
          </Link>
        </Button>
      </div>

      <h1 className="font-medium text-xl">Movimientos</h1>

      <SelectorMes mes={mes} onCambiar={(nuevo) => cambiar('mes', nuevo)} />

      <FiltrosMovimientos
        cuenta={cuenta}
        categoria={categoria}
        onCambiar={(clave, valor) => cambiar(clave, valor)}
      />

      {movimientos.isPending && <Cargando />}

      {movimientos.error && (
        <ErrorDeCarga
          mensaje={movimientos.error.message}
          onReintentar={() => movimientos.refetch()}
        />
      )}

      {movimientos.data &&
        (movimientos.data.length === 0 ? (
          <p className="text-muted-foreground text-sm">{vacio({ cuenta, categoria })}</p>
        ) : (
          <>
            <ListaMovimientos movimientos={movimientos.data} />
            <Pie movimientos={movimientos.data} />
          </>
        ))}
    </div>
  )
}

/** El mensaje de lista vacía dice por qué está vacía, que es lo único útil ahí. */
const vacio = ({ cuenta, categoria }: { cuenta?: number; categoria?: number }) =>
  cuenta || categoria
    ? 'No hay movimientos de este mes con esos filtros.'
    : 'No hay movimientos este mes.'

/**
 * El saldo se suma acá y no en el backend a propósito: así respeta los filtros
 * sin un endpoint más. Son las mismas filas que ya están en pantalla.
 *
 * Va en `foreground`: los tokens `ingreso` y `egreso` son de los totales del
 * resumen, no de una fila ni de un pie de lista.
 */
const Pie = ({ movimientos }: { movimientos: Movimiento[] }) => {
  const saldo = movimientos.reduce(
    (suma, { monto, categoria, reintegro }) => suma + monto * signoDe(categoria.tipo, reintegro),
    0,
  )

  return (
    <p className="flex items-center justify-between gap-3 border-border border-t pt-3 text-muted-foreground text-sm">
      <span>{movimientos.length === 1 ? '1 movimiento' : `${movimientos.length} movimientos`}</span>
      <span className="tabular-nums text-foreground">
        {formatearMonto(Math.abs(saldo), { signo: saldo < 0 ? -1 : 1 })}
      </span>
    </p>
  )
}
