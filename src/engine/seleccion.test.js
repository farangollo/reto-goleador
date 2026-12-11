import test from 'node:test';
import assert from 'node:assert/strict';
import rawPlayers from '../data/seleccion.json' with { type: 'json' };
import {
  SELECCION_SLOTS, buildSeleccionPool, createSeleccion,
  currentCard, place, placedCount, correctCount, isLost, isWon, isFinished,
} from './seleccion.js';

const pool = buildSeleccionPool(rawPlayers);

test('buildSeleccionPool filtra jugadores con goles en selección, conserva bandera y no repite cifra', () => {
  assert.equal(pool.length, 74);
  const ids = new Set();
  const goals = new Set();
  for (const p of pool) {
    assert.ok(p.id && p.name);
    assert.ok(!ids.has(p.id));
    ids.add(p.id);
    assert.ok(Number.isFinite(p.goals) && p.goals > 0);
    assert.ok(!goals.has(p.goals), `cifra repetida: ${p.goals}`);
    goals.add(p.goals);
    assert.equal(typeof p.flag, 'string');
  }
});

test('createSeleccion es reproducible por semilla y reparte 10 jugadores distintos', () => {
  const a = createSeleccion({ players: pool, seed: 42 });
  const b = createSeleccion({ players: pool, seed: 42 });
  assert.deepEqual(a.deck, b.deck);
  assert.equal(a.deck.length, SELECCION_SLOTS);
  assert.equal(new Set(a.deck.map((p) => p.id)).size, SELECCION_SLOTS);
  assert.equal(isFinished(a), false);
  assert.equal(currentCard(a).id, a.deck[0].id);
});

test('colocar los 10 jugadores en orden descendente de goles gana el reto', () => {
  const sample = Array.from({ length: 10 }, (_, i) => ({
    id: `p-${i}`, name: `Jugador ${i}`, flag: '🇪🇸', goals: (i + 1) * 10,
  }));
  let state = createSeleccion({ players: sample, seed: 7 });

  // Calculamos el puesto correcto (0 = más goles, 9 = menos) dentro de los 10 del mazo.
  const sorted = [...state.deck].sort((a, b) => b.goals - a.goals);
  for (let t = 0; t < SELECCION_SLOTS; t += 1) {
    const card = currentCard(state);
    const slot = sorted.findIndex((p) => p.id === card.id);
    state = place(state, slot);
  }

  assert.equal(placedCount(state), 10);
  assert.equal(correctCount(state), 10);
  assert.equal(isWon(state), true);
  assert.equal(isLost(state), false);
  assert.equal(isFinished(state), true);
  assert.equal(currentCard(state), null);
});

test('colocar un jugador con menos goles por encima de otro con más termina en derrota inmediata', () => {
  const fixed = [
    { id: 'a', name: 'A', flag: '🇦🇷', goals: 50 },
    { id: 'b', name: 'B', flag: '🇧🇷', goals: 80 },
    ...pool.slice(0, 8),
  ];
  let state = {
    seed: 1,
    target: SELECCION_SLOTS,
    deck: fixed,
    turn: 0,
    placements: Array(SELECCION_SLOTS).fill(null),
    failed: null,
  };

  // Coloca A (50) en el puesto #5 (índice 4) y luego B (80) en el puesto #7 (índice 6): 50 < 80 arriba -> derrota.
  state = place(state, 4);
  assert.equal(isFinished(state), false);

  state = place(state, 6);
  assert.equal(isLost(state), true);
  assert.equal(isWon(state), false);
  assert.equal(isFinished(state), true);
  assert.equal(correctCount(state), 1);
  assert.equal(state.failed.slotIndex, 6);
  assert.equal(state.failed.conflictIndex, 4);
  assert.throws(() => place(state, 0), /terminó/);
});

test('empates de goles en casillas adyacentes son válidos', () => {
  const fixed = Array.from({ length: 10 }, (_, i) => ({
    id: `t-${i}`, name: `T${i}`, flag: '🇫🇷', goals: 25,
  }));
  let state = {
    seed: 1,
    target: SELECCION_SLOTS,
    deck: fixed,
    turn: 0,
    placements: Array(SELECCION_SLOTS).fill(null),
    failed: null,
  };
  for (let i = 0; i < 10; i += 1) {
    state = place(state, i);
  }
  assert.equal(isWon(state), true);
  assert.equal(isLost(state), false);
});

test('place es inmutable y valida casillas ocupadas o fuera de rango', () => {
  const state = createSeleccion({ players: pool, seed: 99 });
  const next = place(state, 0);
  assert.equal(placedCount(state), 0);
  assert.equal(placedCount(next), 1);
  assert.throws(() => place(next, 0), /ocupada/);
  assert.throws(() => place(next, -1), /inválida/);
  assert.throws(() => place(next, 10), /inválida/);
});
