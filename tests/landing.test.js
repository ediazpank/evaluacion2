// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { services } from '../src/js/content.js';

let outDir;

beforeAll(() => {
  outDir = mkdtempSync(join(tmpdir(), 'faro-dist-'));
  execFileSync('node', ['scripts/build.mjs'], {
    env: { ...process.env, OUT_DIR: outDir, APP_COMMIT: 'abc1234def' },
    stdio: 'ignore',
  });
});

describe('build de la landing', () => {
  it('inyecta la versión desplegada en el pie de página', () => {
    const html = readFileSync(join(outDir, 'index.html'), 'utf8');
    expect(html).toContain('v1.0.0 · abc1234');
    expect(html).not.toContain('__APP_VERSION__');
  });

  it('publica version.json con la misma versión', () => {
    const json = JSON.parse(readFileSync(join(outDir, 'version.json'), 'utf8'));
    expect(json.version).toBe('v1.0.0 · abc1234');
  });
});

describe('contenido obligatorio de la landing', () => {
  it('tiene nombre, propuesta de valor, servicios y contacto', () => {
    document.documentElement.innerHTML = readFileSync(join(outDir, 'index.html'), 'utf8');
    expect(document.querySelector('.brand').textContent).toContain('El Faro Digital');
    expect(document.querySelector('.hero h1')).not.toBeNull();
    expect(document.getElementById('servicios')).not.toBeNull();
    expect(document.getElementById('contacto')).not.toBeNull();
    expect(document.getElementById('app-version').textContent).toBe('v1.0.0 · abc1234');
  });

  it('define al menos tres servicios', () => {
    expect(services.length).toBeGreaterThanOrEqual(3);
  });
});
