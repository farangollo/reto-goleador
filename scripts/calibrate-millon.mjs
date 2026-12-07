// Dificultad del Reto del Millón (npm run calibrate:millon): victorias según la meta y la estrategia.
import { readFileSync } from 'node:fs';
import { millonGame as G } from '../src/engine/millon.js';
const players = JSON.parse(readFileSync(new URL('../src/data/goles200.json', import.meta.url)));
const goals = players.map((p) => p.goals).sort((a, b) => a - b);
const pct = (g) => goals.filter((x) => x <= g).length / goals.length;

function play(seed, strat) {
  let g = G.create({ players, seed });
  while (!G.isFinished(g)) {
    const c = G.currentCard(g); const free = G.freeSlots(g); const q = pct(c.goals);
    if (strat === 'random') { g = G.place(g, free[Math.floor(Math.random() * free.length)]); continue; }
    if (strat === 'smart' && G.canDiscard(g) && q < 0.3 && free.length > 2) { g = G.discard(g); continue; }
    const idx = Math.round(q * (free.length - 1)); // más goleador → mayor multiplicador
    g = G.place(g, free[idx]);
  }
  return G.total(g);
}
// Techo teórico: conociendo los 11 jugadores, descartando el peor y asignando por orden.
function ceiling(seed) {
  const g = G.create({ players, seed });
  const d = g.deck.map((p) => p.goals).sort((a, b) => b - a).slice(0, 10);
  const m = [...G.multipliers].sort((a, b) => b - a);
  return d.reduce((s, x, i) => s + x * m[i], 0);
}
const N = 30000;
const TARGETS = [700000, 800000, 850000, 900000, 950000, 1000000];
const res = { random: [], rank: [], smart: [], ceiling: [] };
for (let i = 1; i <= N; i++) {
  res.random.push(play(i, 'random')); res.rank.push(play(i, 'rank')); res.smart.push(play(i, 'smart')); res.ceiling.push(ceiling(i));
}
const q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(a.length * p)];
for (const [k, a] of Object.entries(res)) {
  console.log(k.padEnd(8), `media ${Math.round(a.reduce((x, y) => x + y, 0) / N)}  p50 ${q(a, .5)} p90 ${q(a, .9)} p99 ${q(a, .99)} max ${Math.max(...a)}`);
  console.log('        ', TARGETS.map((t) => `${t / 1000}k: ${(a.filter((v) => v >= t).length / N * 100).toFixed(1)}%`).join('  '));
}
