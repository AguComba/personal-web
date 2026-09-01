import { useState } from 'react'
// RF-X4: el modo oscuro. La clase `dark` en `<html>` es lo que hace que todos
// los tokens de `index.css` cambien de valor a la vez — por eso ningún
// componente escribe una variante `dark:` y por eso no hay ningún color suelto
// (sistema-de-diseno.md, D1).
//
// **Son tres opciones y no un interruptor**: "sistema" es el default y es lo que
// hace que la app se ponga oscura de noche sin que uno se acuerde de tocar nada.
// Claro y oscuro existen para cuando el sistema no es lo que uno quiere.

export const TEMAS = ['sistema', 'claro', 'oscuro'] as const

export type Tema = (typeof TEMAS)[number]

const CLAVE = 'tema'

/**
 * Los dos valores de `--background` del sistema de diseño (zinc-50 y zinc-950).
 *
 * Es el único lugar del front donde un color va escrito y no sale de un token,
 * y es por la misma razón por la que ya estaban en `index.html`: un `<meta>` no
 * puede leer una variable de CSS. Si cambia `--background`, cambian acá.
 */
const FONDO = { claro: '#fafafa', oscuro: '#09090b' }

const preferenciaOscura = () => window.matchMedia('(prefers-color-scheme: dark)')

const esTema = (valor: unknown): valor is Tema => TEMAS.includes(valor as Tema)

export const leerTema = (): Tema => {
  try {
    const guardado = localStorage.getItem(CLAVE)

    return esTema(guardado) ? guardado : 'sistema'
  } catch {
    // Modo privado o almacenamiento bloqueado: se sigue con el del sistema,
    // igual que hace el pomodoro con su configuración.
    return 'sistema'
  }
}

export const guardarTema = (tema: Tema) => {
  try {
    localStorage.setItem(CLAVE, tema)
  } catch {
    // Se pierde la preferencia para la próxima carga; la de esta sesión anda.
  }
}

export const esOscuro = (tema: Tema) =>
  tema === 'oscuro' || (tema === 'sistema' && preferenciaOscura().matches)

/**
 * Aplica el tema al documento: la clase que leen los tokens y el color de la
 * barra del navegador.
 *
 * Los dos `<meta name="theme-color">` de `index.html` se distinguen por
 * `prefers-color-scheme`, que es lo correcto **hasta que existe un toggle**:
 * elegir "oscuro" con el sistema en claro dejaría la barra blanca. Se les
 * escribe el mismo valor a los dos, así el que gane dice lo que corresponde.
 */
export const aplicarTema = (tema: Tema) => {
  const oscuro = esOscuro(tema)

  document.documentElement.classList.toggle('dark', oscuro)

  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute('content', oscuro ? FONDO.oscuro : FONDO.claro)
  }
}

/**
 * Se llama una vez desde `main.tsx`, antes de renderizar.
 *
 * El listener queda vivo para toda la sesión y no adentro de un componente: con
 * el tema en "sistema", que el celular pase a oscuro a la noche tiene que
 * cambiar la app esté en la pantalla que esté, y no solo si el usuario está
 * mirando los ajustes.
 *
 * El `index.html` hace lo mismo en tres líneas antes de que cargue nada: acá se
 * repite a propósito. Sin ese script, cargar la app en oscuro pinta primero la
 * pantalla clara y después la corrige, y ese parpadeo se ve en cada carga.
 */
export const iniciarTema = () => {
  aplicarTema(leerTema())

  preferenciaOscura().addEventListener('change', () => {
    if (leerTema() === 'sistema') aplicarTema('sistema')
  })
}

/**
 * El tema y cómo cambiarlo, para la pantalla de ajustes.
 *
 * No hay Context ni store: la preferencia se aplica al documento en el acto
 * —`classList.toggle` en `<html>`— así que no hay nada que propagar por el
 * árbol. El `useState` existe únicamente para que el control marque cuál está
 * elegido.
 */
export const useTema = () => {
  const [tema, setEstado] = useState(leerTema)

  const cambiar = (elegido: Tema) => {
    setEstado(elegido)
    guardarTema(elegido)
    aplicarTema(elegido)
  }

  return { tema, cambiar }
}
