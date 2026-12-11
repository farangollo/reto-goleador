import test from 'node:test';
import assert from 'node:assert/strict';
import players from '../data/goles200.json' with { type: 'json' };
import {
  SIN_PASARSE_TARGET, SIN_PASARSE_WIN_MIN,
  createSinPasarse, sign, stand, total, finalScore, isFinished, isWon, currentCard,
} from './sinPasarse.js';

test('createSinPasarse es reproducible por semilla', () => {
  const a = createSinPasarse({ players, seed: 10 });
  const b = createSinPasarse({ players, seed: 10 });
  assert.equal(a.deck[0].id, b.deck[0].id);
  assert.equal(total(a), 0);
  assert.equal(isFinished(a), false);
});

test('stand antes de fichar falla; fichar y plantarse en rango gana', () => {
  let state = createSinPasarse({ players, seed: 5 });
  assert.throws(() => stand(state), /al menos un jugador/);

  while (!isFinished(state) && total(state) < SIN_PASARSE_WIN_MIN) {
    const next = sign(state);
    if (next.busted) break;
    state = next;
  }
  if (!state.busted) {
    state = stand(state);
    assert.equal(isFinished(state), true);
    assert.equal(isWon(state), total(state) >= SIN_PASARSE_WIN_MIN && total(state) <= SIN_PASARSE_TARGET);
    assert.equal(finalScore(state), total(state));
  }
});

test('pasarse de la meta termina en derrota con 0 puntos', () => {
  let state = createSinPasarse({ players, seed: 99, target: 500 });
  while (!isFinished(state)) {
    state = sign(state);
  }
  assert.equal(state.busted, true);
  assert.equal(isWon(state), false);
  assert.equal(finalScore(state), 0);
  assert.equal(currentCard(state), null);
  assert.throws(() => sign(state), /terminó/);
});
