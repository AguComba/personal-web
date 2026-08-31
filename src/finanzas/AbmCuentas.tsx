import { Pencil, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Select } from '@/components/ui/select.tsx'
import { useBorrarCuenta, useCrearCuenta, useCuentas, useGuardarCuenta } from './consultas.ts'
import { Cargando, ErrorDeCarga } from './estados.tsx'
import {
  type Cuenta,
  LIMITES,
  NOMBRE_DE_TIPO_DE_CUENTA,
  type TipoCuenta,
  tipoCuentaSchema,
} from './finanzas.ts'

/**
 * RF-F3, el lado de las cuentas.
 *
 * Se listan también las inactivas: son las que ya no se usan para cargar pero
 * cuya historia sigue en el resumen, y este es el único lugar donde se pueden
 * volver a activar.
 */
export const AbmCuentas = () => {
  const cuentas = useCuentas({ incluirInactivas: true })

  return (
    <section className="space-y-3">
      <h2 className="font-medium">Cuentas</h2>

      {cuentas.isPending && <Cargando />}
      {cuentas.error && (
        <ErrorDeCarga mensaje={cuentas.error.message} onReintentar={() => cuentas.refetch()} />
      )}

      {cuentas.data && (
        <ul className="space-y-2">
          {cuentas.data.map((cuenta) => (
            <Fila key={cuenta.id} cuenta={cuenta} />
          ))}
        </ul>
      )}

      <Nueva />
    </section>
  )
}

type Modo = 'ver' | 'editar' | 'borrar'

