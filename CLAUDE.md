# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Frontend del proyecto personal: una app de **finanzas personales** self-hosted en una Raspberry Pi de la red de casa, **un solo usuario**, accesible por IP en la LAN y por Tailscale cuando se está afuera. Es una PWA responsive, mobile-first. Nació reemplazando notas, finanzas, calendario/tareas y pomodoro; en la etapa 6 se retiró todo lo que no era finanzas, porque era lo único que se usaba.

El proyecto se escribe en español: código, comentarios, commits y documentación.

## Documentación

Vive en `../documentacion/` (fuera de este repo). **`stack.md` es la fuente de verdad del stack**: si el alcance o el plan de implementación dicen otra cosa, manda stack.md.

| Archivo | Cuándo leerlo |
|---|---|
| `stack.md` | Antes de tocar cualquier decisión de tecnología, versión o dependencia |
| `sistema-de-diseno.md` | **Antes de escribir cualquier color, tamaño de texto o espaciado** |
| `alcance-proyecto-personal.md` | Requerimientos RF/RNF (§5, §7) y qué está fuera de alcance (§6) |
| `plan-de-implementacion.md` | En qué etapa estamos y qué bloquea qué |
| `historias-de-usuario.md` | Las HU, una por requerimiento funcional |

El contrato con el backend está en `../api/README.md`.

Estado actual: **etapa 6** (retiro y rediseño). Se borraron notas, tareas, pomodoro, vínculos, la búsqueda global y la home "Hoy", y finanzas pasó a ser la app entera: sus pantallas cuelgan de la raíz y son los destinos de la barra. Se sumaron el tablero de inicio (con el ritmo del mes), la tendencia de seis meses en Resumen y la búsqueda en Movimientos. La etapa cierra por uso: cuando abrir la app alcanza para saber cómo viene el mes.

**Etapa 7** (ahorros, RF-F11): el tipo de categoría `ahorro` es un fondo en dólares. El tablero y `TotalesDelMes` muestran Ahorrado y Disponible en vez del balance; Resumen suma `Ahorros.tsx` (total, dólar promedio y acumulado de doce meses en barras `primary`) y el desglose por fondo. El formulario completo, con un fondo elegido, pide pesos y dólares y elige aporte, retiro o saldo inicial (`modoDeAhorro` en `finanzas.ts`); `/movimientos/nuevo?categoria=ID` llega con el fondo puesto. La carga rápida no ofrece fondos: es para gastos.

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

## Layout y rutas

El shell es `src/layout/Layout.tsx`, montado como **layout route** en `App.tsx`: las pantallas van en su `<Outlet />` y la barra no se vuelve a montar al navegar.

| Ruta | Pantalla |
|---|---|
| `/` | `Inicio`: el tablero, con la carga rápida arriba |
| `/movimientos`, `/movimientos/nuevo`, `/movimientos/:id` | El listado y el formulario |
| `/resumen` | Tendencia, totales, comparativa y desglose |
| `/ajustes` | Cuentas, categorías, tema, export y cerrar sesión |
| `/finanzas/*` | Redirige a la ruta sin el prefijo: son las de antes de la etapa 6 |

- **`src/layout/destinos.ts` es la fuente única de los destinos** de la barra: Inicio, Movimientos, Resumen y Ajustes. Agregar uno es agregar una fila.
- La navegación es **barra inferior en celular y rail lateral en `md:`**. Abajo y no arriba porque P4 pide toda acción frecuente en ≤ 2 taps y ahí llega el pulgar. La barra lleva `pb-[env(safe-area-inset-bottom)]` — sin eso el indicador del iPhone le queda encima.
- **En celular no hay encabezado fijo**: con Ajustes en la barra y salir adentro de Ajustes, lo único que le quedaba era repetir el título de la pantalla. El `main` respeta `safe-area-inset-top`.
- **`src/components/Encabezado.tsx`** tiene el `Encabezado` de cada pantalla (título, acción y, solo en el formulario, "volver"), la `Seccion` —la tarjeta con título que es la unidad visual de todas las pantallas— y el `LinkDeSeccion` de su esquina.
- **El "volver" del formulario usa el historial**, no una ruta fija: así se vuelve a la lista como estaba o a la home, según de dónde se vino. Solo si se entró directo por URL (`location.key === 'default'`) va a `/movimientos`.
- El 404 es del cliente: nginx nunca devuelve uno propio, porque el fallback de SPA manda cualquier ruta al `index.html`.

Los destinos se distinguen **por ícono, no por color** (`sistema-de-diseno.md` §4): ningún ítem lleva color propio, solo activo (`primary`) o inactivo (`muted-foreground`).

