import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createClasico, buildPools, POOLS, sign, discard, canDiscard, currentCard, currentClub, totals, myTotal, rivalTotal,
  isFinished, isWon, isDraw, isMyTurn, MAX_DISCARDS,
} from './clasico.js';
import data from '../data/clasico.json' with { type: 'json' };

const players = buildPools(data);
const all = [...data.madrid, ...data.barca];

test('hay 100 goleadores por club, con goles y ids únicos', () => {
  assert.equal(data.madrid.length, 100);
  assert.equal(data.barca.length, 100);
  assert.equal(new Set(all.map((p) => p.id)).size, 200);
  assert.ok(data.madrid.every((p) => p.club === 'madrid' && p.goals > 0));
  assert.ok(data.barca.every((p) => p.club === 'barca' && p.goals > 0));
  assert.equal(data.madrid[0].name, 'Cristiano Ronaldo');
  assert.equal(data.barca[0].name, 'Lionel Messi');
  assert.equal(data.barca[0].goals, 672);
});

test('primero tus 5 jugadores y después los 5 del rival; reproducible por semilla', () => {
  const a = createClasico({ players, side: 'barca', seed: 5 });
  const b = createClasico({ players, side: 'barca', seed: 5 });
  assert.deepEqual(a.order, ['barca', 'barca', 'barca', 'barca', 'barca', 'madrid', 'madrid', 'madrid', 'madrid', 'madrid']);
  assert.deepEqual(a.queues.barca.map((p) => p.id), b.queues.barca.map((p) => p.id));
  assert.equal(a.queues.barca.length, 6); // 5 + 1 descarte
  assert.equal(a.queues.madrid.length, 5); // el rival no descarta
  assert.equal(new Set([...a.queues.barca, ...a.queues.madrid].map((p) => p.id)).size, 11);
  assert.equal(currentCard(a).club, 'barca');
  assert.equal(isMyTurn(a), true);
  assert.throws(() => createClasico({ players, side: 'sevilla' }), /Equipo/);
});

test('fichar suma los goles del jugador a su club, sin multiplicadores; el rival va después', () => {
  let g = createClasico({ players, side: 'madrid', seed: 1 });
  const mine = [];
  for (let i = 0; i < 5; i++) { mine.push(currentCard(g)); g = sign(g); }
  assert.equal(totals(g).madrid, mine.reduce((x, p) => x + p.goals, 0));
  assert.equal(totals(g).barca, 0);
  assert.equal(currentClub(g), 'barca'); // ahora se desvela el rival
  assert.equal(isMyTurn(g), false);
  const theirs = currentCard(g);
  g = sign(g);
  assert.equal(totals(g).barca, theirs.goals);
});

test('1 descarte y solo de tu equipo: el rival no se puede descartar', () => {
  let g = createClasico({ players, side: 'barca', seed: 2 });
  const first = currentCard(g);
  assert.equal(g.discards, 1);
  g = discard(g);
  assert.equal(currentClub(g), 'barca'); // sigue siendo tu turno, otro jugador tuyo
  assert.notEqual(currentCard(g).id, first.id);
  assert.equal(g.discards, 0);
  assert.equal(canDiscard(g), false);
  assert.throws(() => discard(g), /descartar/);
  for (let i = 0; i < 5; i++) g = sign(g); // fichas tus 5
  assert.equal(currentClub(g), 'madrid');
  assert.equal(canDiscard(g), false);
  assert.throws(() => discard(g), /descartar/);
  assert.equal(MAX_DISCARDS, 1);
});

test('partida completa: 5 por club aunque se gaste el descarte', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    let g = createClasico({ players, side: 'barca', seed });
    g = discard(g);
    while (!isFinished(g)) g = sign(g);
    assert.equal(g.squads.barca.length, 5);
    assert.equal(g.squads.madrid.length, 5);
    assert.equal(currentCard(g), null);
    assert.equal(isWon(g), myTotal(g) > rivalTotal(g));
    assert.equal(isDraw(g), myTotal(g) === rivalTotal(g));
    assert.throws(() => sign(g), /terminó/);
  }
});

test('un empate de goles no cuenta como victoria', () => {
  const g = {
    side: 'madrid', order: Array(10).fill('madrid'), step: 10,
    squads: { madrid: [{ goals: 10 }, { goals: 10 }], barca: [{ goals: 20 }] },
  };
  assert.equal(isDraw(g), true);
  assert.equal(isWon(g), false);
  assert.equal(isWon({ ...g, side: 'barca' }), false);
});

test('bolsas: Barça 40 mejores + 10 peores; Madrid 30 mejores + 5 peores', () => {
  assert.deepEqual(POOLS, { barca: { top: 40, bottom: 10 }, madrid: { top: 30, bottom: 5 } });
  for (const [club, top, bottom] of [['barca', 40, 10], ['madrid', 30, 5]]) {
    const pool = players[club];
    assert.equal(pool.length, top + bottom);
    assert.deepEqual(pool.slice(0, top).map((p) => p.id), data[club].slice(0, top).map((p) => p.id));
    assert.deepEqual(pool.slice(top).map((p) => p.id), data[club].slice(100 - bottom).map((p) => p.id));
    assert.ok(!pool.some((p) => data[club].slice(top, 100 - bottom).some((q) => q.id === p.id))); // el resto fuera
    assert.equal(new Set(pool.map((p) => p.id)).size, pool.length);
  }
});
