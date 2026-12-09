# El Faro Digital · Evaluación 2 (Grupo 10)

Landing del diario en línea **El Faro Digital**, publicada en producción con un contenedor Docker y un pipeline de CI/CD en GitHub Actions.

- **Asignatura:** INFO8002 · Computación en la Nube · UTEM · Prof. Héctor Cifuentes M.
- **Integrantes:** Natalia Torres · Diego Muñoz · Esteban Díaz · Benjamín Lara
- **URL de producción:** https://el-faro-digital.vercel.app  <!-- reemplazar si Vercel asigna otro nombre -->
- **Imagen Docker publicada:** `ghcr.io/ediazpank/evaluacion2:latest`

La versión desplegada (versión de `package.json` + commit corto) se ve en el pie de página y en `/version.json`.

---

## Cómo ejecutar el proyecto

### Con Docker (un solo comando)

```bash
docker compose up --build
# o bien
docker build -t el-faro-digital . && docker run --rm -p 8080:8080 el-faro-digital
```

Abrir http://localhost:8080 (chequeo de salud en http://localhost:8080/healthz).

### Sin Docker (desarrollo)

Requiere Node.js 20 o superior.

```bash
npm ci            # instala dependencias exactas del package-lock
npm run lint      # ESLint
npm test          # 10 pruebas con Vitest
npm run audit     # npm audit --audit-level=high
npm run build     # genera dist/ con la versión inyectada
```

## Estructura

```
├── src/                    # Landing (HTML, CSS y JS sin framework)
│   ├── index.html
│   ├── styles.css
│   └── js/ (main.js, content.js, utils.js)
├── tests/                  # Pruebas automatizadas (Vitest + jsdom)
├── scripts/build.mjs       # Build: copia src/ a dist/ e inyecta la versión
├── Dockerfile              # Multi-stage: Node (build) → Nginx sin root (runtime)
├── nginx.conf              # Servidor en el puerto 8080 + /healthz
├── .dockerignore
├── docker-compose.yml
└── .github/workflows/
    ├── ci.yml              # CI en cada pull request
    └── deploy.yml          # CD al hacer merge en main
```

## Pipeline de CI/CD

```mermaid
flowchart LR
    A[Commit en feature/*] --> B[Pull request hacia main]
    subgraph CI["CI · ci.yml (en cada PR)"]
        direction TB
        C1[lint<br/>ESLint]
        C2[test<br/>Vitest · 10 pruebas]
        C3[audit<br/>npm audit --audit-level=high]
        C4[docker-build<br/>docker build + prueba de humo]
    end
    B --> CI
    CI -->|todos en verde| D[Aprobación de otro integrante]
    D --> E[Merge en main]
    subgraph CD["CD · deploy.yml (push a main)"]
        direction TB
        F[deploy<br/>npm ci → build → vercel --prod]
        G[verify<br/>curl -f /version.json con el commit]
        H[publish-image<br/>push a ghcr.io]
        F --> G
    end
    E --> CD
    G --> P[(Producción HTTPS<br/>el-faro-digital.vercel.app)]
```

| Momento | Job | Qué hace | Herramienta |
|---|---|---|---|
| Pull request | (todos) | Instalación reproducible | `npm ci` |
| Pull request | `lint` | Revisa estilo y errores comunes; falla si hay errores | ESLint |
| Pull request | `test` | 10 pruebas automatizadas (funciones, build y contenido de la landing) | Vitest + jsdom |
| Pull request | `audit` | Falla si hay vulnerabilidades altas o críticas | `npm audit --audit-level=high` |
| Pull request | `docker-build` | Construye la imagen, la levanta, prueba `/healthz` y que no corra como root | `docker build`, `curl` |
| Merge en main | `deploy` | Build con el commit y publicación en producción | Vercel CLI |
| Merge en main | `verify` | Comprueba que la URL responde y muestra el nuevo commit | `curl -f` |
| Merge en main | `publish-image` | Publica la imagen en GitHub Container Registry | `docker push` |