const Fila = ({ cuenta }: { cuenta: Cuenta }) => {
  const [modo, setModo] = useState<Modo>('ver')

  return (
    <li className="rounded-lg border border-border bg-card p-3">
      {modo === 'editar' ? (
        <Edicion cuenta={cuenta} onCerrar={() => setModo('ver')} />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <p className="truncate">{cuenta.nombre}</p>
              <p className="text-muted-foreground text-xs">
                {NOMBRE_DE_TIPO_DE_CUENTA[cuenta.tipo]}
                {' · '}
                {cuenta.movimientos === 1 ? '1 movimiento' : `${cuenta.movimientos} movimientos`}
                {/* Ícono y texto, no un color: el criterio D2 no deja que un
                    estado se distinga solo por el color. */}
                {!cuenta.activa && ' · Inactiva'}
              </p>
            </div>

            <div className="flex shrink-0 items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Editar ${cuenta.nombre}`}
                onClick={() => setModo('editar')}
              >
                <Pencil aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Borrar ${cuenta.nombre}`}
                onClick={() => setModo(modo === 'borrar' ? 'ver' : 'borrar')}
              >
                <X aria-hidden />
              </Button>
            </div>
          </div>

          {modo === 'borrar' && <Borrado cuenta={cuenta} onCerrar={() => setModo('ver')} />}

          {modo === 'ver' && !cuenta.activa && <Reactivar cuenta={cuenta} />}
        </>
      )}
    </li>
  )
}

const Edicion = ({ cuenta, onCerrar }: { cuenta: Cuenta; onCerrar: () => void }) => {
  const [nombre, setNombre] = useState(cuenta.nombre)
  const [tipo, setTipo] = useState<TipoCuenta>(cuenta.tipo)
  const guardar = useGuardarCuenta()

  return (
    <form
      className="space-y-3"
      onSubmit={(evento) => {
        evento.preventDefault()
        guardar.mutate({ id: cuenta.id, nombre: nombre.trim(), tipo }, { onSuccess: onCerrar })
      }}
    >
      <Input
        value={nombre}
        onChange={(evento) => setNombre(evento.target.value)}
        maxLength={LIMITES.nombre}
        aria-label="Nombre"
        autoFocus
      />

      <SelectTipo valor={tipo} onCambiar={setTipo} />

      <div className="flex gap-2">
        <Button type="submit" disabled={!nombre.trim() || guardar.isPending}>
          Guardar
        </Button>
        <Button type="button" variant="ghost" onClick={onCerrar}>
          Cancelar
        </Button>
      </div>

      {guardar.isError && (
        <p role="alert" className="text-destructive text-sm">
          {guardar.error.message}
        </p>
      )}
    </form>
  )
}

/**
 * Con movimientos no se puede borrar: la FK es `not null` y no hay dónde
 * moverlos. La salida es desactivar, que es exactamente para lo que existe
 * `activa` — una tarjeta dada de baja conserva lo que se gastó con ella.
 *
 * El conteo ya viene en el listado, así que se decide sin pedirle al backend un
 * 409 que sabemos de antemano.
 */
const Borrado = ({ cuenta, onCerrar }: { cuenta: Cuenta; onCerrar: () => void }) => {
  const borrar = useBorrarCuenta()
  const guardar = useGuardarCuenta()
  const enUso = cuenta.movimientos > 0

  return (
    <div className="mt-3 space-y-3 border-border border-t pt-3">
      <p className="text-sm">
        {enUso
          ? `«${cuenta.nombre}» tiene movimientos cargados, así que no se puede borrar. Desactivarla la saca de la carga rápida y le deja la historia intacta.`
          : `¿Borrar «${cuenta.nombre}»?`}
      </p>

      <div className="flex gap-2">
        {enUso ? (
          <Button
            type="button"
            disabled={guardar.isPending || !cuenta.activa}
            onClick={() =>
              guardar.mutate({ id: cuenta.id, activa: false }, { onSuccess: onCerrar })
            }
          >
            {cuenta.activa ? 'Desactivar' : 'Ya está inactiva'}
          </Button>
        ) : (
          <Button
            type="button"
            variant="destructive"
            disabled={borrar.isPending}
            onClick={() => borrar.mutate(cuenta.id, { onSuccess: onCerrar })}
          >
            Borrar
          </Button>
        )}

        <Button type="button" variant="ghost" onClick={onCerrar}>
          Cancelar
        </Button>
      </div>

      {(borrar.isError || guardar.isError) && (
        <p role="alert" className="text-destructive text-sm">
          {(borrar.error ?? guardar.error)?.message}
        </p>
      )}
    </div>
  )
}

const Reactivar = ({ cuenta }: { cuenta: Cuenta }) => {
  const guardar = useGuardarCuenta()

  return (
    <Button
      type="button"
      variant="outline"
      className="mt-3"
      disabled={guardar.isPending}
      onClick={() => guardar.mutate({ id: cuenta.id, activa: true })}
    >
      Reactivar
    </Button>
  )
}

const Nueva = () => {
  const [abierto, setAbierto] = useState(false)
  const [nombre, setNombre] = useState('')
  const [tipo, setTipo] = useState<TipoCuenta>('efectivo')
  const crear = useCrearCuenta()

  if (!abierto) {
    return (
      <Button type="button" variant="outline" onClick={() => setAbierto(true)}>
        <Plus aria-hidden />
        Nueva cuenta
      </Button>
    )
  }

  return (
    <form
      className="space-y-3 rounded-lg border border-border bg-card p-3"
      onSubmit={(evento) => {
        evento.preventDefault()
        crear.mutate(
          { nombre: nombre.trim(), tipo },
          {
            onSuccess: () => {
              setNombre('')
              setAbierto(false)
            },
          },
        )
      }}
    >
      <Input
        value={nombre}
        onChange={(evento) => setNombre(evento.target.value)}
        maxLength={LIMITES.nombre}
        placeholder="Nombre de la cuenta"
        aria-label="Nombre de la cuenta"
        autoFocus
      />

      <SelectTipo valor={tipo} onCambiar={setTipo} />

      <div className="flex gap-2">
        <Button type="submit" disabled={!nombre.trim() || crear.isPending}>
          Agregar
        </Button>
        <Button type="button" variant="ghost" onClick={() => setAbierto(false)}>
          Cancelar
        </Button>
      </div>

      {crear.isError && (
        <p role="alert" className="text-destructive text-sm">
          {crear.error.message}
        </p>
      )}
    </form>
  )
}

const SelectTipo = ({
  valor,
  onCambiar,
}: {
  valor: TipoCuenta
  onCambiar: (tipo: TipoCuenta) => void
}) => (
  <Select
    value={valor}
    onChange={(evento) => onCambiar(tipoCuentaSchema.parse(evento.target.value))}
    aria-label="Tipo de cuenta"
  >
    {tipoCuentaSchema.options.map((tipo) => (
      <option key={tipo} value={tipo}>
        {NOMBRE_DE_TIPO_DE_CUENTA[tipo]}
      </option>
    ))}
  </Select>
)
