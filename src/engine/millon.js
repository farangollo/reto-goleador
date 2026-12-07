import { makeSlotGame } from './slotGame.js';

// Reto del Millón: 10 jugadores al azar de la lista de 200 goleadores, 10 casillas con
// multiplicadores 2×100, 3×150, 3×200, 1×250 y 1×300, y 1 descarte. Meta: 900.000 goles (nombre del reto: "El Millón").
export const MILLON_TARGET = 900000;
export const MILLON_MULTIPLIERS = [100, 100, 150, 150, 150, 200, 200, 200, 250, 300];
export const MILLON_DISCARDS = 1;

export const millonGame = makeSlotGame({
  multipliers: MILLON_MULTIPLIERS,
  maxDiscards: MILLON_DISCARDS,
  target: MILLON_TARGET,
});