## Flujo de ramas

- `main` está **protegida**: no se permite push directo; el merge exige pull request, **1 aprobación** de otro integrante y los checks `lint`, `test`, `audit` y `docker-build` en verde.
- El trabajo se hace en ramas `feature/*` (o `develop`) y entra a `main` solo por pull request.

## Secretos

Las credenciales viven solo en **GitHub → Settings → Secrets and variables → Actions**:

| Nombre | Tipo | Uso |
|---|---|---|
| `VERCEL_TOKEN` | Secret | Token de la cuenta de Vercel |
| `VERCEL_ORG_ID` | Secret | ID del equipo/cuenta en Vercel |
| `VERCEL_PROJECT_ID` | Secret | ID del proyecto en Vercel |
| `PROD_URL` | Variable | URL pública usada por el job `verify` |

`GITHUB_TOKEN` lo entrega GitHub automáticamente para publicar la imagen en ghcr.io. Ningún token está en el repositorio (`.env` y `.vercel/` están en `.gitignore`).

## Contenedor Docker

- **Multi-stage:** la etapa `build` usa `node:22-alpine` para instalar dependencias y generar `dist/`; la etapa final solo copia `dist/` sobre Nginx. Node, `node_modules` y el código fuente no llegan a la imagen final.
- **Usuario no root:** la imagen base `nginxinc/nginx-unprivileged` corre como el usuario `nginx` (UID 101) en el puerto 8080; el CI verifica que `id -u` no sea 0.
- **`.dockerignore`:** excluye `node_modules`, `.git`, `dist`, `.env`, etc.
- **Imagen liviana:** basada en Alpine, del orden de 20 MB a 30 MB.
- **Healthcheck** en `/healthz`.

## Relación con la evaluación 1

En la evaluación 1 propusimos para El Faro Digital una arquitectura en AWS (us-east-1, 2 zonas): **Route 53 → CloudFront + WAF → ALB → ECS Fargate → RDS MySQL Multi-AZ**, con S3 + Lambda para imágenes, por USD 559,71 al mes.

| Evaluación 1 (AWS) | Evaluación 2 (esta entrega) | Por qué |
|---|---|---|
| CloudFront (CDN con caché en el borde) | CDN global de Vercel con HTTPS | Misma idea: servir desde el borde más cercano al lector. Capa gratuita |
| Contenedor en ECS Fargate | El mismo contenedor Docker se construye y prueba en el CI y se publica en ghcr.io; producción sirve los estáticos desde Vercel | La landing es estática: no necesita un contenedor encendido 24/7. La imagen queda lista para correr en Fargate, App Runner o Cloud Run |
| RDS MySQL Multi-AZ | No aplica | La landing no tiene base de datos (el CMS completo queda fuera del alcance) |
| Route 53 + ACM | Dominio `*.vercel.app` con certificado automático | Costo cero y sin configurar DNS |
| USD ~560/mes | **USD 0/mes** (Hobby de Vercel, GitHub Actions y ghcr.io gratis en repos públicos) | La pauta pide usar capas gratuitas |

Diferencias justificadas por **costo** (sin cuenta de AWS ni riesgo de cobro), **tiempo** (deploy en menos de 1 minuto, cabe en la demo) y **alcance** (solo la landing).

### Qué mejoraríamos

- Desplegar el contenedor en AWS (App Runner o ECS Fargate detrás de CloudFront) para calzar 1:1 con la evaluación 1, usando OIDC en vez de llaves de acceso.
- Agregar escaneo de la imagen (Trivy o Docker Scout) que bloquee el merge ante vulnerabilidades críticas.
- Ambientes de preview por pull request y pruebas end-to-end con Playwright.

## Uso de IA

Usamos **Claude (Anthropic)** como apoyo para generar la estructura inicial del proyecto, el Dockerfile, los workflows y este README. Todo el grupo revisó el código, y cada integrante puede explicar el pipeline y el Dockerfile.

