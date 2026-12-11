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

Estado actual: **etapa 5** (cruces), construida sobre la 4 (tareas), la 3 (finanzas), la 2 (notas), la 1 (pomodoro) y el shell de la 0. Las cuatro primeras se cierran por uso y no por código: la 1 cuando se deja de buscar el pomodoro en YouTube, la 2 cuando se deja de abrir la app de notas, la 3 cuando se deja de abrir la de gastos, la 4 cuando se deja de abrir la de tareas. La 5 cierra cuando la home es el punto de entrada del día y no se abre ninguna otra pantalla para empezarlo.

La etapa 5 trajo los vínculos (HU-N7, HU-T6, HU-X2), la home "Hoy" (HU-H1 a H5), la búsqueda global (HU-X1), el export (HU-X3) y el modo oscuro (HU-X4). Con eso **las 28 HU están construidas**.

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

El shell es `src/layout/Layout.tsx`, montado como **layout route** en `App.tsx`: las pantallas van en su `<Outlet />`, así la barra no se vuelve a montar al navegar — lo que importa desde la etapa 1, porque el timer del pomodoro tiene que sobrevivir a la navegación (RF-P6).

- **`src/layout/modulos.ts` es la fuente única de los destinos.** De ahí salen los ítems de la barra y el texto del placeholder, que se busca por `ruta`. Agregar un módulo es agregar una fila; no hay una segunda lista que sincronizar.
- **Desde la etapa 0 los cuatro módulos fueron rutas reales con un placeholder**, no ítems deshabilitados: es lo que permitió probar que el `try_files … /index.html` de `nginx.conf` devuelve el HTML al entrar directo a `/notas` desde el celular. Cada etapa reemplazó un `element` en `App.tsx`, y con la de tareas se fue el último: `EnConstruccion.tsx` ya no existe. El campo `etapa` de `modulos.ts` quedó como documentación, sin consumidor.
- La navegación es **barra inferior en celular y rail lateral en `md:`**. Abajo y no arriba porque P4 pide toda acción frecuente en ≤ 2 taps y ahí llega el pulgar. La barra lleva `pb-[env(safe-area-inset-bottom)]` — sin eso el indicador del iPhone le queda encima.
- **El logout vive en `src/layout/Salir.tsx`**, en el encabezado en celular y al pie del rail en desktop. Ya no está suelto en la home. **`IrAAjustes.tsx` lo acompaña** desde la etapa 5, en esos mismos dos lugares.
- El 404 es del cliente: nginx nunca devuelve uno propio, porque el fallback de SPA manda cualquier ruta al `index.html`.

Los módulos se distinguen **por ícono, no por color** (`sistema-de-diseno.md` §4): ningún ítem de la barra lleva color propio, solo activo (`primary`) o inactivo (`muted-foreground`).

## Componentes

`shadcn/ui` se copia al repo a mano. **El CLI no se usa:** su `init` obliga a elegir un preset y todos traen tema propio y Geist como webfont, que el sistema de diseño prohíbe y que además reescribiría `index.css`. Copiar los tres archivos que hacen falta (`components.json`, `src/lib/utils.ts`, el componente) es exactamente lo que el CLI hace.

`src/components/ui/button.tsx` tiene **dos tamaños y los dos miden 44px de alto**: no hay variante chica, porque el mínimo de área táctil aplica a todo lo que se toca. Las variantes se agregan cuando aparece la pantalla que las pide: `destructive` entró con el borrado de notas, y `secondary` y `link` siguen sin usarse.

`src/components/ui/input.tsx` es el único lugar donde se define cómo se ve un campo: `text-base` (nunca `text-sm`), 44px de alto, borde `input` y el anillo de foco. El borde de error sale de `aria-invalid`, así que el formulario pone el atributo y no una clase. `textarea.tsx` es el mismo campo con alto mínimo en vez de fijo y sin tirador de resize: en `md:` el editor de notas y su preview van lado a lado y tienen que medir igual.

## Alias `@/`

Apunta a `src/` y está definido en **dos lugares que hay que mantener sincronizados**: `vite.config.ts` (para el bundler) y `tsconfig.app.json` (para el typecheck). TypeScript 7 eliminó `baseUrl`, así que los `paths` se resuelven relativos al tsconfig.

## Estado

