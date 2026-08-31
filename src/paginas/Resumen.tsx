import { ArrowLeft } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { SelectorMes } from '@/components/SelectorMes.tsx'
import { mesActual } from '@/dominio/fechas.ts'
import { Comparativa } from '@/finanzas/Comparativa.tsx'
import { useComparativa, useResumen } from '@/finanzas/consultas.ts'
import { Desglose } from '@/finanzas/Desglose.tsx'
import { Cargando, ErrorDeCarga } from '@/finanzas/estados.tsx'
import { TotalesDelMes } from '@/finanzas/TotalesDelMes.tsx'

/**
 * RF-F5 y RF-F7 en una sola pantalla: son la misma pregunta —cómo cerró el
 * mes— mirada de dos maneras, y separarlas obligaría a cambiar de pantalla para
 * comparar el número que se acaba de leer.
 *
 * Las dos consultas salen en paralelo; el resumen se muestra apenas llega, sin
 * esperar a la comparativa.
 */
export const Resumen = () => {
  const [params, setParams] = useSearchParams()
  const mes = params.get('mes') ?? mesActual()

  const cambiarMes = (nuevo: string) => {
    const siguientes = new URLSearchParams(params)
    siguientes.set('mes', nuevo)
    setParams(siguientes, { replace: true })
  }

  const resumen = useResumen(mes)
  const comparativa = useComparativa(mes)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <Link
          to="/finanzas"
          className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Finanzas
        </Link>

        <h1 className="font-medium text-xl">Resumen</h1>
      </div>

      <SelectorMes mes={mes} onCambiar={cambiarMes} />

      {resumen.isPending && <Cargando />}

      {resumen.error && (
        <ErrorDeCarga mensaje={resumen.error.message} onReintentar={() => resumen.refetch()} />
      )}

      {resumen.data && (
        <>
          <TotalesDelMes resumen={resumen.data} />

          {resumen.data.categorias.length === 0 ? (
            <p className="text-muted-foreground text-sm">No hubo movimientos este mes.</p>
          ) : (
            <>
              <Desglose categorias={resumen.data.categorias} tipo="egreso" />
              <Desglose categorias={resumen.data.categorias} tipo="ingreso" />
            </>
          )}
        </>
      )}

      {comparativa.data && <Comparativa comparativa={comparativa.data} />}
    </div>
  )
}
