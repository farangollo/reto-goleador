import { createRng, shuffle } from './rng.js';
import { LEAGUE_IDS, WHEEL_MULTIPLIER } from './slots.js';

export const TARGET_MAESTRO = 20000;

// 18 casillas con todas las estadísticas numéricas de la base maestra excepto olímpicos.
// Multiplicadores calibrados sobre los 90 especialistas + ruleta de 2 ligas ×5
// para que llegar a 20.000 goles sea muy difícil (~1,2% de victorias en simulación).
export const MAESTRO_SLOTS = [
  { id: 'champions', label: 'Champions', stat: 'champions', multiplier: 10 },
  { id: 'premier', label: 'Premier', stat: 'premier', multiplier: 3 },
  { id: 'laliga', label: 'LaLiga', stat: 'laliga', multiplier: 3 },
  { id: 'seriea', label: 'Serie A', stat: 'seriea', multiplier: 3 },
  { id: 'bundesliga', label: 'Bundesliga', stat: 'bundesliga', multiplier: 3 },
  { id: 'ligue1', label: 'Ligue 1', stat: 'ligue1', multiplier: 3 },
  { id: 'eredivisie', label: 'Eredivisie', stat: 'eredivisie', multiplier: 3 },
  { id: 'seleccion', label: 'Selección', stat: 'seleccion', multiplier: 12 },
  { id: 'america', label: 'América', stat: 'america', multiplier: 3 },
  { id: 'carrera', label: 'Carrera', stat: 'carrera', multiplier: 3 },
  { id: 'faltas', label: 'Faltas', stat: 'faltas', multiplier: 20 },
  { id: 'penaltis', label: 'Penaltis', stat: 'penaltis', multiplier: 12 },
  { id: 'cabeza', label: 'Cabeza', stat: 'cabeza', multiplier: 12 },
  { id: 'mundiales', label: 'Mundiales', stat: 'mundiales', multiplier: 100 },
  { id: 'finalChampions', label: 'Final Champions', stat: 'finalChampions', multiplier: 350 },
  { id: 'finalLibertadores', label: 'Final Libertadores', stat: 'finalLibertadores', multiplier: 500 },
  { id: 'finalMundial', label: 'Final Mundial', stat: 'finalMundial', multiplier: 700 },
  { id: 'tarjetasRojas', label: 'Tarjetas Rojas', stat: 'tarjetasRojas', multiplier: 80 },
];

export const MAESTRO_SLOT_COUNT = MAESTRO_SLOTS.length;

export function createMaestroGame({ players, seed = Date.now() }) {
  if (players.length < MAESTRO_SLOT_COUNT) {
    throw new Error(`Hacen falta al menos ${MAESTRO_SLOT_COUNT} jugadores`);
  }
  const rng = createRng(seed);
  const deck = shuffle(players, rng).slice(0, MAESTRO_SLOT_COUNT);
  const leagues = shuffle(LEAGUE_IDS, rng).slice(0, 2);
  return {
    target: TARGET_MAESTRO,
    seed,
    leagues,
    deck,
    turn: 0,
    placements: Array(MAESTRO_SLOT_COUNT).fill(null),
  };
}

export function multiplierForMaestro(state, slotIndex) {
  const slot = MAESTRO_SLOTS[slotIndex];
  return state.leagues?.includes(slot.id) ? WHEEL_MULTIPLIER : slot.multiplier;
}

export function currentCardMaestro(state) {
  return state.deck[state.turn] ?? null;
}

export function isFinishedMaestro(state) {
  return state.turn >= state.deck.length;
}

export function totalMaestro(state) {
  return state.placements.reduce((sum, p) => sum + (p ? p.points : 0), 0);
}

export function isWonMaestro(state) {
  return isFinishedMaestro(state) && totalMaestro(state) >= state.target;
}

export function maestroSlotPoints(slot, player, multiplier = slot.multiplier) {
  return Math.round((player.stats[slot.stat] || 0) * multiplier);
}

export function placeMaestro(state, slotIndex) {
  if (isFinishedMaestro(state)) throw new Error('La partida ya terminó');
  if (slotIndex < 0 || slotIndex >= MAESTRO_SLOT_COUNT) throw new Error('Casilla inválida');
  if (state.placements[slotIndex] !== null) throw new Error('Casilla ocupada');

  const card = currentCardMaestro(state);
  const points = maestroSlotPoints(MAESTRO_SLOTS[slotIndex], card, multiplierForMaestro(state, slotIndex));
  const placements = state.placements.slice();
  placements[slotIndex] = { player: card, points };

  return {
    ...state,
    turn: state.turn + 1,
    placements,
  };
}
