/// <reference lib="webworker" />

/**
 * El service worker mínimo de RNF-4.
 *
 * Existe por un solo motivo: Chrome en Android no ofrece instalar la app si no
 * hay un service worker con un handler de `fetch` registrado. Este handler no
 * intercepta nada — deja pasar toda petición a la red.
 *
 * No hay estrategia de cache y no la va a haber: el funcionamiento offline está
 * fuera de alcance (alcance §6). El beneficio de que no cachee nada es que no
 * hay nada que invalidar en cada deploy, que es de donde salen los bugs de
 * "actualicé y sigo viendo la versión vieja".
 *
 * Este archivo no lo compila `tsconfig.app.json` sino `tsconfig.worker.json`:
 * la lib `webworker` y la lib `dom` no conviven, porque con la de DOM `self` es
 * un `Window` y `fetch` no es uno de sus eventos.
 */
self.addEventListener('fetch', () => {})
