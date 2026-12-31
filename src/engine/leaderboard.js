export const MAX_RESULTS = 200;
export const MAX_NAME = 20;

// Récords de ejemplo (inventados) para que la clasificación nunca empiece vacía.
// No se guardan ni cuentan en las estadísticas: solo se muestran en la tabla.
const DEMO = [
  ['Capitán Gol', 15000, 'premier'], ['Pichichi99', 13850, 'laliga'], ['La Pantera', 12420, 'seriea'],
  ['Don Remate', 11200, 'bundesliga'], ['Nueve de Área', 9870, 'laliga'], ['Rayo Verde', 8540, 'ligue1'],
  ['El Cañonero', 7310, 'eredivisie'], ['Sofía Goleadora', 6120, 'premier'], ['Tiki Taka', 4980, 'seriea'],
  ['Novato Feliz', 3750, 'ligue1'],
];
const GOLES_TARGET_DEMO = 30000;
const demoList = (rows, target) => rows.map(([name, score, league], i) => ({
  id: `demo-${i + 1}`, name, seed: 0, score, target, won: score >= target, league,
  date: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(), demo: true,
}));
export const DEMO_RESULTS = demoList(DEMO, 15000);
// Reto de Goles (meta 30.000): récords de ejemplo propios.
export const DEMO_RESULTS_GOLES = demoList([
  ['Capitán Gol', 30000, null], ['Pichichi99', 28640, null], ['La Pantera', 27310, null],
  ['Don Remate', 26050, null], ['Nueve de Área', 24870, null], ['Rayo Verde', 23720, null],
  ['El Cañonero', 22610, null], ['Sofía Goleadora', 21540, null], ['Tiki Taka', 20420, null],
  ['Novato Feliz', 19380, null],
], GOLES_TARGET_DEMO);
// Reto 20.000 (18 casillas, base maestra): récords de ejemplo propios.
export const DEMO_RESULTS_MAESTRO = demoList([
  ['Capitán Gol', 20000, null], ['Pichichi99', 18950, null], ['La Pantera', 17640, null],
  ['Don Remate', 16420, null], ['Nueve de Área', 15380, null], ['Rayo Verde', 14210, null],
  ['El Cañonero', 13150, null], ['Sofía Goleadora', 12040, null], ['Tiki Taka', 10980, null],
  ['Novato Feliz', 9850, null],
], 20000);

// Nombre de jugador: sin espacios sobrantes y con longitud acotada.
export function cleanName(raw) {
  return String(raw ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
}

// Resultado de una partida terminada, listo para guardar.
// `game` solo necesita seed, target y los métodos de puntuación que se le pasen.
export function makeResult({ seed, score, target, won, league = null }, now = new Date(), name = '') {
  return {
    name: cleanName(name),
    id: `${seed}-${now.getTime()}`,
    seed, score, target, won, league,
    date: now.toISOString(),
  };
}

// Añade un resultado sin duplicar ids y conserva solo los MAX_RESULTS más recientes.
export function addResult(list, result) {
  if (list.some((r) => r.id === result.id)) return list;
  return [...list, result].slice(-MAX_RESULTS);
}

// Clasificación: más puntos primero; a igualdad de puntos, gana el más antiguo.
export function ranking(list) {
  return [...list].sort((a, b) => b.score - a.score || a.date.localeCompare(b.date));
}

export function summary(list) {
  if (!list.length) return { games: 0, wins: 0, best: 0, average: 0 };
  const sum = list.reduce((acc, r) => acc + r.score, 0);
  return {
    games: list.length,
    wins: list.filter((r) => r.won).length,
    best: Math.max(...list.map((r) => r.score)),
    average: Math.round(sum / list.length),
  };
}

// Valida lo leído del almacenamiento: descarta entradas corruptas en vez de romper la app.
export function parseResults(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(data)) return [];
  return data
    .filter((r) => r && typeof r.id === 'string' && Number.isFinite(r.score)
      && typeof r.date === 'string' && Number.isFinite(r.target))
    .map((r) => ({
      id: r.id, name: typeof r.name === 'string' ? cleanName(r.name) : '', seed: r.seed, score: r.score, target: r.target,
      won: !!r.won, league: typeof r.league === 'string' ? r.league : null, date: r.date,
    }))
    .slice(-MAX_RESULTS);
}

// Reto Clásico: la puntuación son los goles de tu equipo (5 jugadores). Récords de ejemplo (inventados), todos victorias.
export const DEMO_RESULTS_CLASICO = demoList([
  ['Capitán Gol', 1320, null], ['Pichichi99', 1215, null], ['La Pantera', 1130, null],
  ['Don Remate', 1060, null], ['Nueve de Área', 990, null], ['Rayo Verde', 930, null],
  ['El Cañonero', 870, null], ['Sofía Goleadora', 815, null], ['Tiki Taka', 765, null],
  ['Novato Feliz', 720, null],
], 0);

// Reto del Millón (meta 900.000). Récords de ejemplo (inventados); solo el primero la alcanza.
export const DEMO_RESULTS_MILLON = demoList([
  ['Capitán Gol', 900000, null], ['Pichichi99', 861300, null], ['La Pantera', 829500, null],
  ['Don Remate', 801800, null], ['Nueve de Área', 776400, null], ['Rayo Verde', 752900, null],
  ['El Cañonero', 731200, null], ['Sofía Goleadora', 709600, null], ['Tiki Taka', 688300, null],
  ['Novato Feliz', 664500, null],
], 900000);

// Reto Ordenar Selección (meta 10/10): récords de ejemplo (inventados).
export const DEMO_RESULTS_SELECCION = demoList([
  ['Capitán Gol', 10, null], ['Pichichi99', 9, null], ['La Pantera', 8, null],
  ['Don Remate', 7, null], ['Nueve de Área', 6, null], ['Rayo Verde', 5, null],
  ['El Cañonero', 5, null], ['Sofía Goleadora', 4, null], ['Tiki Taka', 3, null],
  ['Novato Feliz', 2, null],
], 10);

export const DEMO_RESULTS_MAYOR_MENOR = demoList([
  ['Capitán Gol', 14, null], ['Pichichi99', 11, null], ['La Pantera', 9, null],
  ['Don Remate', 8, null], ['Nueve de Área', 7, null], ['Rayo Verde', 6, null],
  ['El Cañonero', 5, null], ['Sofía Goleadora', 4, null], ['Tiki Taka', 3, null],
  ['Novato Feliz', 2, null],
], 5);

export const DEMO_RESULTS_SIN_PASARSE = demoList([
  ['Capitán Gol', 2495, null], ['Pichichi99', 2460, null], ['La Pantera', 2410, null],
  ['Don Remate', 2365, null], ['Nueve de Área', 2310, null], ['Rayo Verde', 2250, null],
  ['El Cañonero', 2180, null], ['Sofía Goleadora', 2110, null], ['Tiki Taka', 2045, null],
  ['Novato Feliz', 1980, null],
], 2000);

export const DEMO_RESULTS_TRIO = demoList([
  ['Capitán Gol', 12, null], ['Pichichi99', 10, null], ['La Pantera', 8, null],
  ['Don Remate', 7, null], ['Nueve de Área', 6, null], ['Rayo Verde', 5, null],
  ['El Cañonero', 4, null], ['Sofía Goleadora', 3, null], ['Tiki Taka', 2, null],
  ['Novato Feliz', 1, null],
], 5);
