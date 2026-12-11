import { createRng, shuffle } from './rng.js';

export const SELECCION_SLOTS = 10;

// Extrae jugadores válidos con goles en selección (> 0) desde seleccion.json o players.json,
// dejando como máximo un jugador por cada cifra de goles.
export function buildSeleccionPool(players) {
  const seenGoals = new Set();
  const pool = [];
  for (const p of players) {
    const goals = Number.isFinite(p?.goals) && !p?.stats ? p.goals : p?.stats?.seleccion;
    if (!Number.isFinite(goals) || goals <= 0 || seenGoals.has(goals)) continue;
    seenGoals.add(goals);
    pool.push({
      id: p.id,
      name: p.name,
      flag: p.flag ?? '',
      goals,
    });
  }
  return pool;
}

export function createSeleccion({ players, seed = Date.now() }) {
  if (players.length < SELECCION_SLOTS) {
    throw new Error(`Hacen falta al menos ${SELECCION_SLOTS} jugadores`);
  }
  return {
    seed,
    target: SELECCION_SLOTS,
    deck: shuffle(players, createRng(seed)).slice(0, SELECCION_SLOTS),
    turn: 0,
    placements: Array(SELECCION_SLOTS).fill(null), // índice 0 = puesto #1 (más goles), 9 = #10 (menos)
    failed: null, // { slotIndex, player, conflictIndex, conflictPlayer }
  };
}

export const placedCount = (s) => s.placements.filter(Boolean).length;
export const isLost = (s) => Boolean(s.failed);
export const isWon = (s) => !s.failed && placedCount(s) === SELECCION_SLOTS;
export const isFinished = (s) => isLost(s) || isWon(s);
export const currentCard = (s) => (isFinished(s) ? null : s.deck[s.turn]);
export const correctCount = (s) => (s.failed ? Math.max(0, placedCount(s) - 1) : placedCount(s));

// Busca si colocar `player` en `slotIndex` rompe el orden descendente (puesto #1 >= #2 >= ... >= #10).
// Devuelve el índice en conflicto o -1 si el orden es válido.
function findOrderConflict(placements, slotIndex, goals) {
  for (let i = slotIndex - 1; i >= 0; i -= 1) {
    if (placements[i] && placements[i].goals < goals) return i;
  }
  for (let j = slotIndex + 1; j < placements.length; j += 1) {
    if (placements[j] && placements[j].goals > goals) return j;
  }
  return -1;
}

export function place(s, slotIndex) {
  const card = currentCard(s);
  if (!card) throw new Error('La partida ya terminó');
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= SELECCION_SLOTS) {
    throw new Error('Casilla inválida');
  }
  if (s.placements[slotIndex]) throw new Error('Casilla ocupada');

  const placements = s.placements.slice();
  placements[slotIndex] = card;
  const conflictIndex = findOrderConflict(placements, slotIndex, card.goals);
  const failed = conflictIndex >= 0
    ? { slotIndex, player: card, conflictIndex, conflictPlayer: placements[conflictIndex] }
    : null;

  return {
    ...s,
    placements,
    turn: s.turn + 1,
    failed,
  };
}
