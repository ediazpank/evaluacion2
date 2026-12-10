import { services, stats, news } from './content.js';
import { isValidEmail, serviceCard, newsCard, escapeHtml } from './utils.js';

function renderServices() {
  const el = document.getElementById('services');
  if (el) el.innerHTML = services.map(serviceCard).join('');
}

function renderNews() {
  const list = document.getElementById('news');
  const dialog = document.getElementById('news-dialog');
  if (!list || !dialog) return;
  list.innerHTML = news.map(newsCard).join('');

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-news-id]');
    if (!button) return;
    const item = news.find((n) => n.id === button.dataset.newsId);
    if (!item) return;
    dialog.querySelector('.news-category').textContent = item.category;
    dialog.querySelector('h3').textContent = item.title;
    dialog.querySelector('.news-body').innerHTML = item.body
      .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
      .join('');
    dialog.showModal();
  });

  dialog.querySelector('.news-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function renderStats() {
  const el = document.getElementById('stats');
  if (!el) return;
  el.innerHTML = stats
    .map((s) => `<div class="stat"><strong>${escapeHtml(s.value)}</strong>${escapeHtml(s.label)}</div>`)
    .join('');
}

function setupNewsletter() {
  const form = document.getElementById('newsletter');
  const msg = document.getElementById('form-msg');
  if (!form || !msg) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = form.elements.email.value;
    if (isValidEmail(email)) {
      msg.textContent = '¡Listo! Te llegará el boletín de mañana.';
      msg.className = 'form-msg ok';
      form.reset();
    } else {
      msg.textContent = 'Revisa el correo: no parece válido.';
      msg.className = 'form-msg error';
    }
  });
}

renderNews();
renderServices();
renderStats();
setupNewsletter();
