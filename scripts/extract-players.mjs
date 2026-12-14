// Extrae los 125 jugadores de los archivos de la web exportados con REA
// (../reto-goles-extract) y escribe src/data/players.raw.json.
// Combina como la web: estadísticas base y, encima, las propias de las leyendas extra.
// Solo evalúa literales de datos en un contexto aislado (nunca ejecuta el código de la web).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../reto-goles-extract/scripts/files/origins/', import.meta.url));
const assets = join(root, readdirSync(root)[0], 'assets');
const file = readdirSync(assets).find((f) => f.startsWith('page-') && f.endsWith('.js'));
const src = readFileSync(join(assets, file), 'utf8');

// Extrae el literal {...} o [...] que empieza tras `token`, respetando cadenas.
function literalAfter(token) {
  const start = src.indexOf(token) + token.length;
  const open = src[start], close = open === '{' ? '}' : ']';
  let depth = 0, quote = null;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return src.slice(start, i + 1);
  }
  throw new Error(`Literal sin cerrar tras ${token}`);
}
const evalLit = (t) => runInNewContext(`(${t})`, Object.create(null), { timeout: 3000 });

const y = evalLit(literalAfter('var y='));
const M = evalLit(literalAfter(',M='));
const KEYS = ['Carrera','Champions','Premier','LaLiga','SerieA','Bundesliga','Ligue1','Eredivisie','Selección','América','Faltas','Penaltis','Mundiales','Final Champions','Final Libertadores','Final Mundial','Cabeza','Olímpicos','Tarjetas Rojas'];

const rows = y.players.map((p) => {
  const base = Object.fromEntries(KEYS.map((k) => [k, 0]));
  Object.assign(base, y.stats[p.name] ?? {}, M[p.name] ?? {});
  base['América'] = Math.max(base['América'] ?? 0, y.america[p.name] ?? 0);
  return {
    name: p.name, flag: p.flag, region: p.region, position: p.position, era: p.era,
    stats: base,
  };
});
writeFileSync(new URL('../src/data/players.raw.json', import.meta.url), JSON.stringify(rows, null, 2) + '\n');
const legends = rows.filter((r) => r.era === 'LEYENDA').length;
console.log(`Extraídos ${rows.length} jugadores (${legends} leyendas, ${rows.length - legends} actuales)`);
