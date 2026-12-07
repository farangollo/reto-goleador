import { shuffle } from './rng.js';

// Plan de calidad del mazo del reto de 15.000 (17 cartas): garantiza algunas
// cartas fuertes en vez de un sorteo totalmente uniforme. "wild" = cualquier jugador.
export const QUALITY_PLAN = [
  'elite', 'elite', 'strong', 'mid', 'mid', 'mid', 'low', 'low',
  'wild', 'wild', 'wild', 'wild', 'wild', 'wild', 'wild', 'wild', 'wild',
];

// Reparto por goles de carrera (los datos no traen niveles): 12 % élite,
// 20 % fuerte, 38 % medio y el resto bajo.
const TIER_SHARE = { elite: 0.12, strong: 0.2, mid: 0.38 };

export function assignTiers(players) {
  const sorted = [...players].sort((a, b) => b.stats.carrera - a.stats.carrera);
  const n = sorted.length;
  const eliteEnd = Math.ceil(n * TIER_SHARE.elite);
  const strongEnd = eliteEnd + Math.ceil(n * TIER_SHARE.strong);
  const midEnd = strongEnd + Math.ceil(n * TIER_SHARE.mid);
  const tiers = { elite: [], strong: [], mid: [], low: [] };
  sorted.forEach((p, i) => {
    tiers[i < eliteEnd ? 'elite' : i < strongEnd ? 'strong' : i < midEnd ? 'mid' : 'low'].push(p);
  });
  return tiers;
}

// Construye el mazo siguiendo el plan; si un nivel se agota, usa cualquier jugador libre.
export function buildDeck(players, rng, plan = QUALITY_PLAN) {
  const tiers = assignTiers(players);
  const used = new Set();
  const pickFrom = (list) => {
    const free = list.filter((p) => !used.has(p.id));
    return free.length ? free[Math.floor(rng() * free.length)] : null;
  };
  const deck = [];
  // Primero los niveles concretos y al final los comodines, para que no les quiten candidatos.
  const ordered = [...plan.filter((t) => t !== 'wild'), ...plan.filter((t) => t === 'wild')];
  for (const tier of ordered) {
    const pick = (tier === 'wild' ? null : pickFrom(tiers[tier])) ?? pickFrom(players);
    used.add(pick.id);
    deck.push(pick);
  }
  return shuffle(deck, rng);
}