## Componentes

`shadcn/ui` se copia al repo a mano. **El CLI no se usa:** su `init` obliga a elegir un preset y todos traen tema propio y Geist como webfont, que el sistema de diseño prohíbe y que además reescribiría `index.css`. Copiar los tres archivos que hacen falta (`components.json`, `src/lib/utils.ts`, el componente) es exactamente lo que el CLI hace.

`src/components/ui/button.tsx` tiene **dos tamaños y los dos miden 44px de alto**: no hay variante chica, porque el mínimo de área táctil aplica a todo lo que se toca. Las variantes se agregan cuando aparece la pantalla que las pide: `destructive` entró con el primer borrado, y `secondary` y `link` siguen sin usarse.

`src/components/ui/input.tsx` es el único lugar donde se define cómo se ve un campo: `text-base` (nunca `text-sm`), 44px de alto, borde `input` y el anillo de foco. El borde de error sale de `aria-invalid`, así que el formulario pone el atributo y no una clase.

## Alias `@/`

Apunta a `src/` y está definido en **dos lugares que hay que mantener sincronizados**: `vite.config.ts` (para el bundler) y `tsconfig.app.json` (para el typecheck). TypeScript 7 eliminó `baseUrl`, así que los `paths` se resuelven relativos al tsconfig.

## Estado

**TanStack Query es el único estado global** (el `QueryClientProvider` está en `src/main.tsx`). No se usa Redux, Zustand, Jotai ni Context. El Context del pomodoro, que era la única excepción, se fue con él en la etapa 6.

## Finanzas (`src/finanzas/`)

`finanzas.ts` es dominio puro —los esquemas Zod copiados de `api/README.md`, los límites, `signoDe` y `agrupar`—, `consultas.ts` habla con la API, el resto son vistas y las pantallas viven en `src/paginas/`. `dinero.ts` es **copia a mano de `api/src/finanzas/dinero.ts`**: el original vive allá porque allá hay tests.

**La home es un tablero con la carga rápida arriba**, no un menú. La carga es lo que se hace veinte veces por semana y sigue a cero taps al abrir la app; debajo está cómo viene el mes (gastado, balance, el ritmo, en qué se va y lo último cargado), así que al cargar un gasto se ve en el acto dónde deja el mes. En `lg:` son dos columnas: lo que se hace a la izquierda, lo que se mira a la derecha. **No tiene endpoint propio**: se arma con `rapido`, `resumen`, `ritmo` y `movimientos`, con las mismas claves que el resto, así que todo se actualiza solo al cargar.

Lo que no es obvio y se rompe si se toca de memoria:

