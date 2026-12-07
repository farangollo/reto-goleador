import test from 'node:test';
import assert from 'node:assert/strict';
import { makeResult, addResult, ranking, summary, parseResults, MAX_RESULTS } from './leaderboard.js';
import { createGame, place, greedyChoice, isFinished, isWon, total } from './game.js';
import { SLOTS } from './slots.js';

const mkPlayers = (n) =>
  Array.from({ length: n }, (_, i) => ({
    id: `p${i}`, name: `J${i}`,
    stats: Object.fromEntries([...SLOTS.map((s) => s.stat), 'carrera'].map((k) => [k, i + 1])),
  }));
const r = (id, score, date = '2026-01-01T00:00:00.000Z', won = false) => ({ id, seed: 1, score, target: 15000, won, league: 'premier', date });

test('makeResult recoge puntos, meta, liga y si se ganó', () => {
  let g = createGame({ players: mkPlayers(40), seed: 7 });
  while (!isFinished(g)) g = place(g, greedyChoice(g));
  const res = makeResult({ seed: g.seed, score: total(g), target: g.target, won: isWon(g), league: g.league }, new Date('2026-05-01T10:00:00Z'), '  Ana  ');
  assert.equal(res.name, 'Ana');
  assert.equal(res.score, total(g));
  assert.equal(res.target, 15000);
  assert.equal(res.league, g.league);
  assert.equal(res.won, total(g) >= 15000);
  assert.equal(res.date, '2026-05-01T10:00:00.000Z');
});

test('addResult no duplica el mismo id y no muta la lista', () => {
  const base = [r('a', 100)];
  const once = addResult(base, r('b', 200));
  assert.equal(once.length, 2);
  assert.equal(base.length, 1);
  assert.equal(addResult(once, r('b', 999)).length, 2);
  assert.equal(addResult(once, r('b', 999)), once);
});

test('addResult conserva solo los más recientes al pasar el límite', () => {
  let list = [];
  for (let i = 0; i < MAX_RESULTS + 5; i++) list = addResult(list, r(`id${i}`, i));
  assert.equal(list.length, MAX_RESULTS);
  assert.equal(list[0].id, 'id5');
  assert.equal(list.at(-1).id, `id${MAX_RESULTS + 4}`);
});

test('ranking ordena por puntos y desempata por antigüedad', () => {
  const list = [r('a', 500, '2026-03-01T00:00:00Z'), r('b', 900), r('c', 500, '2026-02-01T00:00:00Z')];
  assert.deepEqual(ranking(list).map((x) => x.id), ['b', 'c', 'a']);
  assert.deepEqual(list.map((x) => x.id), ['a', 'b', 'c'], 'no muta la entrada');
});

test('summary calcula partidas, victorias, mejor y media', () => {
  assert.deepEqual(summary([]), { games: 0, wins: 0, best: 0, average: 0 });
  const s = summary([r('a', 100, undefined, false), r('b', 301, undefined, true)]);
  assert.deepEqual(s, { games: 2, wins: 1, best: 301, average: 201 });
});

test('parseResults tolera datos corruptos y filtra entradas inválidas', () => {
  assert.deepEqual(parseResults(null), []);
  assert.deepEqual(parseResults('{no es json'), []);
  assert.deepEqual(parseResults('{"a":1}'), []);
  const raw = JSON.stringify([r('ok', 10), { id: 5, score: 1 }, { id: 'x', score: 'NaN', date: 'd', target: 1 }, null]);
  assert.deepEqual(parseResults(raw).map((x) => x.id), ['ok']);
});

import { DEMO_RESULTS, ranking as rk } from './leaderboard.js';
test('récords de ejemplo: 10, de 15.000 hacia abajo y con nombre', () => {
  assert.equal(DEMO_RESULTS.length, 10);
  assert.equal(DEMO_RESULTS[0].score, 15000);
  const scores = DEMO_RESULTS.map((r) => r.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  assert.ok(DEMO_RESULTS.every((r) => r.name && r.demo));
  assert.equal(rk(DEMO_RESULTS)[0].name, DEMO_RESULTS[0].name);
});
