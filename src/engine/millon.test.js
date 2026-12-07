import test from 'node:test';
import assert from 'node:assert/strict';
import { millonGame as G, MILLON_TARGET, MILLON_MULTIPLIERS, MILLON_DISCARDS } from './millon.js';
import players from '../data/goles200.json' with { type: 'json' };

test('configuración: meta 900.000, 10 casillas y 1 descarte', () => {
  assert.equal(MILLON_TARGET, 900000);
  assert.equal(MILLON_DISCARDS, 1);
  assert.equal(MILLON_MULTIPLIERS.length, 10);
  const count = (m) => MILLON_MULTIPLIERS.filter((x) => x === m).length;
  assert.deepEqual([count(100), count(150), count(200), count(250), count(300)], [2, 3, 3, 1, 1]);
});

test('el mazo son 11 jugadores distintos de la lista de 200 y es reproducible', () => {
  const a = G.create({ players, seed: 7 });
  const b = G.create({ players, seed: 7 });
  assert.equal(a.deck.length, 11);
  assert.equal(new Set(a.deck.map((p) => p.id)).size, 11);
  assert.deepEqual(a.deck.map((p) => p.id), b.deck.map((p) => p.id));
  assert.equal(a.target, 900000);
});

test('colocar multiplica los goles por la casilla (×100 … ×300)', () => {
  let g = G.create({ players, seed: 1 });
  const card = G.currentCard(g);
  g = G.place(g, 9); // ×300
  assert.equal(g.placements[9].points, card.goals * 300);
  const second = G.currentCard(g);
  g = G.place(g, 0); // ×100
  assert.equal(g.placements[0].points, second.goals * 100);
  assert.equal(G.total(g), card.goals * 300 + second.goals * 100);
  assert.throws(() => G.place(g, 9), /ocupada/);
  assert.throws(() => G.place(g, 10), /inválida/);
});

test('1 descarte: el segundo falla y la partida se completa con 10 casillas', () => {
  let g = G.create({ players, seed: 3 });
  g = G.discard(g);
  assert.equal(G.canDiscard(g), false);
  assert.throws(() => G.discard(g), /descartes/);
  for (let i = 0; i < 10; i++) g = G.place(g, i);
  assert.equal(G.isFinished(g), true);
  assert.equal(G.currentCard(g), null);
  assert.equal(G.isWon(g), G.total(g) >= 900000);
});
