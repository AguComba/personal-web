# web

Frontend del [proyecto personal](../documentacion/alcance-proyecto-personal.md). Vite + React + TypeScript.

El contrato con el backend está documentado en el README de [`api/`](../api/README.md).
Los esquemas Zod se **copian a mano** desde el backend: no hay paquete compartido (alcance §3).

## Requisitos

- Node 24 LTS (`.nvmrc`)
- pnpm 11

## Desarrollo

```bash
pnpm install
pnpm dev          # http://localhost:5173, con proxy de /api a 127.0.0.1:3000
```

**El backend tiene que estar corriendo**: la app arranca preguntando por la sesión y
sin respuesta muestra "El servidor no está respondiendo". El proxy de `/api` no es una
comodidad, es lo que mantiene todo same-origin para que viaje la cookie de sesión.

| Script | Qué hace |
|---|---|
| `pnpm dev` | Server de desarrollo con HMR |
| `pnpm build` | `tsc -b` + `vite build` → `dist/` |
| `pnpm preview` | Sirve el build local |
| `pnpm typecheck` | Solo los tipos |
| `pnpm lint` / `pnpm format` | Biome |

## Sesión

Toda la app está detrás de `<Sesion>` (`src/auth/Sesion.tsx`), que envuelve las rutas
en `App.tsx`. **No hay ruta `/login`**: cuando no hay sesión, el gate renderiza la
pantalla de login en el lugar, así la URL en la que estabas se conserva y al entrar
volvés a ella sin lógica de redirección.

La cookie es `HttpOnly`: el front nunca la lee ni la manda a mano. Todo pasa por
`pedir()` en `src/api/cliente.ts`, y un `401` en cualquier petición devuelve la app al
login solo (el handler está en `src/main.tsx`).

## Convenciones

- Alias `@/` → `src/` (definido en `vite.config.ts` y `tsconfig.app.json`).
- Estado de servidor: **TanStack Query**, el único estado global. Nada de Redux ni Zustand.
- Modo oscuro por clase `dark` en `<html>` (RF-X4).
- Antes de agregar una dependencia, las cuatro preguntas de [stack.md §7](../documentacion/stack.md).

## Deploy

Este repo se empaqueta como una **imagen de nginx con el `dist/` adentro**
([`Dockerfile`](Dockerfile) + [`nginx.conf`](nginx.conf)). El `pnpm build` corre al
construir la imagen, nunca en la Pi, y la imagen final no lleva Node.

```bash
docker build -t personal-web .
```

Ese nginx sirve los estáticos con fallback de SPA **y proxea `/api`** al contenedor de
la API. El proxy no es comodidad: mantiene un solo origen, que es lo que permite que la
cookie de sesión funcione sin CORS ni `SameSite=None` — imposibles por HTTP.

Escucha en el 80 (HTTP por IP) y en el 443 (HTTPS sobre `ia-local.<tailnet>.ts.net`,
etapa 8), en el mismo `server`. El certificado lo monta el compose en
`/etc/nginx/certs/` y **sin él nginx no arranca**: ver `../deploy/https.md`.

El `nginx.conf` apunta al host `api`. Ese nombre **tiene que resolver cuando arranca
nginx**, o el contenedor no levanta.
