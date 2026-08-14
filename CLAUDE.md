# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Frontend del proyecto personal: una app self-hosted en una Raspberry Pi de la red de casa, **un solo usuario**, accesible por IP en la LAN y por Tailscale cuando se está afuera. Reemplaza notas, finanzas, calendario/tareas y pomodoro con un modelo de datos común. Es una PWA responsive, mobile-first en las pantallas de carga rápida.

El proyecto se escribe en español: código, comentarios, commits y documentación.

## Documentación

Vive en `../documentacion/` (fuera de este repo). **`stack.md` es la fuente de verdad del stack**: si el alcance o el plan de implementación dicen otra cosa, manda stack.md.

| Archivo | Cuándo leerlo |
|---|---|
| `stack.md` | Antes de tocar cualquier decisión de tecnología, versión o dependencia |
| `sistema-de-diseno.md` | **Antes de escribir cualquier color, tamaño de texto o espaciado** |
| `alcance-proyecto-personal.md` | Requerimientos RF/RNF (§5, §7) y qué está fuera de alcance (§6) |
| `plan-de-implementacion.md` | En qué etapa estamos y qué bloquea qué |
| `historias-de-usuario.md` | Las 28 HU, una por requerimiento funcional |

El contrato con el backend está en `../api/README.md`.

Estado actual: **etapa 0** (esqueleto). Una sola ruta con una pantalla vacía, detrás del login. La etapa 1 es el pomodoro, que es puro cliente y no depende de la API.

## Comandos

```bash
pnpm dev        # http://localhost:5173, proxy de /api a 127.0.0.1:3000
pnpm build      # tsc -b && vite build → dist/
pnpm preview    # sirve el build local
pnpm typecheck  # tsc -b
pnpm lint       # biome check .
pnpm format     # biome check --write .
```

Node 24 y pnpm 11, fijados en `mise.toml` y `.nvmrc`. **No hay tests configurados en este repo**: los tests unitarios del proyecto viven en `api/`, sobre lógica de finanzas y fechas (alcance §6).

## Alias `@/`

Apunta a `src/` y está definido en **dos lugares que hay que mantener sincronizados**: `vite.config.ts` (para el bundler) y `tsconfig.app.json` (para el typecheck). TypeScript 7 eliminó `baseUrl`, así que los `paths` se resuelven relativos al tsconfig.

## Estado

**TanStack Query es el único estado global** (el `QueryClientProvider` está en `src/main.tsx`). Para datos del servidor no se usa Redux, Zustand, Jotai ni Context: la cache de Query ya cubre el 95% del estado de esta app.

La única excepción prevista es el **pomodoro** (RF-P6): necesita un Context propio porque su timer tiene que seguir corriendo mientras se navega, y persiste configuración y estado en `localStorage` para sobrevivir a un refresh.

## Sesión y llamadas a la API

**Toda petición pasa por `pedir()` de `src/api/cliente.ts`.** Nada de `fetch` suelto en un componente: ahí está la base `/api`, el parseo del `{ error }` que contesta el backend y el `ErrorApi` con el código HTTP a mano, que es lo que permite distinguir un 401 de un 429.

- **La cookie es `HttpOnly`: el front no la lee, no la guarda y no la manda.** La adjunta el navegador. No hay token en `localStorage` ni header `Authorization`, y no hay que agregar `credentials: 'include'` — en producción nginx sirve el SPA y proxea `/api`, y en dev lo mismo hace el proxy de Vite: en los dos casos el navegador ve un solo origen.
- `<Sesion>` (`src/auth/Sesion.tsx`) envuelve las rutas en `App.tsx` y es la puerta de la app. **No hay ruta `/login`** a propósito: el gate renderiza el login en el lugar, así se conserva la URL en la que estabas y no hace falta lógica de "volver a donde iba".
- El gate distingue tres estados, y los tres importan: cargando, **API que no responde** y sin sesión. Mostrar el login cuando la Pi está reiniciando haría pensar que la contraseña dejó de andar.
- Un `401` en cualquier petición devuelve la app al login solo, desde el `QueryCache`/`MutationCache` de `src/main.tsx`. Es lo que evita que una cookie vencida a los 30 días se vea como errores sueltos.
- En el logout se limpia la cache con `removeQueries`, **nunca con `cache.clear()`**: `clear()` también tira la entrada de la sesión y deja al observador ya montado enganchado a la entrada vieja, así que la UI se queda mostrando la app como si nada.

## Tipos compartidos

Los esquemas **Zod se copian a mano** desde `api/`. No hay paquete compartido, monorepo ni cliente RPC generado: los dos repos son independientes a propósito (alcance §3). Lo que se copia son esquemas, no interfaces sueltas — un esquema da el tipo por inferencia y además valida.

## Decisiones de UI ya cerradas

Están tomadas en `stack.md` §3 y §6. No se "resuelven" instalando una librería:

- **Gráficos: ninguno.** RF-F5 y RF-F7 son barras horizontales con porcentaje: un `div` con `width` en %. Nada de Recharts ni Chart.js.
- **Calendario: grilla propia** con `date-fns`. Una grilla mensual con tareas por día son ~80 líneas; FullCalendar está descartado.
- **Fechas:** `date-fns` + `TZDate` de `@date-fns/tz` con `America/Argentina/Cordoba` fija (RNF-D2). Nada de Luxon, Moment ni dayjs.
- **Componentes:** Tailwind 4 (vía `@tailwindcss/vite`) + shadcn/ui **copiado al repo**, no instalado como dependencia. Material UI y Chakra están descartados por bundle y runtime de estilos.
- **Dark mode** por clase `dark` en `<html>` (RF-X4). Los valores de los dos temas ya están definidos; el toggle es de la etapa 5.
- **Markdown:** `react-markdown` + `remark-gfm`. RF-N2 pide editor de **texto plano con preview**: nada de TipTap ni WYSIWYG.
- **Drag & drop** (`@dnd-kit/core`) es solo desktop y solo *después* de que la edición de fecha por formulario ya cumpla la HU (RF-T5).
- **Montos** en centavos como enteros: la conversión a pesos es de presentación.

## Diseño

Todo está en `../documentacion/sistema-de-diseno.md`; los valores viven en `src/index.css`. Lo que hay que saber para no romperlo:

- **Ningún color se escribe suelto.** Nada de `bg-white`, `text-neutral-500` ni un hex: siempre un token (`bg-background`, `text-muted-foreground`, `text-ingreso`). Un color fuera de los tokens es un color que el modo oscuro no puede corregir.
- **Los tokens no llevan variante `dark:`.** `bg-background` ya cambia solo. Si estás escribiendo `dark:` para un color, es que estás usando la clase equivocada.
- **Los nombres de la capa base están en inglés** (`background`, `foreground`, `muted-foreground`, `primary`, `border`, `input`, `ring`, `destructive`) porque es el contrato de shadcn/ui. Lo que inventa el proyecto va en español: `ingreso`, `egreso`, `foco`, `descanso`, `vencida`, `etiqueta-*`.
- **`accent` es el fondo del hover, no el acento.** El acento del proyecto es `primary`.
- **Los colores de tag y categoría son 8 slugs**, no hex (`src/dominio/colores.ts`, copia de `api/`). Nunca pintan texto: son un punto o una barra, y el texto va en `foreground`. La clase sale del mapa `fondoDeColor`, escrita entera — Tailwind no encuentra un `` `bg-etiqueta-${x}` `` armado en runtime.
- **Los `<input>` van en `text-base`**, nunca `text-sm`: abajo de 16px iOS hace zoom al enfocar.
- **44px de área táctil** (`min-h-11`) en todo lo que se toque, y foco siempre visible con `focus-visible:ring-2 focus-visible:ring-ring`.
- `index.css` tiene un `@source not "../**/*.md"`: Tailwind escanea todo el proyecto y sin eso los nombres de clase citados en los `.md` generarían CSS muerto.

## PWA

`vite-plugin-pwa` con manifest, íconos y un **service worker pass-through que no cachea nada**:

```js
self.addEventListener('fetch', () => {})
```

Existe solo porque Chrome en Android exige un SW con handler de `fetch` para ofrecer la instalación. **El funcionamiento offline está fuera de alcance** (alcance §6): no hay estrategia de cache ni nada que invalidar en cada deploy.

## Dependencias

Antes de instalar cualquier cosa que no esté en `stack.md`, las cuatro preguntas de su §7: ¿resuelve un RF/RNF o es comodidad?, ¿cuánto suma al bundle (RNF-1: carga < 2 s)?, ¿se escribe en menos de 100 líneas propias?, ¿sobrevive a que su autor la abandone?

Lint y formato son **Biome**, no ESLint, Prettier ni oxlint: comillas simples, sin punto y coma, ancho 100.

## Deploy

Este repo se empaqueta como una **imagen Docker de nginx con el `dist/` adentro** (`Dockerfile` + `nginx.conf`). El `pnpm build` corre al construir la imagen, nunca en la Pi, y la imagen final no tiene Node.

Ese nginx hace dos cosas y las dos importan:

1. **Sirve los estáticos** con fallback de SPA (`try_files ... /index.html`), para que entrar directo a una ruta de react-router desde el celular devuelva el HTML.
2. **Proxea `/api`** al contenedor de la API. Es lo que mantiene un solo origen, y por eso la cookie de sesión funciona sin CORS ni `SameSite=None` — que sin HTTPS (RNF-S4) dejarían el login en un bucle.

El `nginx.conf` apunta al host `api`. Ese nombre **tiene que resolver cuando arranca nginx** o el contenedor no levanta.

En dev nada de esto corre: `pnpm dev` y el proxy de Vite manda `/api` al `127.0.0.1:3000`.
