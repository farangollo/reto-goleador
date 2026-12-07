// Calibra las metas: simula muchas partidas con la estrategia "voraz" (mejor
// casilla para la carta actual) y reporta percentiles de la puntuación final.
import { readFileSync } from 'node:fs';
import { createGame, place, total, isFinished, greedyChoice } from '../src/engine/game.js';

const players = JSON.parse(readFileSync(new URL('../src/data/players.json', import.meta.url)));
const N = 20000;
const totals = [];
const randomTotals = [];
for (let s = 1; s <= N; s++) {
  let g = createGame({ players, seed: s, level: 'goles15000' });
  while (!isFinished(g)) g = place(g, greedyChoice(g));
  totals.push(total(g));
  let r = createGame({ players, seed: s, level: 'goles15000' });
  let k = 0;
  while (!isFinished(r)) {
    const free = r.placements.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);
    r = place(r, free[(s * 31 + k++ * 17) % free.length]);
  }
  randomTotals.push(total(r));
}
const pct = (arr, p) => [...arr].sort((a, b) => a - b)[Math.floor((arr.length * p) / 100)];
console.log('Puntuación final con estrategia voraz:');
for (const p of [50, 70, 80, 90, 95, 99]) console.log(`  p${p}: ${pct(totals, p)}`);
console.log('Con colocación aleatoria:');
for (const p of [50, 90, 99]) console.log(`  p${p}: ${pct(randomTotals, p)}`);
