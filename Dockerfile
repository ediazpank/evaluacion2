# ---------- Etapa 1: build (Node) ----------
FROM node:99-alpine AS build
WORKDIR /app
# Primero solo los manifiestos para aprovechar la caché de capas
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
# Commit que se muestra en el pie de página (lo pasa el pipeline)
ARG APP_COMMIT=""
ENV APP_COMMIT=${APP_COMMIT}
RUN npm run build

# ---------- Etapa 2: runtime (Nginx sin root) ----------
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
# La imagen ya corre como usuario no root "nginx" (UID 101) en el puerto 8080
COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=101:101 /app/dist /usr/share/nginx/html
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
