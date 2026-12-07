// Convierte scripts/goles200.txt (nombre<TAB>goles) en src/data/goles200.json.
// Reutiliza la bandera de los jugadores del otro reto cuando el nombre coincide.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const known = JSON.parse(readFileSync(fileURLToPath(new URL('src/data/players.json', root)), 'utf8'));
const flags = new Map(known.map((p) => [norm(p.name), p.flag]));

const rows = readFileSync(fileURLToPath(new URL('scripts/goles200.txt', root)), 'utf8')
  .split('\n').filter(Boolean).map((l) => l.split('\t'));
const out = rows.map(([name, goals], i) => ({
  id: norm(name), name, goals: Number(goals), rank: i + 1, flag: flags.get(norm(name)) ?? null,
}));
if (out.length !== 200) throw new Error(`Se esperaban 200 jugadores y hay ${out.length}`);
if (new Set(out.map((p) => p.id)).size !== out.length) throw new Error('ids duplicados');
writeFileSync(fileURLToPath(new URL('src/data/goles200.json', root)), JSON.stringify(out, null, 1));
console.log(`goles200.json: ${out.length} jugadores, ${out.filter((p) => p.flag).length} con bandera conocida`);
