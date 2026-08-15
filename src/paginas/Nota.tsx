import { Archive, ArrowLeft, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { CampoTags } from '@/notas/CampoTags.tsx'
import { useBorrarNota, useCrearNota, useGuardarNota, useNota, useTags } from '@/notas/consultas.ts'
import { Editor } from '@/notas/Editor.tsx'
import { LIMITES, type Nota as TipoNota } from '@/notas/notas.ts'

/** Lo que se espera desde la última tecla antes de guardar. */
const ESPERA_MS = 1000

/**
 * El detalle de una nota: la misma pantalla para crear y para editar (RF-N1).
 *
 * `/notas/nueva` y `/notas/:id` son dos rutas y un solo componente, porque la
 * diferencia entre las dos dura hasta el primer guardado.
 */
export const Nota = () => {
  const { id: param } = useParams()
  const idRuta = param ? Number(param) : null

  const nota = useNota(idRuta)

  if (idRuta !== null && nota.isPending) {
    return <p className="mx-auto max-w-2xl text-muted-foreground text-sm">Cargando…</p>
  }

  if (idRuta !== null && nota.isError) {
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <p className="text-sm">{nota.error.message}</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => nota.refetch()}>
            Reintentar
          </Button>
          <Button asChild variant="ghost">
            <Link to="/notas">Volver</Link>
          </Button>
        </div>
      </div>
    )
  }

  return <Edicion idRuta={idRuta} cargada={nota.data} />
}

