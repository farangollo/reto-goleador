import { createRng, shuffle } from './rng.js';

export const MAYOR_MENOR_CATEGORIES = [
  { key: 'carrera', label: 'Goles totales' },
  { key: 'champions', label: 'Champions League' },
  { key: 'seleccion', label: 'Selección' },
  { key: 'mundiales', label: 'Mundiales' },
  { key: 'faltas', label: 'Faltas' },
  { key: 'penaltis', label: 'Penaltis' },
  { key: 'cabeza', label: 'Cabeza' },
];

export const statOf = (player, key) => player?.stats?.[key] ?? 0;

function pickRound(pool, rng, prevLeft = null) {
  const cats = shuffle(MAYOR_MENOR_CATEGORIES, rng);
  for (const cat of cats) {
    const valid = pool.filter((p) => p.id !== prevLeft?.id && statOf(p, cat.key) > 0);
    if (valid.length >= 2 || (prevLeft && valid.length >= 1)) {
      const left = prevLeft ?? valid[Math.floor(rng() * valid.length)];
      const candidates = pool.filter((p) => p.id !== left.id && (statOf(left, cat.key) > 0 || statOf(p, cat.key) > 0));
      if (candidates.length > 0) {
        const right = candidates[Math.floor(rng() * candidates.length)];
        return { left, right, category: cat };
      }
    }
  }
  const [a, b] = shuffle(pool, rng);
  return { left: prevLeft ?? a, right: b, category: MAYOR_MENOR_CATEGORIES[0] };
}

export function createMayorMenor({ players, seed = Date.now() }) {
  if (players.length < 2) throw new Error('Hacen falta al menos 2 jugadores');
  const rng = createRng(seed);
  const round = pickRound(players, rng);
  return {
    seed,
    players,
    roundIndex: 0,
    left: round.left,
    right: round.right,
    category: round.category,
    streak: 0,
    lost: false,
    lastResult: null, // { left, right, category, choice, correct }
    _rngState: rng,
  };
}

export const isFinished = (s) => s.lost;
export const isWon = (s) => s.lost && s.streak >= 5;

export function guess(s, choice) {
  if (s.lost) throw new Error('La partida ya terminó');
  if (choice !== 'higher' && choice !== 'lower') throw new Error('Elección inválida');

  const leftVal = statOf(s.left, s.category.key);
  const rightVal = statOf(s.right, s.category.key);
  const correct = choice === 'higher' ? rightVal >= leftVal : rightVal <= leftVal;
  const lastResult = {
    left: s.left,
    right: s.right,
    category: s.category,
    leftVal,
    rightVal,
    choice,
    correct,
  };

  if (!correct) {
    return { ...s, lost: true, lastResult };
  }

  const nextRound = pickRound(s.players, s._rngState, s.right);
  return {
    ...s,
    roundIndex: s.roundIndex + 1,
    streak: s.streak + 1,
    left: nextRound.left,
    right: nextRound.right,
    category: nextRound.category,
    lastResult,
  };
}
