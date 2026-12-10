// Funciones puras usadas por la landing y cubiertas por las pruebas.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Valida un correo electrónico con una regla simple. */
export function isValidEmail(value) {
  if (typeof value !== 'string') return false;
  return EMAIL_RE.test(value.trim());
}

/**
 * Arma el texto de versión que se muestra en el pie de página.
 * Ej.: formatVersion('1.0.0', 'a1b2c3d4e5') -> 'v1.0.0 · a1b2c3d'
 */
export function formatVersion(pkgVersion, commitSha) {
  const base = pkgVersion ? `v${pkgVersion}` : 'v0.0.0';
  if (!commitSha) return `${base} · dev`;
  return `${base} · ${String(commitSha).slice(0, 7)}`;
}

/** Genera el HTML de una tarjeta de servicio, escapando el texto. */
export function serviceCard({ icon, title, description }) {
  return (
    '<article class="card">' +
    `<div class="icon" aria-hidden="true">${escapeHtml(icon)}</div>` +
    `<h3>${escapeHtml(title)}</h3>` +
    `<p>${escapeHtml(description)}</p>` +
    '</article>'
  );
}

/** Genera la tarjeta de una noticia, con un botón para abrir el detalle. */
export function newsCard({ id, category, title, summary }) {
  return (
    '<article class="news-card">' +
    `<p class="news-category">${escapeHtml(category)}</p>` +
    `<h3>${escapeHtml(title)}</h3>` +
    `<p>${escapeHtml(summary)}</p>` +
    `<button class="news-more" type="button" data-news-id="${escapeHtml(id)}">Leer más</button>` +
    '</article>'
  );
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
