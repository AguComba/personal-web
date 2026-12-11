import { Check } from 'lucide-react'
import { useState } from 'react'
import { CampoMonto } from './CampoMonto.tsx'
import { useBorrarMovimiento, useCrearMovimiento } from './consultas.ts'
import { aCentavos } from './dinero.ts'
import { type Categoria, type Movimiento, montoConSigno, type Rapido } from './finanzas.ts'
import { MarcaReintegro } from './MarcaReintegro.tsx'
import { OtraCategoria } from './OtraCategoria.tsx'
import { SelectorCategoria } from './SelectorCategoria.tsx'
import { SelectorCuenta } from './SelectorCuenta.tsx'

/**
 * RF-F2, la pantalla que decide si el módulo se usa o no.
 *
 * **El tap sobre la categoría es el que guarda.** Monto, tap, listo: dos taps,
 * que es lo que pide P4. Un botón de confirmar aparte agregaría un tercero a la
 * acción más frecuente de la app, para siempre.
 *
 * Lo que reemplaza a esa confirmación es el "Deshacer": después de guardar
 * aparece qué se cargó y un botón que lo borra. Es más barato que confirmar
 * antes —el error se paga solo cuando ocurre, no en cada carga— y evita el Toast
 * que este proyecto no tiene.
 *
 * La fecha no se pregunta: es hoy, y la pone el backend en la zona de Córdoba.
 * Para cargar un gasto de otro día está el formulario completo.
 *
 * La grilla son las ocho categorías más usadas y no todas: con veinte, la que
 * se busca deja de encontrarse de un vistazo. Las demás —y las que todavía no
 * existen— están detrás de "Otra", que es `OtraCategoria`.
 */
export const CargaRapida = ({ rapido }: { rapido: Rapido }) => {
  const [monto, setMonto] = useState('')
  const [elegida, setElegida] = useState<number | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [cargado, setCargado] = useState<Movimiento | null>(null)
  const [otra, setOtra] = useState(false)
  const [reintegro, setReintegro] = useState(false)

  const crear = useCrearMovimiento()
  const borrar = useBorrarMovimiento()

  // La cuenta elegida a mano manda; si no, la que propone el backend, que es la
  // del último movimiento. Sin `useEffect`: es un valor derivado, no un estado.
  const cuentaId = elegida ?? rapido.cuentaPorDefecto

  const escribir = (texto: string) => {
    setMonto(texto)
    setAviso(null)
    setCargado(null)
  }

  /**
   * Lo que hay que tener listo antes de elegir la categoría, o `null` dejando
   * el aviso puesto. Está separado de `cargar` porque `OtraCategoria` lo
   * pregunta **antes** de crear una categoría nueva: si el monto está vacío, la
   * categoría no tiene que llegar a existir.
   */
  const revisar = () => {
    const centavos = aCentavos(monto)

    if (centavos === null) {
      setAviso(monto.trim() ? 'Ese monto no se entiende.' : 'Escribí el monto primero.')
      return null
    }

    if (cuentaId === null) {
      setAviso('Elegí una cuenta.')
      return null
    }

    setAviso(null)

    return { monto: centavos, cuentaId }
  }

  const cargar = (categoria: Categoria) => {
    const listo = revisar()
    if (!listo) return

    crear.mutate(
      { ...listo, categoriaId: categoria.id, reintegro },
      {
        onSuccess: (movimiento) => {
          setMonto('')
          setCargado(movimiento)
          // Se apaga solo: el reintegro es la excepción, y dejarlo prendido
          // cargaría el gasto siguiente con el signo al revés.
          setReintegro(false)
        },
      },
    )
  }

  const mensaje = aviso ?? (crear.isError ? crear.error.message : null)

  return (
    <div className="space-y-4">
      <CampoMonto
        valor={monto}
        onCambiar={escribir}
        aria-label="Monto"
        aria-invalid={aviso !== null}
        autoFocus
      />

      <div className="flex flex-wrap items-start justify-between gap-2">
        <SelectorCuenta cuentas={rapido.cuentas} elegida={cuentaId} onElegir={setElegida} />
        <MarcaReintegro activo={reintegro} onCambiar={setReintegro} />
      </div>

      <SelectorCategoria
        categorias={rapido.categorias}
        onElegir={cargar}
        deshabilitado={crear.isPending}
        onOtra={() => setOtra(!otra)}
        otraAbierta={otra}
      />

      {otra && (
        <OtraCategoria
          onElegir={cargar}
          puedeCargar={() => revisar() !== null}
          onCerrar={() => setOtra(false)}
        />
      )}

      {mensaje && (
        <p role="alert" className="text-destructive text-sm">
          {mensaje}
        </p>
      )}

      {cargado && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <Check className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            {cargado.reintegro ? 'Reintegro de' : 'Cargado'}{' '}
            <span className="tabular-nums">
              {montoConSigno(cargado.monto, cargado.categoria.tipo, cargado.reintegro)}
            </span>{' '}
            {cargado.reintegro ? 'a' : 'en'} {cargado.categoria.nombre}
          </span>
          <span className="text-muted-foreground" aria-hidden>
            ·
          </span>
          <button
            type="button"
            disabled={borrar.isPending}
            onClick={() => borrar.mutate(cargado.id, { onSuccess: () => setCargado(null) })}
            className="rounded-md underline underline-offset-4 transition-colors hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            Deshacer
          </button>
        </p>
      )}
    </div>
  )
}
