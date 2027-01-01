import test from 'node:test';
import assert from 'node:assert/strict';
import maestroPlayers from '../data/maestro.json' with { type: 'json' };
import { LEAGUE_IDS, WHEEL_MULTIPLIER } from './slots.js';
import {
  TARGET_MAESTRO,
  MAESTRO_SLOTS,
  MAESTRO_SLOT_COUNT,
  createMaestroGame,
  multiplierForMaestro,
  currentCardMaestro,
  isFinishedMaestro,
  totalMaestro,
  isWonMaestro,
  placeMaestro,
} from './maestro20k.js';

test('la base del reto tiene 90 jugadores con todas las 18 estadísticas', () => {
  assert.equal(maestroPlayers.length, 90);
  for (const p of maestroPlayers) {
    for (const s of MAESTRO_SLOTS) {
      assert.equal(typeof p.stats[s.stat], 'number');
    }
  }
});

test('misma semilla produce el mismo mazo de 18 cartas únicas y las mismas 2 ligas ×5', () => {
  const a = createMaestroGame({ players: maestroPlayers, seed: 123 });
  const b = createMaestroGame({ players: maestroPlayers, seed: 123 });
  assert.equal(a.deck.length, MAESTRO_SLOT_COUNT);
  assert.equal(new Set(a.deck.map((p) => p.id)).size, MAESTRO_SLOT_COUNT);
  assert.deepEqual(a.deck.map((p) => p.id), b.deck.map((p) => p.id));
  assert.equal(a.leagues.length, 2);
  assert.equal(new Set(a.leagues).size, 2);
  for (const l of a.leagues) assert.ok(LEAGUE_IDS.includes(l));
  assert.deepEqual(a.leagues, b.leagues);
});

test('solo las 2 ligas de la ruleta cambian a ×5', () => {
  const g = createMaestroGame({ players: maestroPlayers, seed: 42 });
  MAESTRO_SLOTS.forEach((s, i) => {
    const expected = g.leagues.includes(s.id) ? WHEEL_MULTIPLIER : s.multiplier;
    assert.equal(multiplierForMaestro(g, i), expected);
  });
});

test('colocar puntúa correctamente con el multiplicador efectivo y completar las 18 casillas termina la partida', () => {
  let g = createMaestroGame({ players: maestroPlayers, seed: 7 });
  const first = currentCardMaestro(g);
  const mult0 = multiplierForMaestro(g, 0);
  g = placeMaestro(g, 0);
  assert.equal(g.placements[0].points, first.stats[MAESTRO_SLOTS[0].stat] * mult0);
  assert.equal(g.turn, 1);

  for (let i = 1; i < MAESTRO_SLOT_COUNT; i++) {
    g = placeMaestro(g, i);
  }
  assert.equal(isFinishedMaestro(g), true);
  assert.equal(totalMaestro(g), g.placements.reduce((s, p) => s + p.points, 0));
  assert.equal(isWonMaestro(g), totalMaestro(g) >= TARGET_MAESTRO);
});

test('no permite ocupar una casilla ya usada ni fuera de rango', () => {
  let g = createMaestroGame({ players: maestroPlayers, seed: 9 });
  g = placeMaestro(g, 0);
  assert.throws(() => placeMaestro(g, 0), /ocupada/);
  assert.throws(() => placeMaestro(g, 99), /inválida/);
});
