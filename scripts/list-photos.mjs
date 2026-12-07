// Genera fotos-necesarias.csv: qué archivo espera el juego para cada jugador y cuáles
// ya existen en public/players/. Ejecuta: npm run photos
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { photoUrl } from '../src/engine/photos.js';

const players = JSON.parse(readFileSync(new URL('../src/data/players.json', import.meta.url)));
const dir = fileURLToPath(new URL('../public/players/', import.meta.url));
const q = (s) => `"${String(s).replace(/"/g, '""')}"`;

const lines = ['id,jugador,archivo,existe'];
let have = 0;
for (const p of players) {
  const file = photoUrl(p).replace(/^\/players\//, '');
  const ok = existsSync(dir + decodeURIComponent(file));
  if (ok) have++;
  lines.push([q(p.id), q(p.name), q(file), ok ? 'sí' : 'no'].join(','));
}
writeFileSync(new URL('../fotos-necesarias.csv', import.meta.url), lines.join('\n') + '\n');
console.log(`fotos-necesarias.csv: ${players.length} jugadores, ${have} fotos presentes, ${players.length - have} pendientes`);
