import { createRng, shuffle } from './rng.js';

// Reto Clásico: Barcelona (tú) vs Real Madrid, sin multiplicadores.
// Primero juegas tus 5 jugadores: los fichas o los descartas (1 descarte en total). Después se
// desvelan, uno a uno, los 5 del Madrid, totalmente al azar y sin descarte. Cada club suma los
// goles de sus 5 jugadores: ganas si el tuyo suma más.
export const CLUBS = ['madrid', 'barca'];
export const CLUB_NAMES = { madrid: 'Real Madrid', barca: 'FC Barcelona' };
export const PER_CLUB = 5; // jugadores por club
export const MAX_DISCARDS = 1; // solo del equipo elegido
export const MY_QUEUE = PER_CLUB + MAX_DISCARDS; // cartas que pueden salir de tu club

// Bolsa de cada club (las listas llegan ordenadas de más a menos goles):
// - Barça (tú): sus 40 mejores y sus 10 peores de la lista de 100.
// - Madrid (rival): sus 30 mejores y sus 5 peores.
export const POOLS = {
  barca: { top: 40, bottom: 10 },
  madrid: { top: 30, bottom: 5 },
};
export const buildPool = (list, { top, bottom }) => [...list.slice(0, top), ...(bottom ? list.slice(list.length - bottom) : [])];
export const buildPools = (data) => ({
  madrid: buildPool(data.madrid, POOLS.madrid),
  barca: buildPool(data.barca, POOLS.barca),
});

export const rivalOf = (club) => (club === 'madrid' ? 'barca' : 'madrid');

// players: { madrid: [...], barca: [...] }
export function createClasico({ players, side, seed = Date.now() }) {
  if (!CLUBS.includes(side)) throw new Error(`Equipo desconocido: ${side}`);
  const rival = rivalOf(side);
  if (players[side]?.length < MY_QUEUE || players[rival]?.length < PER_CLUB) throw new Error('Faltan jugadores');
  const rng = createRng(seed);
  const queues = {
    [side]: shuffle(players[side], rng).slice(0, MY_QUEUE),
    [rival]: shuffle(players[rival], rng).slice(0, PER_CLUB),
  };
  return {
    seed, side, queues,
    // club de cada turno: primero tus 5, luego los 5 del rival
    order: Array.from({ length: PER_CLUB * 2 }, (_, i) => (i < PER_CLUB ? side : rival)),
    used: { madrid: 0, barca: 0 }, // cartas ya vistas de cada club (fichadas o descartadas)
    step: 0, // jugadores ya fichados
    discards: MAX_DISCARDS,
    squads: { madrid: [], barca: [] }, // jugadores fichados por club
  };
}

export const isFinished = (s) => s.step >= s.order.length;
export const currentClub = (s) => (isFinished(s) ? null : s.order[s.step]);
export const currentCard = (s) => (isFinished(s) ? null : s.queues[currentClub(s)][s.used[currentClub(s)]]);
// ¿le toca decidir al jugador? (si no, es el turno del rival, que entra solo)
export const isMyTurn = (s) => !isFinished(s) && currentClub(s) === s.side;

export function totals(s) {
  const sum = (list) => list.reduce((acc, p) => acc + p.goals, 0);
  return { madrid: sum(s.squads.madrid), barca: sum(s.squads.barca) };
}
export const myTotal = (s) => totals(s)[s.side];
export const rivalTotal = (s) => totals(s)[rivalOf(s.side)];
export const isWon = (s) => isFinished(s) && myTotal(s) > rivalTotal(s);
export const isDraw = (s) => isFinished(s) && myTotal(s) === rivalTotal(s);

// Ficha la carta actual para su club (la de tu club por decisión tuya, la del rival automáticamente).
export function sign(s) {
  const card = currentCard(s);
  if (!card) throw new Error('La partida ya terminó');
  const club = currentClub(s);
  return {
    ...s,
    squads: { ...s.squads, [club]: [...s.squads[club], card] },
    used: { ...s.used, [club]: s.used[club] + 1 },
    step: s.step + 1,
  };
}

// Descartar solo vale para jugadores de tu equipo y pasa al siguiente jugador de tu club.
export const canDiscard = (s) => isMyTurn(s) && s.discards > 0;

export function discard(s) {
  if (!canDiscard(s)) throw new Error('No se puede descartar');
  return { ...s, discards: s.discards - 1, used: { ...s.used, [s.side]: s.used[s.side] + 1 } };
}
