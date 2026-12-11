import { Plus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Encabezado } from '@/components/Encabezado.tsx'
import { SelectorMes } from '@/components/SelectorMes.tsx'
import { Button } from '@/components/ui/button.tsx'
import { mesActual } from '@/dominio/fechas.ts'
import { CampoBusqueda } from '@/finanzas/CampoBusqueda.tsx'
import { useMovimientos } from '@/finanzas/consultas.ts'
import { Cargando, ErrorDeCarga } from '@/finanzas/estados.tsx'
import { FiltrosMovimientos } from '@/finanzas/FiltrosMovimientos.tsx'
import { type Movimiento, netoDe, textoDeNeto } from '@/finanzas/finanzas.ts'
import { MovimientosAgrupados } from '@/finanzas/ListaMovimientos.tsx'

/**
 * RF-F4 y RF-F10: el listado del mes, agrupado por día, y la búsqueda.
 *
 * **El mes, los filtros y la búsqueda viven en la URL, no en un `useState`.**
 * Es lo que hace que el botón atrás del celular deshaga un filtro en vez de
 * salir de la pantalla, y que volver desde la edición de un movimiento devuelva
 * la lista como estaba.
 *
 * **Buscar cambia el alcance**: con texto, la búsqueda recorre todo el
 * historial y no el mes —lo que se busca por nombre ("karting") casi nunca se
 * sabe de qué mes era—, así que el selector de mes se esconde y los resultados
 * se agrupan por mes. Los filtros de cuenta y categoría siguen aplicando.
 */
export const Movimientos = () => {
  const [params, setParams] = useSearchParams()

  const q = params.get('q') ?? ''
  const buscando = q !== ''
  const mes = params.get('mes') ?? mesActual()
  const cuenta = params.get('cuenta') ? Number(params.get('cuenta')) : undefined
  const categoria = params.get('categoria') ? Number(params.get('categoria')) : undefined

  const cambiar = (cambios: Record<string, string | number | undefined>) => {
    const siguientes = new URLSearchParams(params)
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor === undefined || valor === '') siguientes.delete(clave)
      else siguientes.set(clave, String(valor))
    }

    setParams(siguientes, { replace: true })
  }

  const movimientos = useMovimientos({
    mes: buscando ? undefined : mes,
    cuenta,
    categoria,
    q: buscando ? q : undefined,
  })

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Encabezado
        titulo="Movimientos"
        accion={
          <Button asChild>
            <Link to="/movimientos/nuevo">
              <Plus aria-hidden />
              Nuevo
            </Link>
          </Button>
        }
      />

      <CampoBusqueda valor={q} onCambiar={(texto) => cambiar({ q: texto })} />

      {!buscando && <SelectorMes mes={mes} onCambiar={(nuevo) => cambiar({ mes: nuevo })} />}

      <FiltrosMovimientos
        cuenta={cuenta}
        categoria={categoria}
        onCambiar={(clave, valor) => cambiar({ [clave]: valor })}
        onLimpiar={() => cambiar({ cuenta: undefined, categoria: undefined })}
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
          <p className="py-8 text-center text-muted-foreground text-sm">
            {vacio({ buscando, filtrado: cuenta !== undefined || categoria !== undefined })}
          </p>
        ) : (
          <>
            <Pie movimientos={movimientos.data} buscando={buscando} />
            <MovimientosAgrupados movimientos={movimientos.data} por={buscando ? 'mes' : 'dia'} />
          </>
        ))}
    </div>
  )
}

/** El mensaje de lista vacía dice por qué está vacía, que es lo único útil ahí. */
const vacio = ({ buscando, filtrado }: { buscando: boolean; filtrado: boolean }) => {
  if (buscando) return 'Ningún movimiento coincide con la búsqueda.'
  if (filtrado) return 'No hay movimientos de este mes con esos filtros.'
  return 'No hay movimientos este mes.'
}

/**
 * Cuántos y cuánto, arriba de la lista. El saldo se suma acá y no en el backend
 * a propósito: así respeta los filtros y la búsqueda sin un endpoint más. Son
 * las mismas filas que ya están en pantalla.
 *
 * Va en `foreground`: los tokens `ingreso` y `egreso` son de los totales del
 * resumen, no de un subtotal filtrado.
 */
const Pie = ({ movimientos, buscando }: { movimientos: Movimiento[]; buscando: boolean }) => {
  return (
    <p className="flex items-center justify-between gap-3 text-muted-foreground text-sm">
      <span>{cantidad(movimientos.length, buscando)}</span>
      <span className="font-medium text-foreground tabular-nums">
        {textoDeNeto(netoDe(movimientos))}
      </span>
    </p>
  )
}

/** La API corta una búsqueda sin mes en 200: si llegan 200, puede haber más. */
const TOPE_DE_BUSQUEDA = 200

const cantidad = (n: number, buscando: boolean) => {
  if (!buscando) return n === 1 ? '1 movimiento' : `${n} movimientos`
  if (n >= TOPE_DE_BUSQUEDA) return `Los ${n} más recientes`
  return n === 1 ? '1 encontrado' : `${n} encontrados`
}