**TanStack Query es el único estado global** (el `QueryClientProvider` está en `src/main.tsx`). Para datos del servidor no se usa Redux, Zustand, Jotai ni Context: la cache de Query ya cubre el 95% del estado de esta app.

La única excepción es el **pomodoro** (RF-P6), que tiene Context propio. Ver la sección siguiente.

## Pomodoro (`src/pomodoro/`)

Módulo exclusivamente de cliente: no toca la API ni la base (alcance §5.4). `pomodoro.ts` es dominio puro —tipos, esquemas Zod y el reducer—, y no importa React, no lee `localStorage` y **no llama a `Date.now()`**: el instante entra como dato en la acción. Todo lo que tiene efectos está afuera (`almacenamiento.ts`, `aviso.ts`, `Proveedor.tsx`).

Cinco cosas que no son obvias y que se rompen si se tocan de memoria:

- **Mientras corre, el reloj guarda el instante en que termina la fase (`finEn`), no los milisegundos que faltan.** El intervalo de 250 ms solo redibuja; no cuenta. Es lo que hace que un refresh, un tab congelado en segundo plano o una pantalla apagada no atrasen el timer, y es también lo que hace que RF-P6 sea casi gratis: al volver, el tiempo restante se recalcula contra el reloj del sistema. Un `setInterval` que reste un segundo por tick se atrasa siempre.
- **La acción `avanzar` lleva el `finEn` que la disparó y el reducer descarta la que no coincide.** Sin eso, el efecto de fin de fase corriendo dos veces —justo lo que hace StrictMode al montar— saltearía una fase.
- **La sesión termina en el último foco, sin descanso final.** Por eso `repeticiones` se lee como "cuántos focos". Un descanso que no lleva a otro foco no es un descanso, es el final.
- **Guardar la configuración vuelve la sesión al primer foco**, y se avisa en la pantalla. Dejar una fase de 25 minutos corriendo contra una configuración que ahora dice 15 es un estado que no se puede mostrar sin mentir.
- **El aviso sonoro (RF-P5) se sintetiza con la Web Audio API**, sin archivo de audio. `prepararAviso()` se llama desde el click de "Iniciar" y no al terminar el ciclo: los navegadores solo dejan crear o reanudar un `AudioContext` dentro de un gesto del usuario. La consecuencia es que después de un refresh, el aviso no suena hasta que se vuelva a tocar un botón.

`<ProveedorPomodoro>` se monta en `App.tsx` **por encima de `<Routes>`**, no en la pantalla: el timer tiene que seguir corriendo al navegar a otro módulo y la home va a mostrar su estado (RF-H3, etapa 5). Como `children` viene de afuera y no cambia de referencia, el latido redibuja solo a quien consume el contexto, no al árbol de rutas entero.

## Notas (`src/notas/`)

`notas.ts` es dominio puro —los esquemas Zod copiados de `api/README.md`, los límites y las funciones de formato—; `consultas.ts` tiene todo lo que habla con la API; el resto son vistas. Las pantallas viven en `src/paginas/`, como el resto.

**Leer y editar son dos pantallas, no una.** Tocar una nota en el listado la abre para leerla (`/notas/:id`, `Nota.tsx`); editarla es el lápiz de la tarjeta, que va derecho al editor (`/notas/:id/editar` y `/notas/nueva`, `EditarNota.tsx`). Abrir directo en el editor deja sin forma de simplemente leer una nota, que es lo que uno hace la mayor parte de las veces, y **el atajo está en el listado justamente para no tener que entrar a la nota para editarla**. Por eso la pantalla de lectura no tiene botón de editar: sería el camino largo al mismo lado.

Eso obliga a que la tarjeta tenga dos destinos, y **un `<a>` no puede contener a otro**: el link grande no envuelve el contenido, lo cubre con un `::after` sobre el `<li>` en `relative`, y el lápiz va por encima con `z-10`. Sacarle el `z-10` al lápiz lo deja debajo del `::after` y sus clicks abren la lectura.

El reparto entre las dos pantallas es que **cada una tenga un solo trabajo**: archivar y borrar viven en la de lectura —son acciones sobre la nota, no sobre el texto— y el editor solo escribe. En la de lectura los tags son links al listado filtrado: es el camino corto de una nota a las otras que hablan de lo mismo.

Lo que no es obvio y se rompe si se toca de memoria:

