// Casillas del reto de 15.000 goles, con los multiplicadores del juego original
// (sin la ruleta de liga inicial). Cada casilla puntúa con SU PROPIA estadística:
// puntos = estadística × multiplicador. "Carrera" aparece dos veces (×1 y ×3).
export const SLOTS = [
  { id: 'champions', label: 'Champions', stat: 'champions', multiplier: 10 },
  { id: 'premier', label: 'Premier', stat: 'premier', multiplier: 1 },
  { id: 'laliga', label: 'LaLiga', stat: 'laliga', multiplier: 1 },
  { id: 'seriea', label: 'Serie A', stat: 'seriea', multiplier: 1 },
  { id: 'bundesliga', label: 'Bundesliga', stat: 'bundesliga', multiplier: 1 },
  { id: 'ligue1', label: 'Ligue 1', stat: 'ligue1', multiplier: 1 },
  { id: 'eredivisie', label: 'Eredivisie', stat: 'eredivisie', multiplier: 1 },
  { id: 'seleccion', label: 'Selección', stat: 'seleccion', multiplier: 10 },
  { id: 'america', label: 'América', stat: 'america', multiplier: 4 },
  { id: 'carrera1', label: 'Carrera', stat: 'carrera', multiplier: 1 },
  { id: 'carrera3', label: 'Carrera', stat: 'carrera', multiplier: 3 },
  { id: 'cabeza', label: 'Cabeza', stat: 'cabeza', multiplier: 10 },
  { id: 'olimpicos', label: 'Goles olímpicos', stat: 'olimpicos', multiplier: 500 },
  { id: 'mundiales', label: 'Mundiales', stat: 'mundiales', multiplier: 100 },
  { id: 'finalChampions', label: 'Final Champions', stat: 'finalChampions', multiplier: 300 },
  { id: 'finalLibertadores', label: 'Final Libertadores', stat: 'finalLibertadores', multiplier: 500 },
  { id: 'finalMundial', label: 'Final Mundial', stat: 'finalMundial', multiplier: 1000 },
];

export const SLOT_COUNT = SLOTS.length;

// Ruleta de inicio: elige una de estas ligas y su casilla pasa a valer WHEEL_MULTIPLIER
// en lugar de su multiplicador normal (×1).
export const LEAGUE_IDS = ['premier', 'laliga', 'seriea', 'bundesliga', 'ligue1', 'eredivisie'];
export const WHEEL_MULTIPLIER = 5;

export function slotPoints(slot, player, multiplier = slot.multiplier) {
  return Math.round(player.stats[slot.stat] * multiplier);
}
