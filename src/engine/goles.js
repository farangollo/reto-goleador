import { makeSlotGame } from './slotGame.js';

// Reto de Goles: 10 jugadores al azar, 10 casillas (×1 … ×10) y 3 descartes. Meta: 30.000 goles.
export const GOLES_TARGET = 30000;
export const GOLES_SLOTS = 10;
export const MAX_DISCARDS = 3;
export const GOLES_DECK = GOLES_SLOTS + MAX_DISCARDS;

export const golesGame = makeSlotGame({
  multipliers: Array.from({ length: GOLES_SLOTS }, (_, i) => i + 1),
  maxDiscards: MAX_DISCARDS,
  target: GOLES_TARGET,
});

export const createGoles = (opts) => golesGame.create(opts);
export const {
  multiplier, isFinished, currentCard, total, isWon, freeSlots, place, canDiscard, discard,
} = golesGame;