- **No hay botón de guardar.** El autoguardado sale a los 1000 ms de la última tecla, y `EditarNota.tsx` mantiene tres piezas de estado para que eso no pierda nada: `guardado` (lo último que la API confirmó, contra lo que se compara para saber si hay cambios), `id` (la nota que se está editando) y `cargado` (qué nota tiene cargada la pantalla). Si el guardado falla, `guardado` **no** se mueve: lo que está en pantalla sigue contando como sin guardar y el próximo tecleo lo reintenta solo.
- **`id` y `cargado` son refs y no estado, y las dos hacen falta.** Una nota nueva se crea recién en el primer guardado y después se hace `navigate(replace)`: entre el `POST` y el cambio de URL, `id` es lo que evita que la tecla siguiente cree una segunda nota, y `cargado` lo que evita que la respuesta pise lo que se siguió escribiendo. Entrar a `/notas/nueva` y salir sin escribir no deja nada.
- **Los debounces dependen de referencias estables.** El efecto del autoguardado usa `crear.mutate` / `guardar.mutate` —que TanStack Query memoiza— y no los objetos que los contienen, que cambian en cada render; el `Buscador` guarda su callback en un ref por lo mismo. Con el objeto en las dependencias, cada render cancela el temporizador y lo reinicia, y **no se guarda ni se busca nunca**.
- **Los filtros del listado viven en la URL** (`?q=&tag=&archivadas=`), no en un `useState`: es lo que hace que el botón atrás del celular deshaga una búsqueda en vez de salir del módulo.
- **Los tags no esperan al debounce**: son una acción explícita y guardan al toque.
- El color de un tag **nunca se elige**: sale de `colorPorNombre()`, el mismo hash que corre el backend, así que el chip ya se ve del color definitivo antes de guardarse. El chip es un punto de color más el nombre en `foreground` — el color de etiqueta no pinta texto.
- **Las sugerencias de `CampoTags` son una lista propia y no un `<datalist>`.** El desplegable nativo lo dibuja el navegador con su propio tema —fondo negro, tipografía ajena, sin los puntos de color— y no hay CSS que lo alcance. La lista propia cuesta el teclado y el foco: elegir una opción va en **`onMouseDown` y no en `onClick`**, porque el `blur` del input llega antes que el click y cerraría la lista antes de que se elija nada. Lo mismo vale para el botón de la flecha.
- **Borrar confirma en el lugar**, con estado local, y no en un modal: un diálogo traería `@radix-ui/react-dialog` y una pregunta de dos opciones no pasa las cuatro preguntas de `stack.md` §7.
- El preview de Markdown se estila con la clase `.markdown` de `index.css` y no con utilidades, porque el HTML lo genera `react-markdown` y no hay dónde colgarle clases. **No se instaló `@tailwindcss/typography`**: son treinta líneas de CSS propio y el plugin además trae su propia paleta de grises.
- El `end` de los `NavLink` de `Navegacion.tsx` es `end={ruta === '/'}` y no `end` a secas: solo la home lo necesita, y con `end` en todos el ítem "Notas" quedaría apagado en `/notas/7`.

## Finanzas (`src/finanzas/`)

Mismo reparto que notas: `finanzas.ts` es dominio puro —los esquemas Zod copiados de `api/README.md`, los límites y `signoDe`—, `consultas.ts` habla con la API, el resto son vistas y las pantallas viven en `src/paginas/`. `dinero.ts` es **copia a mano de `api/src/finanzas/dinero.ts`**: el original vive allá porque allá hay tests.

**`/finanzas` es la carga rápida, no un menú.** Es lo que se hace veinte veces por semana y la barra inferior ya lo deja a un tap; un tablero intermedio le costaría un tap a la acción más frecuente, para siempre. El resto del módulo —movimientos, resumen, ajustes— cuelga de ahí y se banca estar a dos.

Lo que no es obvio y se rompe si se toca de memoria:

- **En la carga rápida, el tap sobre la categoría es el submit.** Monto, tap, listo: los dos taps que pide P4. Lo que reemplaza a la confirmación previa es el "Deshacer" que aparece después, que borra el movimiento recién creado — el error se paga solo cuando ocurre, no en cada carga, y encima no hace falta un Toast, que este proyecto no tiene.
- **La grilla de la carga rápida son las ocho categorías más usadas, y la novena celda es "Otra"** (`OtraCategoria.tsx`): despliega en el lugar la lista completa —egresos primero— y el mismo campo busca y crea. Buscar y crear no se separan en dos controles porque son la misma intención escrita igual, y decidir antes de escribir si la categoría ya existe es justo lo que uno no recuerda. **`puedeCargar()` se pregunta antes de crear**: con el monto vacío, la categoría no tiene que llegar a existir, o queda basura para borrar en ajustes.
- **`category.name` no es único en la base** (a diferencia de `tag.name`): el duplicado lo evita el front comparando normalizado —sin acentos y en minúsculas— o no lo evita nadie.
- **El monto va en un `<input inputMode="decimal">`, nunca `type="number"`**: su teclado móvil es inconsistente, acepta exponentes, y `valueAsNumber` devuelve el `float` que RNF-D1 prohíbe. El texto se convierte con `aCentavos`, que es aritmética entera, y `textoDeMonto` es la vuelta para editar.
- **La fecha es un `<input type="date">` nativo.** Su valor es literalmente `YYYY-MM-DD`, que es lo que guarda la base: entre el campo y la API no hay ninguna conversión ni zona horaria. Y en el celular abre el calendario del sistema.
- **Las fechas salen de `src/dominio/fechas.ts`** (ver más abajo), que es compartido con tareas desde la etapa 4.
- **El monto del listado va en `foreground`, con su signo, y no de rojo.** En un mes casi todo es egreso: pintar la columna entera lo vuelve ruido. `text-ingreso` y `text-egreso` se gastan en `TotalesDelMes` y en un balance negativo, que es donde el color distingue algo.
- **Un reintegro va en la categoría de egreso que devuelve, con `reintegro: true`, y suma.** No es una categoría de ingreso: así el karting que adelanté y me devolvieron cuesta lo que puse, y no infla ingresos y egresos a la vez. El signo sale de `signoDe(tipo, reintegro)`, nunca del tipo solo. En la carga rápida es un botón que se prende (`MarcaReintegro`) y **se apaga solo después de guardar**; en el formulario son dos opciones y solo aparecen con una categoría de egreso. Una categoría puede cerrar el mes negativa: el desglose la muestra "a favor", sin porcentaje.
- **La diferencia de la comparativa (RF-F7) no lleva color, lleva flecha.** En una comparativa de egresos "gasté más" es malo, que es al revés de lo que dicen los tokens —verde es ingreso, no "bien"—. Antes que un noveno color con dos significados, un ícono, que además cumple D2 gratis.
- **`useInvalidarFinanzas` invalida `['finanzas']` entera y no por partes.** Cargar un movimiento cambia el listado, el resumen, la comparativa **y** `/rapido`, porque la cuenta por defecto y el orden de las categorías se derivan de los movimientos.
- **La cuenta elegida es un valor derivado, no un `useEffect`:** `elegida ?? rapido.cuentaPorDefecto`. Sincronizar el estado con la respuesta en un efecto pisaría la elección del usuario en cada refetch.
- **El ancho de la barra de `Barra.tsx` es el único `style` inline del módulo.** Una clase de Tailwind no puede existir antes que el dato; es un porcentaje y no un color, así que no rompe la regla de que todo color sale de un token.
- **`components/ui/select.tsx` es el `<select>` del navegador con las clases del `Input`**, no un componente de shadcn. No aplica el precedente de `CampoTags` —que descartó `<datalist>`— porque acá la lista es cerrada y el punto de color va al lado del campo, no adentro de un `<option>`.
- **No hay pantalla de lectura de un movimiento.** Son cinco campos: tocar una fila del listado va derecho a editar. Es la decisión inversa a la de notas y por el motivo opuesto, y el formulario **sí tiene botón de guardar**: un movimiento a medio cargar no es un borrador útil.
- El estado vacío de `/finanzas` dispara `POST /finanzas/semilla`. Crear diez categorías a mano antes de poder anotar el primer gasto sería el peor primer minuto posible.

## Tareas (`src/tareas/`)

Mismo reparto que notas y finanzas: `tareas.ts` es dominio puro —los esquemas Zod copiados de `api/README.md`, los límites y la lista `GRUPOS`—, `consultas.ts` habla con la API, `calendario.ts` es la aritmética de la grilla, el resto son vistas y las pantallas viven en `src/paginas/`.