- **En la carga rápida, el tap sobre la categoría es el submit.** Monto, tap, listo: los dos taps que pide P4. Lo que reemplaza a la confirmación previa es el "Deshacer" que aparece después, que borra el movimiento recién creado — el error se paga solo cuando ocurre, no en cada carga, y encima no hace falta un Toast, que este proyecto no tiene.
- **La grilla de la carga rápida son las ocho categorías más usadas, y la novena celda es "Otra"** (`OtraCategoria.tsx`): despliega en el lugar la lista completa —egresos primero— y el mismo campo busca y crea. Buscar y crear no se separan en dos controles porque son la misma intención escrita igual, y decidir antes de escribir si la categoría ya existe es justo lo que uno no recuerda. **`puedeCargar()` se pregunta antes de crear**: con el monto vacío, la categoría no tiene que llegar a existir, o queda basura para borrar en ajustes.
- **`category.name` no es único en la base**: el duplicado lo evita el front comparando normalizado —sin acentos y en minúsculas— o no lo evita nadie.
- **El monto va en un `<input inputMode="decimal">`, nunca `type="number"`**: su teclado móvil es inconsistente, acepta exponentes, y `valueAsNumber` devuelve el `float` que RNF-D1 prohíbe. El texto se convierte con `aCentavos`, que es aritmética entera, y `textoDeMonto` es la vuelta para editar.
- **La fecha es un `<input type="date">` nativo.** Su valor es literalmente `YYYY-MM-DD`, que es lo que guarda la base: entre el campo y la API no hay ninguna conversión ni zona horaria. Y en el celular abre el calendario del sistema.
- **Las fechas salen de `src/dominio/fechas.ts`** (ver más abajo).
- **El monto del listado va en `foreground`, con su signo, y no de rojo.** En un mes casi todo es egreso: pintar la columna entera lo vuelve ruido. `text-ingreso` y `text-egreso` se gastan en los totales (`TotalesDelMes`, las barras de la tendencia) y en un balance negativo, que es donde el color distingue algo. Lo gastado de la home va grande y en `foreground`: pintarlo de `egreso` lo volvería alarma permanente.
- **El listado se agrupa por día** (`MovimientosAgrupados`), con el neto del día en el encabezado, que va pegado arriba al scrollear. Con búsqueda se agrupa **por mes**, y las filas recuperan la fecha que en el listado del mes ya dice el encabezado.
- **La búsqueda (`?q=`) recorre todo el historial**, no el mes: lo que se busca por nombre casi nunca se sabe de qué mes era. Con texto, el selector de mes se esconde; cuenta y categoría siguen filtrando. El filtro lo hace la API (sin acentos ni mayúsculas) y corta en 200. `CampoBusqueda` guarda `onCambiar` en un ref por el debounce: con la función en las dependencias, cada render cancela el temporizador y no se busca nunca.
- **Mes, filtros y búsqueda viven en la URL**, no en un `useState`: el botón atrás del celular deshace un filtro en vez de salir de la pantalla. "Limpiar filtros" es un solo `setParams` con los dos cambios: dos llamadas seguidas partirían de los mismos params y la segunda pisaría a la primera.
- **Los gráficos son propios** (stack.md §3, §7 pregunta 3). `GraficoRitmo` es un SVG de dos polilíneas con `preserveAspectRatio="none"` y `vector-effect: non-scaling-stroke` —sin eso el trazo se ensancha con el `viewBox`—: el mes actual en `primary` sólido, el anterior en `muted-foreground` punteado, y una frase que dice lo mismo en palabras (D2). `GraficoTendencia` son barras CSS como `Barra`, con altura en %; cada mes es un botón que elige ese mes en Resumen. **La tendencia termina siempre en el mes en curso**: si siguiera al elegido, tocar una barra correría el gráfico bajo el dedo.
- **Un reintegro va en la categoría de egreso que devuelve, con `reintegro: true`, y suma.** No es una categoría de ingreso: así el karting que adelanté y me devolvieron cuesta lo que puse, y no infla ingresos y egresos a la vez. El signo sale de `signoDe(tipo, reintegro)`, nunca del tipo solo. En la carga rápida es un botón que se prende (`MarcaReintegro`) y **se apaga solo después de guardar**; en el formulario son dos opciones y solo aparecen con una categoría de egreso. Una categoría puede cerrar el mes negativa: el desglose la muestra "a favor", sin porcentaje.
- **Las filas del desglose y del "en qué se va" de la home llevan al listado filtrado** por esa categoría y ese mes: después de ver que algo se llevó el 30%, lo siguiente es ver en qué.
- **La diferencia de la comparativa (RF-F7) no lleva color, lleva flecha.** En una comparativa de egresos "gasté más" es malo, que es al revés de lo que dicen los tokens —verde es ingreso, no "bien"—. Antes que un noveno color con dos significados, un ícono, que además cumple D2 gratis.
- **`useInvalidarFinanzas` invalida `['finanzas']` entera y no por partes.** Cargar un movimiento cambia el listado, el resumen, la comparativa, la tendencia, el ritmo **y** `/rapido`, porque la cuenta por defecto y el orden de las categorías se derivan de los movimientos.
- **La cuenta elegida es un valor derivado, no un `useEffect`:** `elegida ?? rapido.cuentaPorDefecto`. Sincronizar el estado con la respuesta en un efecto pisaría la elección del usuario en cada refetch.
- **Los únicos `style` inline son el ancho de `Barra.tsx` y la altura de las barras de `GraficoTendencia`.** Una clase de Tailwind no puede existir antes que el dato; es un porcentaje y no un color, así que no rompe la regla de que todo color sale de un token.
- **`components/ui/select.tsx` es el `<select>` del navegador con las clases del `Input`**, no un componente de shadcn: la lista es cerrada y en el celular abre la rueda del sistema.
- **No hay pantalla de lectura de un movimiento.** Son cinco campos: tocar una fila va derecho a editar, y el formulario **tiene botón de guardar**: un movimiento a medio cargar no es un borrador útil.
- El estado vacío de la home (`SinDatos`) dispara `POST /finanzas/semilla`. Crear diez categorías a mano antes de poder anotar el primer gasto sería el peor primer minuto posible.

## Tema (`src/tema/`)

RF-X4. La clase `dark` en `<html>` es lo que cambia todos los tokens a la vez, y por eso ningún componente escribe una variante `dark:`.

