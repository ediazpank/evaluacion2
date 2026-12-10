# Guía paso a paso · Evaluación 2 · Grupo 10 (El Faro Digital)

Guía interna del grupo: cómo se configuró el proyecto, cómo se trabaja con ramas y pull requests, y cómo se hace la demostración en vivo.

- **Repositorio:** https://github.com/ediazpank/evaluacion2 (dueño: Esteban)
- **Producción:** https://el-faro-digital.vercel.app
- **Versión desplegada:** pie de página y `/version.json`

---

## 1. Cómo trabajamos (flujo de ramas)

Nadie sube cambios directo a `main`. Cada cambio sigue este camino:

1. Crear una rama desde `main` actualizada.
2. Hacer el cambio, el commit y el push de la rama.
3. Abrir un pull request hacia `main`.
4. Esperar los 4 checks del CI en verde: `lint`, `test`, `audit` y `docker-build`.
5. Otro integrante revisa y aprueba (**Files changed → Review changes → Approve → Submit review**).
6. Merge. Al entrar a `main`, el workflow **Deploy** publica en producción y verifica la versión.

Con terminal (cmd o PowerShell):

```bash
git checkout main
git pull
git checkout -b feature/mi-cambio      # o docs/mi-cambio
# ... editar archivos ...
git add <archivos>
git commit -m "feat: descripción corta del cambio"
git push -u origin feature/mi-cambio
```

El push muestra un link `/pull/new/...` para abrir el pull request.

Nombres de rama que usamos: `feature/*` para cambios en la landing o el pipeline, `docs/*` para documentación. La rama `develop` se usó al principio (PR #1).

Antes del primer commit, cada integrante configura su nombre y el correo de su cuenta de GitHub, para que el commit aparezca a su nombre:

```bash
git config --global user.name "Nombre Apellido"
git config --global user.email "correo-de-github@ejemplo.com"
```

---

## 2. Configuración del repositorio (Esteban)

### 2.1 Colaboradores

**Settings → Collaborators → Add people**, rol **Write**, para Diego, Natalia y Benjamín. El repositorio es público, así que el profesor tiene acceso de lectura.

### 2.2 Proyecto en Vercel

- Cuenta gratuita (plan **Hobby**). El proyecto `el-faro-digital` se creó con la CLI (`npx vercel link`), **sin conectarlo al repositorio**: así Vercel no despliega por su cuenta y el único camino a producción es el workflow `deploy.yml`.
- `projectId` y `orgId` salen de `.vercel/project.json` (esa carpeta está en `.gitignore` y no se sube).
- El token se crea en https://vercel.com/account/tokens.

### 2.3 Secrets y variable

**Settings → Secrets and variables → Actions**

| Nombre | Pestaña | Valor |
|---|---|---|
| `VERCEL_TOKEN` | Secrets | Token de Vercel |
| `VERCEL_ORG_ID` | Secrets | `orgId` |
| `VERCEL_PROJECT_ID` | Secrets | `projectId` |
| `PROD_URL` | Variables | `https://el-faro-digital.vercel.app` (sin `/` al final) |

**Settings → Actions → General → Workflow permissions:** "Read and write permissions", para que el job `publish-image` pueda subir la imagen a ghcr.io.

### 2.4 Protección de `main`

**Settings → Branches → Add classic branch protection rule**, patrón `main`:

- ✅ Require a pull request before merging
  - ✅ Require approvals: **1**
- ✅ Require status checks to pass before merging: `lint`, `test`, `audit`, `docker-build`
- ✅ Do not allow bypassing the above settings

Prueba: `git push origin main` debe ser rechazado, y un PR sin aprobación muestra "Merging is blocked".

---

## 3. Comprobar que todo funciona

1. Un PR con los 4 checks en verde y "Review required" hasta que otro integrante aprueba.
2. Después del merge, en **Actions → Deploy** quedan en verde `deploy`, `verify` y `publish-image`.
3. El pie de https://el-faro-digital.vercel.app dice `Versión desplegada: v1.0.0 · <commit>`, con el commit del merge.

Para probar en local antes de subir algo:

```bash
npm ci && npm run lint && npm test && npm run audit
docker compose up --build     # http://localhost:8080
```

### Si algo falla

| Síntoma | Qué revisar |
|---|---|
| `deploy` falla con error de Vercel | Los 3 secrets bien escritos (sin espacios) y el token vigente |
| `verify` falla después de ~1 minuto | La variable `PROD_URL` existe y no termina en `/` |
| `publish-image` falla con "permission denied" | Workflow permissions en "Read and write" |
| El merge sigue bloqueado con todo en verde | Falta la aprobación, o los checks requeridos tienen otro nombre |
| `git push` da error 403 | El integrante no está agregado como colaborador |

---

## 4. Demostración en vivo (jueves 10 de diciembre, 10 minutos)

### Antes de empezar

- Pestañas abiertas: producción, Actions del repo, Settings → Branches y la última ejecución verde de Deploy (plan B).
- Terminal en la carpeta del repo con `main` actualizada y la rama ya creada:

```bash
git checkout main
git pull
git checkout -b feature/banner-en-vivo
```

### Feature dummy: banner "En vivo"

En `src/index.html`, justo debajo de `<main>`:

```html
<div class="live-banner">🔴 EN VIVO · Demostración CI/CD del Grupo 10 · 10 de diciembre de 2026</div>
```

Al final de `src/styles.css`:

```css
.live-banner { background: #b42318; color: #fff; text-align: center; font-weight: 700; padding: 10px; }
```

Commit y push en vivo:

```bash
git add src/index.html src/styles.css
git commit -m "feat: banner en vivo"
git push -u origin feature/banner-en-vivo
```

### Minuto a minuto

| Min | Quién | Qué se muestra |
|---|---|---|
| 0–1 | Esteban | Contexto: El Faro Digital, URL de producción con la versión en el pie, diagrama del pipeline en el README |
| 1–2,5 | Diego | Protección de `main`, estructura del repositorio y Dockerfile (2 etapas, nginx sin root, puerto 8080, `.dockerignore`) |
| 2,5–4 | Natalia | Pegar el banner, commit, push y abrir el PR hacia `main` |
| 4–6 | Natalia y Benjamín | CI en vivo: explicar `lint`, `test`, `audit` y `docker-build` mientras corren; mostrar que el merge está bloqueado |
| 6–7 | Benjamín aprueba, Esteban hace merge | Files changed → Approve → Merge pull request |
| 7–9 | Esteban | Actions → Deploy (`deploy`, `verify`, `publish-image`); refrescar la URL: aparece el banner y la versión nueva |
| 9–10 | Diego | Cierre: USD 0 al mes frente a USD 559,71 de la evaluación 1, por qué la diferencia y qué mejoraríamos |

Mientras corren el CI y el deploy (1 a 2 minutos), seguir explicando. Al minuto 11 se detiene la demo.

### Plan B

Si Vercel o GitHub fallan por causas externas, mostrar la última ejecución verde de **Actions → Deploy**. En ese caso el criterio C5 se evalúa como máximo en "Bueno".

---

## 5. Checklist final

- [ ] README y `docs/` en `main`, cada uno con el commit de su autor
- [ ] Todos los integrantes con commits o PRs propios
- [ ] Último Deploy en verde y versión del pie igual al último commit de `main`
- [ ] Enlaces entregados en la plataforma antes del miércoles 9 de diciembre, 23:59
- [ ] Demo ensayada una vez de punta a punta
- [ ] Cada integrante preparó su frase de aporte y repasó las preguntas de la guía de estudio
