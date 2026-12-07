import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SLOTS } from './slots.js';

const players = JSON.parse(readFileSync(new URL('../data/players.json', import.meta.url)));

test('todos los jugadores tienen id único y nombre', () => {
  assert.equal(new Set(players.map((p) => p.id)).size, players.length);
  assert.ok(players.every((p) => p.id && p.name));
});

test('cada jugador tiene todas las estadísticas de las casillas como números válidos', () => {
  const keys = [...new Set([...SLOTS.map((s) => s.stat), 'carrera'])];
  for (const p of players) {
    for (const k of keys) {
      assert.ok(Number.isFinite(p.stats[k]) && p.stats[k] >= 0, `${p.name}: falta o es inválida "${k}"`);
    }
  }
});

test('Raúl está en los datos con sus cifras verificadas', () => {
  const raul = players.find((p) => p.id === 'raul-gonzalez');
  assert.ok(raul);
  assert.equal(raul.stats.laliga, 228);
  assert.equal(raul.stats.bundesliga, 40);
  assert.equal(raul.stats.seleccion, 44);
  assert.equal(raul.stats.champions, 71);
});
