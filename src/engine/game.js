import { createRng } from './rng.js';
import { buildDeck } from './deck.js';
import { SLOTS, SLOT_COUNT, LEAGUE_IDS, WHEEL_MULTIPLIER, slotPoints } from './slots.js';

// Un único reto: llegar a 15.000 goles. El multiplicador de cada casilla
// (src/engine/slots.js) se calibra con `npm run calibrate` para que sea difícil
// pero alcanzable.
export const LEVELS = {
  goles15000: { id: 'goles15000', label: 'Reto 15.000', target: 15000 },
};
export const DEFAULT_LEVEL = 'goles15000';

export function createGame({ players, level = DEFAULT_LEVEL, seed = Date.now() }) {
  const cfg = LEVELS[level];
  if (!cfg) throw new Error(`Nivel desconocido: ${level}`);
  if (players.length < SLOT_COUNT) {
    throw new Error(`Hacen falta al menos ${SLOT_COUNT} jugadores`);
  }
  const rng = createRng(seed);
  const deck = buildDeck(players, rng);
  const league = LEAGUE_IDS[Math.floor(rng() * LEAGUE_IDS.length)]; // resultado de la ruleta
  return {
    league,
    level,
    target: cfg.target,
    seed,
    deck, // orden de las cartas que irán saliendo
    turn: 0, // índice de la carta actual
    placements: Array(SLOT_COUNT).fill(null), // { player, points } por casilla
  };
}

// Multiplicador efectivo de una casilla: la de la liga de la ruleta vale ×WHEEL_MULTIPLIER.
export function multiplierFor(state, slotIndex) {
  const slot = SLOTS[slotIndex];
  return slot.id === state.league ? WHEEL_MULTIPLIER : slot.multiplier;
}

export function currentCard(state) {
  return state.turn < state.deck.length ? state.deck[state.turn] : null;
}

export function total(state) {
  return state.placements.reduce((sum, p) => sum + (p ? p.points : 0), 0);
}

export function isFinished(state) {
  return state.turn >= state.deck.length;
}

export function isWon(state) {
  return isFinished(state) && total(state) >= state.target;
}

export function freeSlots(state) {
  return state.placements
    .map((p, i) => (p ? -1 : i))
    .filter((i) => i >= 0);
}

// Devuelve un estado nuevo (inmutable). Lanza error si la jugada no es válida.
export function place(state, slotIndex) {
  const card = currentCard(state);
  if (!card) throw new Error('La partida ya terminó');
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= SLOT_COUNT) {
    throw new Error('Casilla inválida');
  }
  if (state.placements[slotIndex]) throw new Error('Casilla ocupada');
  const placements = state.placements.slice();
  placements[slotIndex] = {
    player: card,
    points: slotPoints(SLOTS[slotIndex], card, multiplierFor(state, slotIndex)),
  };
  return { ...state, placements, turn: state.turn + 1 };
}

// Mejor casilla libre para la carta actual si solo importara el presente.
export function greedyChoice(state) {
  const card = currentCard(state);
  let best = -1;
  let bestPts = -1;
  for (const i of freeSlots(state)) {
    const pts = slotPoints(SLOTS[i], card, multiplierFor(state, i));
    if (pts > bestPts) {
      bestPts = pts;
      best = i;
    }
  }
  return best;
}
