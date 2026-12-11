import { useSearchParams } from 'react-router'
import { Encabezado, Seccion } from '@/components/Encabezado.tsx'
import { SelectorMes } from '@/components/SelectorMes.tsx'
import { etiquetaDeMes, mesActual } from '@/dominio/fechas.ts'
import { Ahorros } from '@/finanzas/Ahorros.tsx'
import { Comparativa } from '@/finanzas/Comparativa.tsx'
import { useComparativa, useResumen, useTendencia } from '@/finanzas/consultas.ts'
import { Desglose } from '@/finanzas/Desglose.tsx'
import { Cargando, ErrorDeCarga } from '@/finanzas/estados.tsx'
import { GraficoTendencia } from '@/finanzas/GraficoTendencia.tsx'
import { TotalesDelMes } from '@/finanzas/TotalesDelMes.tsx'

/** Cuántos meses muestra la tendencia. Seis entran en un celular sin scroll. */
const MESES_DE_TENDENCIA = 6

/**
 * RF-F5, RF-F7 y RF-F8: cómo cerró un mes, cómo vienen los últimos y qué
 * cambió contra el anterior. Son la misma pregunta mirada de tres maneras, y
 * separarlas obligaría a cambiar de pantalla para comparar el número que se
 * acaba de leer.
 *
 * **La tendencia termina siempre en el mes en curso**, no en el elegido: si
 * siguiera al mes elegido, tocar una barra correría el gráfico entero debajo del
 * dedo. Tocar un mes lo elige para el resto de la pantalla, como el selector.
 *
 * Los ahorros (RF-F11) también terminan en el mes en curso: son "cuánto tengo",
 * no algo del mes elegido.
 *
 * Las consultas salen en paralelo; cada bloque se muestra apenas llega.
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
  const tendencia = useTendencia(mesActual(), MESES_DE_TENDENCIA)

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Encabezado titulo="Resumen" />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Seccion titulo={`Los últimos ${MESES_DE_TENDENCIA} meses`}>
            {tendencia.isPending && <Cargando />}
            {tendencia.data && (
              <GraficoTendencia tendencia={tendencia.data} elegido={mes} onElegir={cambiarMes} />
            )}
          </Seccion>

          <div className="space-y-4">
            <SelectorMes mes={mes} onCambiar={cambiarMes} />

            {resumen.isPending && <Cargando />}

            {resumen.error && (
              <ErrorDeCarga
                mensaje={resumen.error.message}
                onReintentar={() => resumen.refetch()}
              />
            )}

            {resumen.data && <TotalesDelMes resumen={resumen.data} />}
          </div>

          <Ahorros hasta={mesActual()} />

          {comparativa.data && comparativa.data.categorias.length > 0 && (
            <Seccion titulo={`Contra ${etiquetaDeMes(comparativa.data.mesAnterior)}`}>
              <Comparativa comparativa={comparativa.data} />
            </Seccion>
          )}
        </div>

        <div className="space-y-6">
          {resumen.data &&
            (resumen.data.categorias.length === 0 ? (
              <p className="text-muted-foreground text-sm">No hubo movimientos este mes.</p>
            ) : (
              <>
                <Desglose mes={mes} categorias={resumen.data.categorias} tipo="egreso" />
                <Desglose mes={mes} categorias={resumen.data.categorias} tipo="ingreso" />
                <Desglose mes={mes} categorias={resumen.data.categorias} tipo="ahorro" />
              </>
            ))}
        </div>
      </div>
    </div>
  )
}
