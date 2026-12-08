// Regenera docs/social/preview.png (imagen de 1280×640 para compartir el enlace) con Chrome headless.
// Uso: npm run social   (opcional: CHROME_PATH=/ruta/a/chrome)
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const html = resolve('docs/social/preview.html');
const out = resolve('docs/social/preview.png');

const r = spawnSync(chrome, [
  '--headless=new', '--hide-scrollbars', '--window-size=1280,640', '--force-device-scale-factor=1',
  '--virtual-time-budget=6000', `--screenshot=${out}`, pathToFileURL(html).href,
], { stdio: ['ignore', 'ignore', 'ignore'] });

if (r.status !== 0) {
  console.error('No se pudo generar la imagen (¿está Chrome en la ruta por defecto? usa CHROME_PATH).');
  process.exit(1);
}
console.log('Imagen generada:', out);
