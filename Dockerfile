# El bundle se construye acá y la imagen final es nginx con el dist/ adentro:
# sin Node en producción.

# $BUILDPLATFORM: esta etapa corre en la arquitectura de quien construye, no en
# la de destino. La Pi es arm64 y se construye desde x86, así que sin esto el
# `pnpm build` entero correría emulado bajo QEMU. Es seguro porque lo que sale
# de vite es JS y CSS, que no dependen de la arquitectura; lo único arm64 es la
# imagen final de nginx, que recibe el `dist/` ya hecho.
FROM --platform=$BUILDPLATFORM node:24-slim AS build

RUN npm install -g pnpm@11

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

# Sin --prod: vite, tailwind y typescript son devDependencies.
RUN pnpm install --frozen-lockfile

# Los cuatro tsconfig: `pnpm build` corre `tsc -b`, que sigue las referencias.
# Si falta uno acá, el build rompe adentro de la imagen y no en local.
COPY tsconfig.json tsconfig.app.json tsconfig.node.json tsconfig.worker.json ./
COPY vite.config.ts index.html ./
COPY public ./public
COPY src ./src

RUN pnpm build


FROM nginx:1.29-alpine AS runtime

RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/personal.conf

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80 443
