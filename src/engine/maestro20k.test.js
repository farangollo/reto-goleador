import test from 'node:test';
import assert from 'node:assert/strict';
import maestroPlayers from '../data/maestro.json' with { type: 'json' };
import {
  TARGET_MAESTRO,
  MAESTRO_SLOTS,
  MAESTRO_SLOT_COUNT,
  createMaestroGame,
  currentCardMaestro,
  isFinishedMaestro,
  totalMaestro,
  isWonMaestro,
  placeMaestro,
} from './maestro20k.js';

test('la base maestra tiene 295 jugadores con todas las 18 estadísticas', () => {
  assert.equal(maestroPlayers.length, 295);
  for (const p of maestroPlayers) {
    for (const s of MAESTRO_SLOTS) {
      assert.equal(typeof p.stats[s.stat], 'number');
    }
  }
});

test('misma semilla produce el mismo mazo de 18 cartas únicas', () => {
  const a = createMaestroGame({ players: maestroPlayers, seed: 123 });
  const b = createMaestroGame({ players: maestroPlayers, seed: 123 });
  assert.equal(a.deck.length, MAESTRO_SLOT_COUNT);
  assert.equal(new Set(a.deck.map((p) => p.id)).size, MAESTRO_SLOT_COUNT);
  assert.deepEqual(a.deck.map((p) => p.id), b.deck.map((p) => p.id));
});

test('colocar puntúa correctamente y completar las 18 casillas termina la partida', () => {
  let g = createMaestroGame({ players: maestroPlayers, seed: 7 });
  const first = currentCardMaestro(g);
  g = placeMaestro(g, 0);
  assert.equal(g.placements[0].points, first.stats[MAESTRO_SLOTS[0].stat] * MAESTRO_SLOTS[0].multiplier);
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
