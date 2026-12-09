import { describe, it, expect } from 'vitest';
import { isValidEmail, formatVersion, serviceCard, escapeHtml } from '../src/js/utils.js';

describe('isValidEmail', () => {
  it('acepta correos válidos', () => {
    expect(isValidEmail('lector@elfarodigital.cl')).toBe(true);
    expect(isValidEmail('  ana.perez@utem.cl  ')).toBe(true);
  });

  it('rechaza correos inválidos', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('sin-arroba.cl')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail(null)).toBe(false);
  });
});

describe('formatVersion', () => {
  it('muestra versión y commit corto', () => {
    expect(formatVersion('1.0.0', 'a1b2c3d4e5f6')).toBe('v1.0.0 · a1b2c3d');
  });

  it('usa "dev" cuando no hay commit', () => {
    expect(formatVersion('1.0.0', '')).toBe('v1.0.0 · dev');
  });
});

describe('serviceCard', () => {
  it('genera una tarjeta con título y descripción', () => {
    const html = serviceCard({ icon: '📰', title: 'Noticias', description: 'Al minuto' });
    expect(html).toContain('<h3>Noticias</h3>');
    expect(html).toContain('<p>Al minuto</p>');
  });

  it('escapa HTML para evitar inyección', () => {
    expect(escapeHtml('<script>"x"</script>')).toBe('&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
  });
});
