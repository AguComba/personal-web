import type { Fase } from './pomodoro.ts'

/**
 * RF-P5: el aviso sonoro del fin de ciclo.
 *
 * Se sintetiza con la Web Audio API en vez de reproducir un archivo. Son treinta
 * líneas contra un mp3 que hay que buscar, elegir con licencia, versionar y
 * bajar en cada carga desde la Pi (RNF-1).
 */
let audio: AudioContext | null = null

/**
 * Existe separada de `sonarAviso` porque tiene que llamarse **desde el gesto que
 * inicia el timer**: los navegadores solo dejan crear o reanudar un
 * `AudioContext` dentro de una interacción del usuario. Creado recién al
 * terminar el ciclo nacería suspendido y el aviso no sonaría nunca.
 */
export const prepararAviso = () => {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
  } catch {
    // Navegador sin Web Audio: el timer anda igual, mudo.
    audio = null
  }
}

const NOTA = 0.2

const pitido = (contexto: AudioContext, inicio: number, frecuencia: number) => {
  const oscilador = contexto.createOscillator()
  const volumen = contexto.createGain()

  oscilador.type = 'sine'
  oscilador.frequency.value = frecuencia

  // La rampa no es cosmética: un volumen que salta de 0 a 1 y vuelve suena como
  // un click seco además del tono.
  volumen.gain.setValueAtTime(0, inicio)
  volumen.gain.linearRampToValueAtTime(0.3, inicio + 0.02)
  volumen.gain.linearRampToValueAtTime(0, inicio + NOTA)

  oscilador.connect(volumen).connect(contexto.destination)
  oscilador.start(inicio)
  oscilador.stop(inicio + NOTA)
}

const REPETICIONES = 3

/**
 * Dos notas, y el orden dice qué viene: descendente cuando termina el foco
 * (arranca el descanso) y ascendente cuando termina el descanso (se vuelve a
 * trabajar). Es la misma regla que el color — un estado nunca se distingue por
 * una sola señal (sistema-de-diseno.md D2) — aplicada al oído, que es el único
 * sentido disponible cuando no se está mirando la pantalla.
 *
 * El par se repite tres veces: un solo pitido de 0.4s se pierde de fondo
 * cuando se está enfocado, y ahí es justo cuando más hace falta que se note.
 */
export const sonarAviso = (faseQueTermina: Fase) => {
  // A una copia local: sin ella TypeScript no puede saber que `audio` sigue
  // siendo el mismo adentro del callback de abajo.
  const contexto = audio
  if (contexto?.state !== 'running') return

  const par = faseQueTermina === 'foco' ? [880, 587] : [587, 880]
  const notas = Array.from({ length: REPETICIONES }, () => par).flat()

  notas.forEach((nota, indice) => {
    pitido(contexto, contexto.currentTime + indice * (NOTA + 0.02), nota)
  })
}
