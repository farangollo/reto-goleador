import { createRng, shuffle } from './rng.js';

export const SIN_PASARSE_TARGET = 2500;
export const SIN_PASARSE_WIN_MIN = 2000;

export function createSinPasarse({ players, seed = Date.now(), target = SIN_PASARSE_TARGET }) {
  if (players.length < 10) throw new Error('Hacen falta al menos 10 jugadores');
  return {
    seed,
    target,
    deck: shuffle(players, createRng(seed)),
    turn: 0,
    signed: [], // jugadores fichados con sus goles revelados
    stood: false,
    busted: false,
  };
}

export const total = (s) => s.signed.reduce((sum, p) => sum + p.goals, 0);
export const isFinished = (s) => s.stood || s.busted || s.turn >= s.deck.length;
export const currentCard = (s) => (isFinished(s) ? null : s.deck[s.turn]);
export const isWon = (s) => !s.busted && total(s) >= SIN_PASARSE_WIN_MIN && total(s) <= s.target;
export const finalScore = (s) => (s.busted ? 0 : total(s));

export function sign(s) {
  const card = currentCard(s);
  if (!card) throw new Error('La partida ya terminó');
  const signed = [...s.signed, card];
  const nextTotal = total({ signed });
  const busted = nextTotal > s.target;
  return {
    ...s,
    signed,
    turn: s.turn + 1,
    busted,
  };
}

export function stand(s) {
  if (isFinished(s)) throw new Error('La partida ya terminó');
  if (s.signed.length === 0) throw new Error('Ficha al menos un jugador antes de plantarte');
  return { ...s, stood: true };
}
