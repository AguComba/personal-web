# personal-web

Frontend del [proyecto personal](../documentacion/alcance-proyecto-personal.md). Vite + React + TypeScript.

El contrato con el backend está documentado en el README de [`personal-api`](../personal-api/README.md).
Los esquemas Zod se **copian a mano** desde el backend: no hay paquete compartido (alcance §3).

## Requisitos

- Node 24 LTS (`.nvmrc`)
- pnpm 11

## Desarrollo

```bash
pnpm install
pnpm dev          # http://localhost:5173, con proxy de /api a 127.0.0.1:3000
```

| Script | Qué hace |
|---|---|
| `pnpm dev` | Server de desarrollo con HMR |
| `pnpm build` | `tsc -b` + `vite build` → `dist/` |
| `pnpm preview` | Sirve el build local |
| `pnpm typecheck` | Solo los tipos |
| `pnpm lint` / `pnpm format` | Biome |

## Convenciones

- Alias `@/` → `src/` (definido en `vite.config.ts` y `tsconfig.app.json`).
- Estado de servidor: **TanStack Query**, el único estado global. Nada de Redux ni Zustand.
- Modo oscuro por clase `dark` en `<html>` (RF-X4).
- Antes de agregar una dependencia, las cuatro preguntas de [stack.md §7](../documentacion/stack.md).

## Deploy

`pnpm build` y los estáticos de `dist/` los sirve el backend: un proceso, un puerto.
