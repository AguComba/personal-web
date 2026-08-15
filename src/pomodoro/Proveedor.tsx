import { type ReactNode, useEffect, useMemo, useReducer, useState } from 'react'
import { guardarPomodoro, leerPomodoro } from './almacenamiento.ts'
import { prepararAviso, sonarAviso } from './aviso.ts'
import { ContextoPomodoro } from './contexto.ts'
import { type Configuracion, duracionDeFase, reducir, restanteDe } from './pomodoro.ts'

/**
 * Cada cuánto se vuelve a leer el reloj del sistema. Es más seguido que un
 * segundo a propósito: el intervalo no cuenta el tiempo —eso lo hace `finEn`—,
 * solo redibuja, y a 1000 ms la cifra se saltearía un segundo cada tanto por el
 * desfasaje que acumula `setInterval`.
 */
const LATIDO = 250

/**
 * Monta el pomodoro por encima de las rutas (`App.tsx`) y no en su pantalla:
 * el timer tiene que seguir corriendo mientras se navega a notas o finanzas.
 *
 * `children` viene de afuera y no cambia de referencia, así que el latido
 * redibuja solo a quien consume el contexto y no el árbol de rutas entero.
 */
export const ProveedorPomodoro = ({ children }: { children: ReactNode }) => {
  const [pomodoro, despachar] = useReducer(reducir, null, leerPomodoro)
  const [ahora, setAhora] = useState(() => Date.now())

  const { configuracion, estado } = pomodoro
  const corriendo = estado.reloj.corriendo
  const restante = restanteDe(estado, ahora)

  // RF-P6. Guardar en cada cambio y no cada segundo: mientras corre lo único que
  // se mueve es el reloj del sistema, y `finEn` ya está escrito.
  useEffect(() => {
    guardarPomodoro(pomodoro)
  }, [pomodoro])

  useEffect(() => {
    if (!corriendo) return

    const latido = setInterval(() => setAhora(Date.now()), LATIDO)

    return () => clearInterval(latido)
  }, [corriendo])

  // Fin de fase: el aviso (RF-P5) y el encadenado (RF-P3). Corre también al
  // montar, que es lo que resuelve volver a abrir la app con una fase vencida.
  useEffect(() => {
    if (!estado.reloj.corriendo || restante > 0) return

    sonarAviso(estado.fase)
    despachar({ tipo: 'avanzar', ahora: Date.now(), finEn: estado.reloj.finEn })
  }, [estado, restante])

  // `ahora` se refresca junto con cada acción: si la sesión estuvo pausada diez
  // minutos, quedó viejo, y sin esto la cifra mostraría un disparate hasta el
  // primer latido.
  const acciones = useMemo(() => {
    const conInstante = (tipo: 'iniciar' | 'pausar') => () => {
      const instante = Date.now()

      setAhora(instante)
      despachar({ tipo, ahora: instante })
    }

    return {
      iniciar: () => {
        // Acá y no al terminar el ciclo: es este gesto del usuario el que
        // habilita el audio del navegador.
        prepararAviso()
        conInstante('iniciar')()
      },
      pausar: conInstante('pausar'),
      reiniciar: () => {
        setAhora(Date.now())
        despachar({ tipo: 'reiniciar' })
      },
      configurar: (configuracion: Configuracion) => {
        setAhora(Date.now())
        despachar({ tipo: 'configurar', configuracion })
      },
    }
  }, [])

  const valor = useMemo(
    () => ({
      configuracion,
      fase: estado.fase,
      ciclo: estado.ciclo,
      corriendo,
      terminado: estado.terminado,
      restante,
      progreso: 1 - restante / duracionDeFase(estado.fase, configuracion),
      ...acciones,
    }),
    [configuracion, estado, corriendo, restante, acciones],
  )

  return <ContextoPomodoro value={valor}>{children}</ContextoPomodoro>
}
