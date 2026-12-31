import { parseResults, cleanName } from './engine/leaderboard.js';

// Cada reto guarda su clasificación en su propia clave.
export const KEYS = {
  goleador: 'reto-goleador-resultados-v1',
  goles: 'reto-goles-resultados-v1',
  clasico: 'reto-clasico-resultados-v1',
  millon: 'reto-millon-resultados-v1',
  seleccion: 'reto-seleccion-resultados-v1',
  mayor_menor: 'reto-mayor-menor-resultados-v1',
  sin_pasarse: 'reto-sin-pasarse-resultados-v1',
  trio: 'reto-trio-resultados-v1',
  maestro20k: 'reto-maestro-20k-resultados-v1',
};
const NAME_KEY = 'reto-goleador-jugador-v1';

// El almacenamiento puede no estar disponible (modo privado, cuota llena): nunca debe romper el juego.
export function loadResults(key = KEYS.goleador) {
  try { return parseResults(window.localStorage.getItem(key)); } catch { return []; }
}

export function saveResults(list, key = KEYS.goleador) {
  try { window.localStorage.setItem(key, JSON.stringify(list)); return true; } catch { return false; }
}

export function clearResults(key = KEYS.goleador) {
  try { window.localStorage.removeItem(key); } catch { /* sin almacenamiento */ }
}

export function loadName() {
  try { return cleanName(window.localStorage.getItem(NAME_KEY)); } catch { return ''; }
}

export function saveName(name) {
  try { window.localStorage.setItem(NAME_KEY, cleanName(name)); return true; } catch { return false; }
}