**`/tareas` es la agenda, no un menú.** Es la misma decisión que hizo de `/finanzas` la carga rápida: lo que uno viene a hacer es ver qué falta y anotar algo. El calendario se mira una vez por semana y se banca estar a un tap.

Lo que no es obvio y se rompe si se toca de memoria:

- **El alta rápida vacía el campo al mandar, no al confirmar.** Anotar tres pendientes seguidos no puede depender de que la Pi conteste entre uno y otro. Es el equivalente del "Deshacer" de la carga rápida de finanzas: el error se paga cuando ocurre y no en cada alta.
- **La `Casilla` trae su propia mutación.** Aparece en la agenda, en el calendario y en el formulario, y en las tres hace lo mismo; `useGuardarTarea` invalida `['tareas']` entera y la tarea salta sola al montón que le toca. Es un `<button role="checkbox">` y no un `<input type="checkbox">`: el nativo no se puede dibujar de 44px sin escalarlo.
- **El orden de los montones sale de `GRUPOS` y no de cinco bloques escritos a mano.** El vacío no se dibuja: un encabezado "Vencidas" sobre nada hace buscar.
- **La celda del calendario muestra puntos en el celular y títulos en `md:`.** Siete columnas en 360px dan unos 50px por día y un título recortado ahí no se lee. El detalle se lee en el panel del día, que es también de donde se crea una tarea ya fechada.
- **El arrastre del calendario (RF-T5) es solo de mouse**, por `disabled: !punteroFino` en cada `useDraggable` — en táctil el gesto de arrastrar es el de scrollear. Y llegó después de que los atajos de fecha del formulario ("Hoy", "Mañana", "En una semana", "Sin fecha") ya cumplieran la HU en mobile, que es el orden que pide `plan-de-implementacion.md` §5.
- **El `PointerSensor` va con `activationConstraint: { distance: 8 }`.** Sin eso, cualquier click sobre una tarea empieza un arrastre y el `onClick` que la abre no se dispara nunca. Y las tareas de la celda son `<button>` y no `<a>`: el navegador arrastra los links con su propio DnD nativo y pelea con el de dnd-kit.
- **La celda tiene un `<button>` de fondo hermano del contenido, no padre.** Un `<button>` no puede contener a otro, y las tareas de `md:` son botones. El contenido va con `pointer-events-none` y las tareas lo recuperan con `pointer-events-auto`.
- **El día elegido del calendario es un valor derivado, no un estado.** Si el `?dia=` de la URL no cae en el mes que se está mirando, vale el default de ese mes. Sincronizarlos con un efecto dejaría un render con el día del mes anterior seleccionado.
- **El mes y el día viven en la URL**, como los filtros del listado de notas: el botón atrás del celular deshace un cambio de mes en vez de salir del módulo.
- **No hay pantalla de lectura de una tarea.** Son tres campos: tocarla va derecho a editarla, como con un movimiento y al revés que con una nota. El `?desde=calendario` es lo que evita que volver de una tarea haga perder el mes que se estaba mirando.
- **El borrado es físico y el completar es lo reversible.** Lo que se archiva son las notas; una tarea borrada es una que no había que hacer.
- **`useBorrarTarea` saca la tarea de la cache antes de invalidar.** Se borra desde la pantalla de la propia tarea, con su `useTarea` todavía montado: invalidar `['tareas']` entera la marca vieja y la vuelve a pedir, y ese `GET` solo puede terminar en 404. Notas y finanzas todavía tienen el patrón viejo.

## Home (`src/paginas/Inicio.tsx`)

La pantalla que cierra el proyecto (HU-H1 a H5): si para empezar el día hay que entrar a otro lado, la etapa 5 no sirvió.

- **No tiene módulo propio ni endpoint propio.** Se arma con `useAgenda`, `useResumen` y `useNotas`, que ya existían, y con el contexto del pomodoro. Como las claves son las mismas de cada módulo, abrir la home deja el módulo cargado y viceversa; un `/api/home` habría sido una cuarta consulta con la misma información y una invalidación más de la que acordarse.
- **El orden es el de la mañana, no el de los módulos**: primero lo que hay que hacer hoy, después lo que se anota al pasar (gasto y pomodoro), y al final lo que se mira de vez en cuando.
- **Muestra lo vencido y lo de hoy, nada más.** Reusa `Grupo` e `ItemTarea`, así que se completa desde ahí y la tarea desaparece sola al invalidarse `['tareas']`.
- **El gasto del mes va en `foreground`, sin color y sin signo**: `egreso` está reservado para los totales del resumen y para un balance negativo (sistema-de-diseno.md §4).
- **El widget flotante del pomodoro se esconde en la home**, como en `/pomodoro`: la pantalla ya muestra la fase y el tiempo (RF-H3), y taparla con un widget que dice lo mismo es ruido.