- **Son tres opciones y el default es "Sistema"**, no un interruptor: es lo que hace que la app se ponga oscura de noche sin acordarse de tocar nada. La preferencia es de cada dispositivo (`localStorage`).
- **`index.html` repite la lógica en tres líneas, a propósito.** Es lo único duplicado del proyecto: sin ese script, la clase se pone recién cuando arrancó el bundle y cargar la app en oscuro muestra un fogonazo claro en cada carga.
- **Los dos `<meta name="theme-color">` se actualizan por JS.** Se distinguen por `prefers-color-scheme`, que es correcto hasta que existe un toggle: elegir "oscuro" con el sistema en claro dejaría la barra del navegador blanca. Se les escribe el mismo valor a los dos.
- El listener de `prefers-color-scheme` se instala una vez en `main.tsx` y no en un componente: con el tema en "sistema", el cambio tiene que aplicarse esté en la pantalla que esté.
- Los dos hex de `tema.ts` son la única excepción a "ningún color se escribe suelto": un `<meta>` no puede leer una variable de CSS.

## Ajustes (`src/paginas/Ajustes.tsx`)

Todo lo que se toca una vez cada tanto, en una pantalla: cuentas y categorías (`AbmCuentas`, `AbmCategorias`), el tema, el export y cerrar sesión. Hasta la etapa 5 eran dos pantallas detrás de dos engranajes, más el salir en el encabezado.

**El export es un `<a>` y no un `fetch`** (RF-X3). El backend contesta con `Content-Disposition: attachment`, así que la descarga la maneja el navegador y la cookie la adjunta él; con `fetch` habría que armar un Blob y un `<a download>` sintético para terminar en el mismo lugar.

## Fechas y componentes compartidos

**`src/dominio/fechas.ts`** son las fechas civiles (`YYYY-MM-DD`) de `transaction.date`. Vive en `dominio/` —al lado de `colores.ts`— porque subió ahí cuando tareas también las usaba, y quedó después de su retiro.

**Nunca hace `new Date('2026-08-15')`** — eso es medianoche UTC y en Córdoba se formatea como el 14. Una fecha civil se parsea con `parse`, que la lee en local y no mueve nada; `TZDate` con la zona fija se reserva para lo que sí es un instante, que es "hoy".

**Y tampoco `Date.UTC` para después formatear.** Es la misma trampa del otro lado y es la que tenía `correrMes`: construir el 1 de septiembre en UTC y formatearlo en local devuelve agosto, así que el selector de mes no avanzaba y retrocedía de a dos. Si el resultado se va a leer con `format`, la fecha se construye en local (`new Date(anio, mes, dia)`); si se va a leer con `toISOString`, en UTC (`sumarDias`). Los dos extremos en el mismo marco, siempre.

**`src/components/SelectorMes.tsx`** es el mismo control en el listado de movimientos y en el resumen, y **`src/components/Encabezado.tsx`** el encabezado y las tarjetas de todas las pantallas. Están en `components/` y no en `components/ui/`: eso último es shadcn copiado, esto es del proyecto.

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

- **Gráficos: propios, sin librería.** Las barras son `div` con `width` o `height` en %, y el ritmo es un SVG de dos polilíneas. Nada de Recharts ni Chart.js (stack.md §6).
- **Fechas:** `date-fns` + `TZDate` de `@date-fns/tz` con `America/Argentina/Cordoba` fija (RNF-D2). Nada de Luxon, Moment ni dayjs.
- **Componentes:** Tailwind 4 (vía `@tailwindcss/vite`) + shadcn/ui **copiado al repo**, no instalado como dependencia. Material UI y Chakra están descartados por bundle y runtime de estilos.
- **Dark mode** por clase `dark` en `<html>` (RF-X4), con el toggle en `/ajustes`. Ver la sección de tema.
- **Montos** en centavos como enteros: la conversión a pesos es de presentación.

## Diseño

Todo está en `../documentacion/sistema-de-diseno.md`; los valores viven en `src/index.css`. Lo que hay que saber para no romperlo:

- **Ningún color se escribe suelto.** Nada de `bg-white`, `text-neutral-500` ni un hex: siempre un token (`bg-background`, `text-muted-foreground`, `text-ingreso`). Un color fuera de los tokens es un color que el modo oscuro no puede corregir.
- **Los tokens no llevan variante `dark:`.** `bg-background` ya cambia solo. Si estás escribiendo `dark:` para un color, es que estás usando la clase equivocada.
- **Los nombres de la capa base están en inglés** (`background`, `foreground`, `muted-foreground`, `primary`, `border`, `input`, `ring`, `destructive`) porque es el contrato de shadcn/ui. Lo que inventa el proyecto va en español: `ingreso`, `egreso`, `etiqueta-*`.
- **`accent` es el fondo del hover, no el acento.** El acento del proyecto es `primary`.
- **Los colores de categoría son 8 slugs**, no hex (`src/dominio/colores.ts`, copia de `api/`). Nunca pintan texto: son un punto o una barra, y el texto va en `foreground`. La clase sale del mapa `fondoDeColor`, escrita entera — Tailwind no encuentra un `` `bg-etiqueta-${x}` `` armado en runtime.
- **Los `<input>` van en `text-base`**, nunca `text-sm`: abajo de 16px iOS hace zoom al enfocar.
- **44px de área táctil** (`min-h-11`) en todo lo que se toque, y foco siempre visible con `focus-visible:ring-2 focus-visible:ring-ring`.
- `index.css` tiene un `@source not "../**/*.md"`: Tailwind escanea todo el proyecto y sin eso los nombres de clase citados en los `.md` generarían CSS muerto.

## PWA

`vite-plugin-pwa` en `vite.config.ts`, con manifest, íconos y un **service worker pass-through que no cachea nada** (`src/sw.ts`):

```js
self.addEventListener('fetch', () => {})
```

Existe solo porque Chrome en Android exige un SW con handler de `fetch` para ofrecer la instalación. **El funcionamiento offline está fuera de alcance** (alcance §6): no hay estrategia de cache ni nada que invalidar en cada deploy.

Tres cosas que se rompen si se tocan sin saber:

- **`injectManifest: { injectionPoint: undefined }`.** Es lo que hace que workbox no exija que el SW referencie `self.__WB_MANIFEST`. Sacarlo mete un precache que nadie quiere. Con esto, el `dist/sw.js` son 38 bytes y no tiene una línea de workbox.
- **`src/sw.ts` se compila con `tsconfig.worker.json`, no con el de la app**, y está en el `exclude` de `tsconfig.app.json`: las libs `webworker` y `dom` declaran dos `self` incompatibles. Ese tsconfig **también tiene que estar en el `COPY` del `Dockerfile`** o el build rompe adentro de la imagen y no en local.
- **Los íconos son PNG commiteados**, generados con `rsvg-convert` (se regeneraron en la etapa 6, cuando el favicon pasó de cuatro puntos cruzados a tres barras) (los comandos están en `iconos/pwa-maskable.svg`). El maskable tiene fuente propia y no es un resize del favicon: el sistema lo recorta con su forma, así que va a sangre y sin esquinas redondeadas. `iconos/` está fuera de `public/` porque es fuente de build y no algo que se sirva.

**En Android se instala solo desde el HTTPS**, `https://ia-local.<tailnet>.ts.net:8443` (etapa 8): un service worker solo se registra en contexto seguro, y la IP por HTTP no lo es. Entrando por IP la app anda igual, pero Chrome no ofrece instalarla. En iOS instala de las dos formas, porque "Agregar a inicio" no exige SW. Ver `stack.md` §3.

## Dependencias

Antes de instalar cualquier cosa que no esté en `stack.md`, las cuatro preguntas de su §7: ¿resuelve un RF/RNF o es comodidad?, ¿cuánto suma al bundle (RNF-1: carga < 2 s)?, ¿se escribe en menos de 100 líneas propias?, ¿sobrevive a que su autor la abandone?

Lint y formato son **Biome**, no ESLint, Prettier ni oxlint: comillas simples, sin punto y coma, ancho 100.

## Deploy

Este repo se empaqueta como una **imagen Docker de nginx con el `dist/` adentro** (`Dockerfile` + `nginx.conf`). El `pnpm build` corre al construir la imagen, nunca en la Pi, y la imagen final no tiene Node.

Ese nginx hace dos cosas y las dos importan:

1. **Sirve los estáticos** con fallback de SPA (`try_files ... /index.html`), para que entrar directo a una ruta de react-router desde el celular devuelva el HTML.
2. **Proxea `/api`** al contenedor de la API. Es lo que mantiene un solo origen, y por eso la cookie de sesión funciona sin CORS ni `SameSite=None` — que por HTTP dejarían el login en un bucle.

Escucha en el 80 (HTTP por IP, que usa la CLI) y en el 443 (HTTPS de la etapa 8), **en el mismo `server`**: lo que cambia es el transporte, no lo que se sirve. No redirige a HTTPS a propósito. **Sin los certificados montados en `/etc/nginx/certs/` el contenedor no arranca**: nginx los valida al iniciar (`../deploy/https.md`).

El `nginx.conf` apunta al host `api`. Ese nombre **tiene que resolver cuando arranca nginx** o el contenedor no levanta.

En dev nada de esto corre: `pnpm dev` y el proxy de Vite manda `/api` al `127.0.0.1:3000`.
