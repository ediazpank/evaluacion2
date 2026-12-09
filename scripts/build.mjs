// Build: copia src/ a dist/ y reemplaza __APP_VERSION__ por la versión desplegada.
// La versión sale de package.json + el commit (APP_COMMIT, GITHUB_SHA o git rev-parse).
import { cpSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatVersion } from '../src/js/utils.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = process.env.OUT_DIR || join(root, 'dist');

function commitSha() {
  if (process.env.APP_COMMIT) return process.env.APP_COMMIT;
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execSync('git rev-parse HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return '';
  }
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const version = formatVersion(pkg.version, commitSha());

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(src, dist, { recursive: true });

const indexPath = join(dist, 'index.html');
writeFileSync(indexPath, readFileSync(indexPath, 'utf8').replaceAll('__APP_VERSION__', version));
writeFileSync(join(dist, 'version.json'), JSON.stringify({ version }, null, 2) + '\n');

console.log(`Build listo en ${dist} -> ${version}`);
