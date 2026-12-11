import test from 'node:test';
import assert from 'node:assert/strict';
import players from '../data/players.json' with { type: 'json' };
import { createMayorMenor, guess, statOf, isFinished } from './mayorMenor.js';

test('createMayorMenor es reproducible por semilla y elige 2 jugadores distintos', () => {
  const a = createMayorMenor({ players, seed: 123 });
  const b = createMayorMenor({ players, seed: 123 });
  assert.equal(a.left.id, b.left.id);
  assert.equal(a.right.id, b.right.id);
  assert.equal(a.category.key, b.category.key);
  assert.notEqual(a.left.id, a.right.id);
  assert.equal(isFinished(a), false);
});

test('acertar suma 1 a la racha y pasa el retador a la izquierda', () => {
  let state = createMayorMenor({ players, seed: 42 });
  const leftVal = statOf(state.left, state.category.key);
  const rightVal = statOf(state.right, state.category.key);
  const rightChoice = rightVal >= leftVal ? 'higher' : 'lower';
  const prevRightId = state.right.id;

  state = guess(state, rightChoice);
  assert.equal(state.streak, 1);
  assert.equal(isFinished(state), false);
  assert.equal(state.left.id, prevRightId);
  assert.equal(state.lastResult.correct, true);
});

test('fallar termina la partida inmediatamente manteniendo la racha', () => {
  let state = createMayorMenor({ players, seed: 77 });
  const leftVal = statOf(state.left, state.category.key);
  const rightVal = statOf(state.right, state.category.key);
  if (leftVal === rightVal) {
    // Buscamos una semilla sin empate para probar fallo determinista.
    state = createMayorMenor({ players, seed: 78 });
  }
  const lv = statOf(state.left, state.category.key);
  const rv = statOf(state.right, state.category.key);
  const wrongChoice = rv > lv ? 'lower' : 'higher';

  state = guess(state, wrongChoice);
  assert.equal(isFinished(state), true);
  assert.equal(state.streak, 0);
  assert.equal(state.lastResult.correct, false);
  assert.throws(() => guess(state, 'higher'), /terminó/);
});
