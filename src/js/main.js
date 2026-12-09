import { services, stats } from './content.js';
import { isValidEmail, serviceCard, escapeHtml } from './utils.js';

function renderServices() {
  const el = document.getElementById('services');
  if (el) el.innerHTML = services.map(serviceCard).join('');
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

renderServices();
renderStats();
setupNewsletter();
