import { createRng, shuffle } from './rng.js';

export const TRIO_CATEGORIES = [
  { key: 'champions', label: 'Champions League' },
  { key: 'seleccion', label: 'Selección' },
  { key: 'mundiales', label: 'Mundiales' },
  { key: 'faltas', label: 'Faltas' },
  { key: 'penaltis', label: 'Penaltis' },
  { key: 'cabeza', label: 'Cabeza' },
];

export const statOf = (player, key) => player?.stats?.[key] ?? 0;

function pickTrioRound(pool, rng) {
  const cats = shuffle(TRIO_CATEGORIES, rng);
  for (const cat of cats) {
    const candidates = shuffle(pool, rng);
    for (let i = 0; i + 2 < candidates.length; i += 1) {
      const trio = [candidates[i], candidates[i + 1], candidates[i + 2]];
      const vals = trio.map((p) => statOf(p, cat.key));
      const max = Math.max(...vals);
      if (max > 0 && vals.filter((v) => v === max).length === 1) {
        return { options: trio, category: cat, winnerIndex: vals.indexOf(max) };
      }
    }
  }
  const trio = shuffle(pool, rng).slice(0, 3);
  const vals = trio.map((p) => statOf(p, 'carrera'));
  return { options: trio, category: { key: 'carrera', label: 'Goles totales' }, winnerIndex: vals.indexOf(Math.max(...vals)) };
}

export function createTrio({ players, seed = Date.now() }) {
  if (players.length < 3) throw new Error('Hacen falta al menos 3 jugadores');
  const rng = createRng(seed);
  const round = pickTrioRound(players, rng);
  return {
    seed,
    players,
    roundIndex: 0,
    options: round.options,
    category: round.category,
    winnerIndex: round.winnerIndex,
    streak: 0,
    lost: false,
    lastResult: null,
    _rngState: rng,
  };
}

export const isFinished = (s) => s.lost;
export const isWon = (s) => s.lost && s.streak >= 5;

export function pick(s, index) {
  if (s.lost) throw new Error('La partida ya terminó');
  if (!Number.isInteger(index) || index < 0 || index >= s.options.length) {
    throw new Error('Opción inválida');
  }
  const correct = index === s.winnerIndex;
  const lastResult = {
    options: s.options,
    category: s.category,
    pickedIndex: index,
    winnerIndex: s.winnerIndex,
    correct,
  };
  if (!correct) {
    return { ...s, lost: true, lastResult };
  }
  const next = pickTrioRound(s.players, s._rngState);
  return {
    ...s,
    roundIndex: s.roundIndex + 1,
    streak: s.streak + 1,
    options: next.options,
    category: next.category,
    winnerIndex: next.winnerIndex,
    lastResult,
  };
}
