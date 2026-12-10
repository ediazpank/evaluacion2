# El Faro Digital · Evaluación 2 (Grupo 10)

[![CI](https://github.com/ediazpank/evaluacion2/actions/workflows/ci.yml/badge.svg)](https://github.com/ediazpank/evaluacion2/actions/workflows/ci.yml)
[![Deploy](https://github.com/ediazpank/evaluacion2/actions/workflows/deploy.yml/badge.svg)](https://github.com/ediazpank/evaluacion2/actions/workflows/deploy.yml)

Landing del diario en línea **El Faro Digital**, publicada en producción con un contenedor Docker y un pipeline de CI/CD en GitHub Actions. Ningún cambio llega a producción sin pasar por un pull request, cuatro revisiones automáticas en verde y la aprobación de otro integrante.

- **Asignatura:** INFO8002 · Computación en la Nube · UTEM · Prof. Héctor Cifuentes M.
- **Integrantes:** Natalia Torres · Diego Muñoz · Esteban Díaz · Benjamín Lara
- **URL de producción:** https://el-faro-digital.vercel.app
- **Versión desplegada:** en el pie de página y en https://el-faro-digital.vercel.app/version.json (versión de `package.json` + commit corto, por ejemplo `v1.0.0 · f101881`)
- **Imagen Docker publicada:** `ghcr.io/ediazpank/evaluacion2:latest`

---

## Cómo ejecutar el proyecto

### Con Docker (un solo comando)

```bash
docker compose up --build
```

Abrir http://localhost:8080 (chequeo de salud en http://localhost:8080/healthz).

Alternativa sin Compose:

```bash
docker build -t el-faro-digital . && docker run --rm -p 8080:8080 el-faro-digital
```

### Sin Docker (desarrollo)

Requiere Node.js 20 o superior.

```bash
npm ci            # instala las dependencias exactas del package-lock
npm run lint      # ESLint
npm test          # 10 pruebas con Vitest
npm run audit     # npm audit --audit-level=high
npm run build     # genera dist/ con la versión inyectada
```

## Estructura

```
├── src/                    # Landing (HTML, CSS y JS sin framework)
│   ├── index.html          # El pie tiene __APP_VERSION__, que el build reemplaza
│   ├── styles.css
│   └── js/ (main.js, content.js, utils.js)
├── tests/                  # 10 pruebas automatizadas (Vitest + jsdom)
├── scripts/build.mjs       # Build: copia src/ a dist/, inyecta la versión y crea version.json
├── Dockerfile              # Multi-stage: Node (build) → Nginx sin root (runtime)
├── nginx.conf              # Puerto 8080, /healthz y cabeceras de seguridad
├── .dockerignore
├── docker-compose.yml
├── eslint.config.js
├── docs/                   # Guía paso a paso del grupo
└── .github/workflows/
    ├── ci.yml              # CI en cada pull request hacia main
    └── deploy.yml          # CD al hacer merge en main
```

`node_modules/`, `dist/`, `.vercel/` y `.env*` no se suben: están en `.gitignore` porque se regeneran o contienen credenciales.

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
    CI -->|alguno en rojo| A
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
| Pull request | `docker-build` | Construye la imagen, la levanta, prueba `/healthz`, revisa que la portada diga "El Faro Digital" y que no corra como root | `docker build`, `curl` |
| Merge en main | `deploy` | Build con el commit del merge y publicación en producción | Vercel CLI |
| Merge en main | `verify` | Consulta `/version.json` hasta 12 veces (cada 5 s) y falla si no aparece el commit nuevo | `curl -f` |
| Merge en main | `publish-image` | Publica la imagen con las etiquetas `<commit>` y `latest` | `docker push` a ghcr.io |

Cada check del CI tarda menos de 30 segundos y el deploy completo cerca de 1 a 2 minutos, así que el pipeline entero queda bajo los 5 minutos.

**Un solo camino a producción:** el proyecto de Vercel no está conectado al repositorio, así que Vercel no despliega por su cuenta. Solo publica el workflow `deploy.yml` después de un merge en `main`.

## Flujo de ramas

- `main` está **protegida**: no se permite push directo; el merge exige pull request, **1 aprobación** de otro integrante y los checks `lint`, `test`, `audit` y `docker-build` en verde. La regla no se puede saltar, ni siquiera el administrador.
- El trabajo se hace en ramas `feature/*` o `docs/*` (al inicio también `develop`) y entra a `main` solo por pull request.

## Secretos

Las credenciales viven solo en **GitHub → Settings → Secrets and variables → Actions**:

| Nombre | Tipo | Uso |
|---|---|---|
| `VERCEL_TOKEN` | Secret | Token de la cuenta de Vercel |
| `VERCEL_ORG_ID` | Secret | ID del equipo/cuenta en Vercel |
| `VERCEL_PROJECT_ID` | Secret | ID del proyecto en Vercel |
| `PROD_URL` | Variable | URL pública que revisa el job `verify` |

Los workflows los leen como `${{ secrets.NOMBRE }}` y GitHub los oculta con `***` en los registros. `GITHUB_TOKEN` lo entrega GitHub automáticamente en cada ejecución para publicar la imagen en ghcr.io. Ningún token está en el repositorio.

## Contenedor Docker

- **Multi-stage:** la etapa `build` usa `node:22-alpine` para instalar dependencias (`npm ci --ignore-scripts`) y generar `dist/`; la etapa final solo copia `dist/` sobre Nginx. Node, `node_modules` y el código fuente no llegan a la imagen final.
- **Usuario no root:** la imagen base `nginxinc/nginx-unprivileged` corre como el usuario `nginx` (UID 101) en el puerto 8080, porque los puertos bajo 1024 requieren root. El CI verifica que `id -u` no sea 0.
- **`.dockerignore`:** excluye `node_modules`, `.git`, `dist`, `.env`, `.vercel`, etc. El build es más rápido y no se cuelan credenciales a la imagen.
- **Imagen liviana:** solo Nginx sobre Alpine más los archivos estáticos.
- **Caché de capas:** `package.json` y `package-lock.json` se copian antes que el resto, así `npm ci` se reutiliza si las dependencias no cambian.
- **Healthcheck** en `/healthz`, usado por Docker y por la prueba de humo del CI.

## Relación con la evaluación 1

En la evaluación 1 propusimos para El Faro Digital una arquitectura en AWS (us-east-1, 2 zonas), pensada para 1 millón de visitas al mes: **Route 53 → CloudFront + WAF → ALB → ECS Fargate → RDS MySQL Multi-AZ**, con S3 + Lambda para imágenes, por USD 559,71 al mes.

| Evaluación 1 (AWS) | Evaluación 2 (esta entrega) | Por qué |
|---|---|---|
| CloudFront (CDN con caché en el borde) | CDN global de Vercel con HTTPS | Misma función: servir desde el punto más cercano al lector. Capa gratuita y certificado automático |
| Contenedor en ECS Fargate | El mismo contenedor Docker se construye y prueba en el CI y se publica en ghcr.io; producción sirve los estáticos desde Vercel | La landing es estática: no necesita un contenedor encendido 24/7. Solo Fargate y el ALB costarían unos USD 56 al mes (36,04 + 20,05 de nuestra estimación) |
| ALB | No aplica | Sin tareas de Fargate no hay nada que balancear |
| RDS MySQL Multi-AZ | No aplica | La landing no guarda datos (el CMS completo queda fuera del alcance) |
| Route 53 + ACM | Dominio `*.vercel.app` con certificado automático | Costo cero y sin configurar DNS |

| USD 559,71/mes (el diario completo) | **USD 0/mes** (solo esta landing: Vercel Hobby, GitHub Actions y ghcr.io gratis en repos públicos) | No son costos comparables: la evaluación 1 dimensiona el diario real; esta entrega es solo la landing y usa capas gratuitas, como pide la pauta |

Las diferencias se justifican por **costo** (sin cuenta de AWS ni riesgo de cobro), **tiempo** (deploy en menos de 2 minutos, cabe en la demo) y **alcance** (solo la landing). Lo que se mantiene es lo portable: en la evaluación 1 elegimos Docker justamente por portabilidad, y el Dockerfile de este repositorio es la misma imagen que correría en ECS Fargate si el diario creciera.

### Qué mejoraríamos

- Desplegar el contenedor en AWS (App Runner o ECS Fargate detrás de CloudFront) para calzar 1:1 con la evaluación 1, usando OIDC en vez de tokens guardados.
- Agregar escaneo de la imagen (Trivy o Docker Scout) que bloquee el merge ante vulnerabilidades críticas.
- Ambientes de preview por pull request y pruebas end-to-end con Playwright.

## Aporte de cada integrante

| Integrante | Aporte |
|---|---|
| Esteban Díaz | Landing (`src/`), script de build, `package.json`; dueño del repositorio: protección de `main`, Secrets y variable `PROD_URL` |
| Diego Muñoz | Dockerfile, `nginx.conf`, `.dockerignore`, `docker-compose.yml`, linter, pruebas y workflows de CI y CD; proyecto en Vercel |
| Natalia Torres | README: instrucciones de ejecución, diagrama del pipeline y relación con la evaluación 1 |
| Benjamín Lara | Carpeta `docs/` con la guía paso a paso del grupo; primera versión de los archivos de Docker |

## Uso de IA

Usamos **Claude (Anthropic)** como apoyo para generar la estructura inicial del proyecto, el Dockerfile, los workflows y la guía de estudio. Todo el grupo revisó el código, y cada integrante puede explicar el pipeline y el Dockerfile.
