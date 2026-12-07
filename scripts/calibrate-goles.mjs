// Tasa de victoria del reto de Goles con distintas estrategias (npm run calibrate:goles).
import { readFileSync } from 'node:fs';
import { createGoles, place, discard, canDiscard, currentCard, total, isFinished, freeSlots, GOLES_TARGET } from '../src/engine/goles.js';
const players = JSON.parse(readFileSync(new URL('../src/data/goles200.json', import.meta.url)));
const sorted = players.map((p) => p.goals).sort((a, b) => a - b);
const quantile = (g) => sorted.filter((x) => x <= g).length / sorted.length;

function play(seed, strat) {
  let g = createGoles({ players, seed });
  while (!isFinished(g)) {
    const c = currentCard(g); const free = freeSlots(g); const q = quantile(c.goals);
    if (strat === 'random') { g = place(g, free[Math.floor(Math.random() * free.length)]); continue; }
    if (strat === 'smart' && canDiscard(g) && q < 0.35 && free.length > 3) { g = discard(g); continue; }
    // casilla libre cuya posición relativa se parezca más al percentil de la carta
    const target = q * 9; let best = free[0];
    for (const i of free) if (Math.abs(i - target) < Math.abs(best - target)) best = i;
    g = place(g, best);
  }
  return total(g);
}
const N = 20000;
const TARGETS = [GOLES_TARGET];
for (const s of ["random", "rank", "smart"]) {
  const totals = [];
  let wins = 0, sum = 0;
  for (let i = 0; i < N; i++) { const t = play(i + 1, s); sum += t; totals.push(t); }
  console.log(s.padEnd(7), "media", Math.round(sum / N), TARGETS.map((x) => `${x}: ${(totals.filter((t) => t >= x).length / N * 100).toFixed(1)}%`).join("  "));
}
