import { createRng, shuffle } from './rng.js';

// Motor genérico de retos "colocar jugadores en casillas con multiplicador":
// salen jugadores al azar, cada uno se coloca en una casilla libre (puntos = goles × multiplicador)
// y se pueden descartar algunos. Se usa en el Reto de Goles y en el Reto del Millón.
export function makeSlotGame({ multipliers, maxDiscards, target }) {
  const slots = multipliers.length;
  const deckSize = slots + maxDiscards; // jugadores que pueden llegar a salir

  function create({ players, seed = Date.now(), goal = target }) {
    if (players.length < deckSize) throw new Error(`Hacen falta al menos ${deckSize} jugadores`);
    return {
      seed, target: goal,
      deck: shuffle(players, createRng(seed)).slice(0, deckSize),
      turn: 0, // índice de la carta actual
      discards: maxDiscards, // descartes que quedan
      placements: Array(slots).fill(null), // { player, points } por casilla
    };
  }
  const multiplier = (i) => multipliers[i];
  const isFinished = (s) => s.placements.every(Boolean);
  const currentCard = (s) => (isFinished(s) ? null : s.deck[s.turn]);
  const total = (s) => s.placements.reduce((sum, p) => sum + (p ? p.points : 0), 0);
  const isWon = (s) => isFinished(s) && total(s) >= s.target;
  const freeSlots = (s) => s.placements.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);

  function place(s, slotIndex) {
    const card = currentCard(s);
    if (!card) throw new Error('La partida ya terminó');
    if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= slots) throw new Error('Casilla inválida');
    if (s.placements[slotIndex]) throw new Error('Casilla ocupada');
    const placements = s.placements.slice();
    placements[slotIndex] = { player: card, points: card.goals * multipliers[slotIndex] };
    return { ...s, placements, turn: s.turn + 1 };
  }
  const canDiscard = (s) => !isFinished(s) && s.discards > 0;
  function discard(s) {
    if (!canDiscard(s)) throw new Error('No quedan descartes');
    return { ...s, discards: s.discards - 1, turn: s.turn + 1 };
  }

  return {
    multipliers, slots, maxDiscards, deckSize, target,
    create, multiplier, isFinished, currentCard, total, isWon, freeSlots, place, canDiscard, discard,
  };
}
