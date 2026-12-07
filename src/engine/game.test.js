import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, place, total, isFinished, isWon, currentCard, greedyChoice, multiplierFor } from './game.js';
import { SLOT_COUNT, SLOTS, LEAGUE_IDS, WHEEL_MULTIPLIER } from './slots.js';
import { assignTiers, buildDeck, QUALITY_PLAN } from './deck.js';
import { createRng } from './rng.js';

const mkPlayers = (n) =>
  Array.from({ length: n }, (_, i) => ({
    id: `p${i}`,
    name: `Jugador ${i}`,
    stats: Object.fromEntries(
      SLOTS.map((s) => s.stat).map((k) => [k, i + 1]),
    ),
  }));

test('misma semilla produce el mismo orden de cartas', () => {
  const players = mkPlayers(30);
  const a = createGame({ players, seed: 42 });
  const b = createGame({ players, seed: 42 });
  assert.deepEqual(a.deck.map((p) => p.id), b.deck.map((p) => p.id));
});

test('el mazo tiene tantas cartas como casillas y sin repetidos', () => {
  const g = createGame({ players: mkPlayers(30), seed: 1 });
  assert.equal(g.deck.length, SLOT_COUNT);
  assert.equal(new Set(g.deck.map((p) => p.id)).size, SLOT_COUNT);
});

test('colocar puntúa con la estadística de la casilla y avanza el turno', () => {
  let g = createGame({ players: mkPlayers(30), seed: 3 });
  const card = currentCard(g);
  const mult = multiplierFor(g, 0);
  g = place(g, 0);
  assert.equal(g.placements[0].points, Math.round(card.stats[SLOTS[0].stat] * mult));
  assert.equal(g.turn, 1);
});

test('no se puede ocupar dos veces una casilla ni jugar fuera de rango', () => {
  let g = createGame({ players: mkPlayers(30), seed: 3 });
  g = place(g, 0);
  assert.throws(() => place(g, 0), /ocupada/);
  assert.throws(() => place(g, 99), /inválida/);
});

test('place es inmutable', () => {
  const g = createGame({ players: mkPlayers(30), seed: 3 });
  const before = JSON.stringify(g);
  place(g, 2);
  assert.equal(JSON.stringify(g), before);
});

test('la partida termina tras llenar el tablero y se evalúa la meta', () => {
  let g = createGame({ players: mkPlayers(30), seed: 5, level: 'goles15000' });
  while (!isFinished(g)) g = place(g, greedyChoice(g));
  assert.equal(g.placements.every(Boolean), true);
  assert.equal(isWon(g), total(g) >= g.target);
  assert.throws(() => place(g, 0), /terminó/);
});

test('se exige un número mínimo de jugadores y un nivel válido', () => {
  assert.throws(() => createGame({ players: mkPlayers(5) }), /al menos/);
  assert.throws(() => createGame({ players: mkPlayers(30), level: 'x' }), /desconocido/);
});

test('la ruleta elige siempre una liga y es reproducible con la semilla', () => {
  const players = mkPlayers(30);
  assert.equal(createGame({ players, seed: 9 }).league, createGame({ players, seed: 9 }).league);
  const seen = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const { league } = createGame({ players, seed });
    assert.ok(LEAGUE_IDS.includes(league));
    seen.add(league);
  }
  assert.equal(seen.size, LEAGUE_IDS.length, 'con muchas semillas salen todas las ligas');
});

test('solo la casilla de la liga de la ruleta cambia a ×5', () => {
  const g = createGame({ players: mkPlayers(30), seed: 4 });
  SLOTS.forEach((slot, i) => {
    const expected = slot.id === g.league ? WHEEL_MULTIPLIER : slot.multiplier;
    assert.equal(multiplierFor(g, i), expected);
  });
});

test('colocar en la liga de la ruleta puntúa con el multiplicador de la ruleta', () => {
  let g = createGame({ players: mkPlayers(30), seed: 4 });
  const idx = SLOTS.findIndex((s) => s.id === g.league);
  const card = currentCard(g);
  g = place(g, idx);
  assert.equal(g.placements[idx].points, Math.round(card.stats[SLOTS[idx].stat] * WHEEL_MULTIPLIER));
});

test('el plan de calidad tiene una carta por casilla', () => {
  assert.equal(QUALITY_PLAN.length, SLOT_COUNT);
});

test('los niveles se reparten por goles de carrera', () => {
  const tiers = assignTiers(mkPlayers(100));
  assert.equal(tiers.elite.length + tiers.strong.length + tiers.mid.length + tiers.low.length, 100);
  const min = (l) => Math.min(...l.map((p) => p.stats.carrera));
  assert.ok(min(tiers.elite) > min(tiers.strong));
  assert.ok(min(tiers.strong) > min(tiers.mid));
  assert.ok(min(tiers.mid) > min(tiers.low));
});

test('el mazo cumple el plan: 2 élite, 1 fuerte, 3 medios y 2 bajos como mínimo, sin repetidos', () => {
  const players = mkPlayers(100);
  const tiers = assignTiers(players);
  const of = (p) => Object.keys(tiers).find((t) => tiers[t].includes(p));
  for (let seed = 1; seed <= 100; seed++) {
    const deck = buildDeck(players, createRng(seed));
    assert.equal(deck.length, SLOT_COUNT);
    assert.equal(new Set(deck.map((p) => p.id)).size, SLOT_COUNT);
    const n = (t) => deck.filter((p) => of(p) === t).length;
    assert.ok(n('elite') >= 2 && n('strong') >= 1 && n('mid') >= 3 && n('low') >= 2);
  }
});

test('con pocos jugadores el mazo sigue siendo válido', () => {
  const deck = buildDeck(mkPlayers(SLOT_COUNT), createRng(1));
  assert.equal(new Set(deck.map((p) => p.id)).size, SLOT_COUNT);
});
