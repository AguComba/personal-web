# El bundle se construye acá y la imagen final es nginx con el dist/ adentro:
# sin Node en producción.

FROM node:24-slim AS build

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

EXPOSE 80
