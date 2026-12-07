import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGoles, place, discard, canDiscard, currentCard, total, isFinished, isWon, GOLES_TARGET, MAX_DISCARDS,
} from './goles.js';
import players from '../data/goles200.json' with { type: 'json' };

test('hay 200 jugadores con goles válidos y ids únicos', () => {
  assert.equal(players.length, 200);
  assert.equal(new Set(players.map((p) => p.id)).size, 200);
  assert.ok(players.every((p) => Number.isFinite(p.goals) && p.goals > 0));
  assert.equal(players[0].name, 'Cristiano Ronaldo');
  assert.equal(players[0].goals, 988);
});

test('misma semilla, misma partida; el mazo tiene 13 jugadores distintos', () => {
  const a = createGoles({ players, seed: 7 });
  const b = createGoles({ players, seed: 7 });
  assert.deepEqual(a.deck.map((p) => p.id), b.deck.map((p) => p.id));
  assert.equal(new Set(a.deck.map((p) => p.id)).size, 13);
  assert.equal(a.discards, MAX_DISCARDS);
});

test('colocar multiplica los goles por la casilla y avanza la carta', () => {
  const g = createGoles({ players, seed: 1 });
  const card = currentCard(g);
  const g2 = place(g, 9); // ×10
  assert.equal(g2.placements[9].points, card.goals * 10);
  assert.equal(g2.turn, 1);
  assert.equal(total(g2), card.goals * 10);
  assert.equal(g.turn, 0); // inmutable
});

test('no se puede repetir casilla ni salirse del tablero', () => {
  let g = place(createGoles({ players, seed: 2 }), 0);
  assert.throws(() => place(g, 0), /ocupada/);
  assert.throws(() => place(g, 10), /inválida/);
});

test('hay 3 descartes y el cuarto falla', () => {
  let g = createGoles({ players, seed: 3 });
  for (let i = 0; i < 3; i++) { assert.ok(canDiscard(g)); g = discard(g); }
  assert.equal(canDiscard(g), false);
  assert.throws(() => discard(g), /descartes/);
  assert.equal(g.turn, 3);
});

test('partida completa: 10 colocaciones + 3 descartes nunca agotan el mazo', () => {
  let g = createGoles({ players, seed: 4 });
  for (let i = 0; i < 3; i++) g = discard(g);
  for (let i = 0; i < 10; i++) g = place(g, i);
  assert.equal(isFinished(g), true);
  assert.equal(currentCard(g), null);
  assert.equal(isWon(g), total(g) >= GOLES_TARGET);
  assert.throws(() => place(g, 0), /terminó/);
});
