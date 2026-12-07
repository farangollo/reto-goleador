// ¿Es ganable el reto de 15.000? Para cada semilla calcula:
//  - óptimo con conocimiento previo del mazo (cota máxima, asignación exacta)
//  - voraz (mejor casilla para la carta actual)
//  - "relativa": elige la casilla donde la carta rinde más respecto a lo que rinde de media
//    esa casilla en todo el pool (estrategia realista, sin ver cartas futuras)
import { readFileSync } from 'node:fs';
import { createGame, place, total, isFinished, currentCard, multiplierFor, freeSlots, greedyChoice } from '../src/engine/game.js';
import { SLOTS, slotPoints } from '../src/engine/slots.js';

const players = JSON.parse(readFileSync(new URL('../src/data/players.json', import.meta.url)));
const N = Number(process.argv[2] ?? 5000);
const TARGET = 15000;

// Húngaro (mínimo coste) para matriz cuadrada n×n.
function hungarian(cost) {
  const n = cost.length;
  const u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0;
    const minv = Array(n + 1).fill(Infinity), used = Array(n + 1).fill(false);
    do {
      used[j0] = true; const i0 = p[j0]; let delta = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) {
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  let sum = 0;
  for (let j = 1; j <= n; j++) sum += -cost[p[j] - 1][j - 1];
  return sum;
}

// Media de puntos de cada casilla sobre el pool (sin ruleta), para normalizar.
const avg = SLOTS.map((s) => players.reduce((a, pl) => a + slotPoints(s, pl), 0) / players.length);

function relativeChoice(state) {
  const card = currentCard(state);
  let best = -1, bs = -Infinity;
  for (const i of freeSlots(state)) {
    const pts = slotPoints(SLOTS[i], card, multiplierFor(state, i));
    const score = pts / Math.max(avg[i], 1);
    if (score > bs) { bs = score; best = i; }
  }
  return best;
}

const run = (seed, choose) => {
  let g = createGame({ players, seed });
  while (!isFinished(g)) g = place(g, choose(g));
  return total(g);
};

const opt = [], greedy = [], rel = [];
for (let seed = 1; seed <= N; seed++) {
  const g = createGame({ players, seed });
  const cost = g.deck.map((card) => SLOTS.map((s, i) => -slotPoints(s, card, multiplierFor(g, i))));
  opt.push(hungarian(cost));
  greedy.push(run(seed, greedyChoice));
  rel.push(run(seed, relativeChoice));
}
const pct = (a, q) => [...a].sort((x, y) => x - y)[Math.floor(a.length * q)];
const wins = (a) => ((a.filter((x) => x >= TARGET).length / a.length) * 100).toFixed(2) + ' %';
console.log(`Partidas simuladas: ${N}   Meta: ${TARGET}`);
for (const [name, a] of [['Óptimo (viendo todo el mazo)', opt], ['Relativa (realista)', rel], ['Voraz', greedy]]) {
  console.log(`${name.padEnd(30)} p50=${pct(a, .5)} p90=${pct(a, .9)} p99=${pct(a, .99)} máx=${Math.max(...a)}  ganan: ${wins(a)}`);
}