const Edicion = ({ idRuta, cargada }: { idRuta: number | null; cargada?: TipoNota }) => {
  const navigate = useNavigate()

  const [titulo, setTitulo] = useState(cargada?.titulo ?? '')
  const [contenido, setContenido] = useState(cargada?.contenido ?? '')
  const [tags, setTags] = useState<string[]>(cargada?.tags.map(({ nombre }) => nombre) ?? [])
  const [confirmandoBorrado, setConfirmandoBorrado] = useState(false)

  /** Lo último que la API confirmó. Lo que no coincide con esto está sin guardar. */
  const [guardado, setGuardado] = useState({
    titulo: cargada?.titulo ?? '',
    contenido: cargada?.contenido ?? '',
  })

  /**
   * El id de la nota que se está editando. Arranca en el de la ruta y lo
   * adelanta la creación: entre el `POST` y el `navigate` la URL todavía dice
   * `/notas/nueva`, y una tecla en ese hueco tiene que ir al `PATCH` correcto en
   * vez de crear una segunda nota.
   */
  const id = useRef(idRuta)

  /**
   * Qué nota tiene cargada esta pantalla. Es lo que evita que, al navegar a la
   * nota recién creada, su respuesta pise lo que se siguió escribiendo: el id ya
   * figura como cargado, así que el efecto de abajo no toca el borrador.
   */
  const cargado = useRef(idRuta)

  const crear = useCrearNota()
  const guardar = useGuardarNota()
  const borrar = useBorrarNota()
  const tagsEnUso = useTags()

  // Los `.mutate` son estables entre renders; los objetos que los envuelven, no.
  const { mutate: crearNota } = crear
  const { mutate: guardarNota } = guardar

  // Abrir otra nota sin desmontar la pantalla tiene que recargar el borrador.
  useEffect(() => {
    if (cargado.current === idRuta || !cargada) return

    cargado.current = idRuta
    id.current = idRuta
    setTitulo(cargada.titulo)
    setContenido(cargada.contenido)
    setTags(cargada.tags.map(({ nombre }) => nombre))
    setGuardado({ titulo: cargada.titulo, contenido: cargada.contenido })
  }, [idRuta, cargada])

  const sucio = titulo !== guardado.titulo || contenido !== guardado.contenido

  /**
   * El autoguardado: un respiro después de la última tecla y recién ahí la
   * petición. No hay botón de guardar, así que salir de la pantalla no pierde
   * nada — que es el motivo más común para volver a la app vieja.
   *
   * Si la petición falla, `guardado` no se mueve: lo que hay en pantalla sigue
   * contando como sin guardar y el próximo tecleo lo reintenta solo.
   */
  useEffect(() => {
    if (!sucio) return

    const timeout = setTimeout(() => {
      const instantanea = { titulo, contenido }

      if (id.current === null) {
        // La nota se crea recién con el primer guardado: entrar y salir sin
        // escribir nada no deja una nota vacía dando vueltas.
        crearNota(
          { ...instantanea, tags },
          {
            onSuccess: (creada) => {
              id.current = creada.id
              cargado.current = creada.id
              setGuardado(instantanea)
              navigate(`/notas/${creada.id}`, { replace: true })
            },
          },
        )
        return
      }

      guardarNota({ id: id.current, ...instantanea }, { onSuccess: () => setGuardado(instantanea) })
    }, ESPERA_MS)

    return () => clearTimeout(timeout)
    // `crear.mutate` y `guardar.mutate` son estables, los objetos que los
    // contienen no: con `crear` y `guardar` acá, cada render cancelaría el
    // temporizador y lo reiniciaría, y el autoguardado no saldría nunca.
  }, [titulo, contenido, tags, sucio, crearNota, guardarNota, navigate])

  /** Los tags y el archivado son acciones explícitas: no esperan al debounce. */
  const guardarYa = (cambios: { tags?: string[]; archivada?: boolean }) => {
    if (id.current === null) {
      crearNota(
        { titulo, contenido, tags, ...cambios },
        {
          onSuccess: (creada) => {
            id.current = creada.id
            cargado.current = creada.id
            setGuardado({ titulo, contenido })
            navigate(`/notas/${creada.id}`, { replace: true })
          },
        },
      )
      return
    }

    guardarNota({ id: id.current, ...cambios })
  }

  const archivada = cargada?.archivada ?? false
  const guardando = crear.isPending || guardar.isPending
  const fallo = crear.error ?? guardar.error

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="icon" aria-label="Volver a las notas">
          <Link to="/notas">
            <ArrowLeft aria-hidden />
          </Link>
        </Button>

        {/* El estado reemplaza al botón de guardar que no está: sin él no habría
            forma de saber que la nota ya quedó a salvo. */}
        <p role="status" className="text-muted-foreground text-sm">
          <Estado fallo={fallo} guardando={guardando} sucio={sucio} existe={id.current !== null} />
        </p>
      </div>

      <Input
        value={titulo}
        onChange={(evento) => setTitulo(evento.target.value)}
        maxLength={LIMITES.titulo}
        placeholder="Título"
        aria-label="Título de la nota"
        // Es el primer campo de una nota nueva y no le roba el foco a nada.
        autoFocus={idRuta === null}
        className="font-medium text-lg"
      />

      <Editor contenido={contenido} onCambiar={setContenido} />

      <CampoTags
        tags={tags}
        sugerencias={(tagsEnUso.data ?? []).map(({ nombre }) => nombre)}
        onCambiar={(nuevos) => {
          setTags(nuevos)
          guardarYa({ tags: nuevos })
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-border border-t pt-4">
        {/* RF-N6. Se archiva una nota que ya existe: en una vacía no hay nada
            que sacar del listado. */}
        <Button
          type="button"
          variant="ghost"
          onClick={() => guardarYa({ archivada: !archivada })}
          disabled={id.current === null}
          className="text-muted-foreground"
        >
          <Archive aria-hidden />
          {archivada ? 'Desarchivar' : 'Archivar'}
        </Button>

        {/* La confirmación es en el lugar y no un diálogo: un modal traería
            @radix-ui/react-dialog, y una pregunta de dos opciones no pasa las
            cuatro preguntas de stack.md §7. */}
        {confirmandoBorrado ? (
          <div className="flex items-center gap-2">
            <p className="text-sm">¿Borrar la nota?</p>

            <Button
              type="button"
              variant="destructive"
              disabled={borrar.isPending}
              onClick={() =>
                id.current === null
                  ? navigate('/notas')
                  : borrar.mutate(id.current, { onSuccess: () => navigate('/notas') })
              }
            >
              Sí, borrar
            </Button>

            <Button type="button" variant="ghost" onClick={() => setConfirmandoBorrado(false)}>
              No
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setConfirmandoBorrado(true)}
            className="text-destructive"
          >
            <Trash2 aria-hidden />
            Borrar
          </Button>
        )}
      </div>
    </div>
  )
}

const Estado = ({
  fallo,
  guardando,
  sucio,
  existe,
}: {
  fallo: Error | null
  guardando: boolean
  sucio: boolean
  existe: boolean
}) => {
  if (fallo) return <span className="text-destructive">No se pudo guardar</span>
  if (guardando || sucio) return 'Guardando…'
  if (existe) return 'Guardada'

  // Una nota nueva y todavía vacía: no hay nada que informar.
  return null
}
