// Tasa de victoria del reto Clásico con distintas estrategias (npm run calibrate:clasico).
import { readFileSync } from 'node:fs';
import { createClasico, buildPools, sign, discard, canDiscard, currentCard, isFinished, isWon, myTotal, isMyTurn } from '../src/engine/clasico.js';
const data = JSON.parse(readFileSync(new URL('../src/data/clasico.json', import.meta.url)));
const players = buildPools(data);
const mean = (a) => a.reduce((x, p) => x + p.goals, 0) / a.length;
const MEAN = { madrid: mean(players.madrid), barca: mean(players.barca) };

// Estrategia: descarta si el jugador está por debajo de un umbral y quedan descartes.
function play(seed, side, threshold) {
  let g = createClasico({ players, side, seed });
  while (!isFinished(g)) {
    const c = currentCard(g);
    if (isMyTurn(g) && canDiscard(g) && c.goals < threshold * MEAN[side]) { g = discard(g); continue; }
    g = sign(g);
  }
  return [isWon(g), myTotal(g)];
}
const N = 30000;
const totals = [];
for (const [label, thr] of [['sin descartar', 0], ['umbral 0.2', 0.2], ['umbral 0.3', 0.3], ['umbral 0.4', 0.4], ['umbral 0.5', 0.5], ['umbral 0.6', 0.6], ['umbral 0.8', 0.8]]) {
  for (const side of ['madrid', 'barca']) {
    let w = 0, sum = 0; const t = [];
    for (let i = 0; i < N; i++) { const [won, m] = play(i + 1, side, thr); if (won) w++; sum += m; t.push(m); }
    t.sort((a, b) => a - b);
    console.log(label.padEnd(14), side.padEnd(7), `${(w / N * 100).toFixed(1)}% victorias  media ${Math.round(sum / N)}  p90 ${t[Math.floor(N * .9)]}  p99 ${t[Math.floor(N * .99)]}  max ${t[N - 1]}`);
  }
}