## Vínculos (`src/vinculos/`)

RF-N7, RF-T6 y RF-X2. Mismo reparto que el resto: `vinculos.ts` es dominio puro —los esquemas copiados de `api/README.md`, el ícono y la ruta de cada tipo—, `consultas.ts` habla con la API y el resto son vistas. **No tiene pantalla**: `<Vinculos de={...} />` se monta al pie del detalle de una nota, una tarea y un movimiento, que son las tres entidades vinculables.

- **Un vínculo no tiene dirección** y por eso el bloque es el mismo en las tres pantallas: lo que se muestra es siempre el otro extremo.
- **El tipo se distingue por ícono, no por color** (sistema-de-diseno.md §4): son los mismos íconos de la barra de navegación. Un color por módulo competiría con lo semántico.
- **La clave de cache es `['vinculos']` entera.** Crear un vínculo desde una nota deja vieja la lista de la tarea del otro lado; invalidar por extremo obligaría a saber cuál es el otro en cada mutación.
- **El selector se abre con resultados**: sin escribir nada trae lo último de cada módulo, que es lo que uno quiere vincular casi siempre — la tarea que acaba de anotar, el gasto que acaba de cargar. Y **queda abierto después de vincular**, porque vincular dos cosas seguidas es un gesto solo.
- **Desvincular no confirma.** No se pierde nada: las dos entidades siguen ahí y volver a vincularlas son dos taps. Es lo contrario del borrado de una nota.
- La fila tiene dos destinos —el vínculo abre la entidad, la cruz lo borra—, así que se repite la solución de la tarjeta de una nota: el link cubre la fila con un `::after` y la cruz va encima con `z-10`.

## Búsqueda global (`src/busqueda/`)

RF-X1: notas y tareas, no movimientos (alcance §5.6). Se entra desde la lupa de la home; en la barra de navegación no cabe un sexto ítem y buscar no es un módulo.

- **El texto vive en la URL** (`?q=`), como los filtros del listado de notas: el botón atrás deshace la búsqueda en vez de salir de la pantalla.
- **Los resultados se dibujan con los componentes de cada módulo** —`ListaNotas` e `ItemTarea`—, así que desde los resultados se completa una tarea sin abrirla. Una lista propia habría dado dos formas distintas de mostrar lo mismo.
- El campo se autoenfoca: se entra a esa pantalla para escribir.

**`src/components/Buscador.tsx`** es el campo con debounce de 300 ms. Vivía en `notas/` y subió a `components/` en la etapa 5, cuando la búsqueda global y el selector de vínculos pidieron el mismo control — el mismo camino que hizo `SelectorMes`. El valor vive afuera (en la URL, o en un `useState` en el selector).

## Tema (`src/tema/`)

RF-X4. La clase `dark` en `<html>` es lo que cambia todos los tokens a la vez, y por eso ningún componente escribe una variante `dark:`.

- **Son tres opciones y el default es "Sistema"**, no un interruptor: es lo que hace que la app se ponga oscura de noche sin acordarse de tocar nada. La preferencia es de cada dispositivo (`localStorage`).
- **`index.html` repite la lógica en tres líneas, a propósito.** Es lo único duplicado del proyecto: sin ese script, la clase se pone recién cuando arrancó el bundle y cargar la app en oscuro muestra un fogonazo claro en cada carga.
- **Los dos `<meta name="theme-color">` se actualizan por JS.** Se distinguen por `prefers-color-scheme`, que es correcto hasta que existe un toggle: elegir "oscuro" con el sistema en claro dejaría la barra del navegador blanca. Se les escribe el mismo valor a los dos.
- El listener de `prefers-color-scheme` se instala una vez en `main.tsx` y no en un componente: con el tema en "sistema", el cambio tiene que aplicarse esté en la pantalla que esté.
- Los dos hex de `tema.ts` son la única excepción a "ningún color se escribe suelto": un `<meta>` no puede leer una variable de CSS.

## Ajustes (`src/paginas/Ajustes.tsx`)

