import test from 'node:test';
import assert from 'node:assert/strict';
import players from '../data/players.json' with { type: 'json' };
import { createTrio, pick, statOf, isFinished } from './trio.js';

test('createTrio genera 3 jugadores distintos con ganador único en la categoría', () => {
  const s = createTrio({ players, seed: 15 });
  assert.equal(s.options.length, 3);
  assert.equal(new Set(s.options.map((p) => p.id)).size, 3);
  const vals = s.options.map((p) => statOf(p, s.category.key));
  const max = Math.max(...vals);
  assert.equal(vals.filter((v) => v === max).length, 1);
  assert.equal(s.winnerIndex, vals.indexOf(max));
});

test('elegir al ganador suma racha y elegir a otro termina la partida', () => {
  let s = createTrio({ players, seed: 22 });
  s = pick(s, s.winnerIndex);
  assert.equal(s.streak, 1);
  assert.equal(isFinished(s), false);
  assert.equal(s.lastResult.correct, true);

  const wrong = (s.winnerIndex + 1) % 3;
  s = pick(s, wrong);
  assert.equal(isFinished(s), true);
  assert.equal(s.streak, 1);
  assert.equal(s.lastResult.correct, false);
  assert.throws(() => pick(s, 0), /terminó/);
});