El tema y el export, detrás del engranaje del encabezado (`layout/IrAAjustes.tsx`). No están en la barra de navegación: son dos cosas que se tocan una vez cada tanto y la barra es para los cinco destinos de todos los días.

**El export son dos `<a>` y no dos `fetch`** (RF-X3). El backend contesta con `Content-Disposition: attachment`, así que la descarga la maneja el navegador y la cookie la adjunta él; con `fetch` habría que armar un Blob y un `<a download>` sintético para terminar en el mismo lugar.

## Fechas y componentes compartidos

**`src/dominio/fechas.ts`** son las fechas civiles (`YYYY-MM-DD`) de `transaction.date` y `task.due_date`. Vive en `dominio/` —al lado de `colores.ts`— porque finanzas y tareas cortan por mes con las mismas funciones: entró con finanzas en la etapa 3 y subió ahí al llegar tareas, que si no tendría que importar del módulo de al lado.

**Nunca hace `new Date('2026-08-15')`** — eso es medianoche UTC y en Córdoba se formatea como el 14. Una fecha civil se parsea con `parse`, que la lee en local y no mueve nada; `TZDate` con la zona fija se reserva para lo que sí es un instante, que es "hoy".

**Y tampoco `Date.UTC` para después formatear.** Es la misma trampa del otro lado y es la que tenía `correrMes`: construir el 1 de septiembre en UTC y formatearlo en local devuelve agosto, así que el selector de mes no avanzaba y retrocedía de a dos. Si el resultado se va a leer con `format`, la fecha se construye en local (`new Date(anio, mes, dia)`); si se va a leer con `toISOString`, en UTC (`sumarDias`). Los dos extremos en el mismo marco, siempre.

**`src/components/SelectorMes.tsx`** es el mismo control en el listado de movimientos, el resumen y el calendario, y **`src/components/Buscador.tsx`** es el campo de búsqueda del listado de notas, de la búsqueda global y del selector de vínculos. Están en `components/` y no en `components/ui/`: eso último es shadcn copiado, esto es del proyecto.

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
- **Dark mode** por clase `dark` en `<html>` (RF-X4), con el toggle de la etapa 5 en `/ajustes`. Ver la sección de tema.
- **Markdown:** `react-markdown` + `remark-gfm`. RF-N2 pide editor de **texto plano con preview**: nada de TipTap ni WYSIWYG.
- **Drag & drop** (`@dnd-kit/core`) es solo desktop y entró *después* de que la edición de fecha por formulario ya cumpliera la HU (RF-T5). Ver la sección de tareas.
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

`vite-plugin-pwa` en `vite.config.ts`, con manifest, íconos y un **service worker pass-through que no cachea nada** (`src/sw.ts`):

```js
self.addEventListener('fetch', () => {})
```

Existe solo porque Chrome en Android exige un SW con handler de `fetch` para ofrecer la instalación. **El funcionamiento offline está fuera de alcance** (alcance §6): no hay estrategia de cache ni nada que invalidar en cada deploy.

Tres cosas que se rompen si se tocan sin saber:

- **`injectManifest: { injectionPoint: undefined }`.** Es lo que hace que workbox no exija que el SW referencie `self.__WB_MANIFEST`. Sacarlo mete un precache que nadie quiere. Con esto, el `dist/sw.js` son 38 bytes y no tiene una línea de workbox.
- **`src/sw.ts` se compila con `tsconfig.worker.json`, no con el de la app**, y está en el `exclude` de `tsconfig.app.json`: las libs `webworker` y `dom` declaran dos `self` incompatibles. Ese tsconfig **también tiene que estar en el `COPY` del `Dockerfile`** o el build rompe adentro de la imagen y no en local.
- **Los íconos son PNG commiteados**, generados una sola vez con `rsvg-convert` (los comandos están en `iconos/pwa-maskable.svg`). El maskable tiene fuente propia y no es un resize del favicon: el sistema lo recorta con su forma, así que va a sangre y sin esquinas redondeadas. `iconos/` está fuera de `public/` porque es fuente de build y no algo que se sirva.

**No se instala en Android sobre HTTP plano**, y no es un bug: un service worker solo se registra en contexto seguro, y la IP de LAN o de la tailnet (RNF-S4) no lo es. En iOS sí instala, porque "Agregar a inicio" no exige SW. Ver `stack.md` §3.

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
