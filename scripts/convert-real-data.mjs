// Convierte src/data/players.raw.json (estadísticas originales) al formato del
// motor: { id, name, stats: { carrera, champions, premier, ... , finales } }.
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)));
// players.raw.json sale de la web (npm run extract); extra-players.json son jugadores añadidos a mano.
const raw = [...read('players.raw.json'), ...read('extra-players.json')];
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const players = raw.map(({ name, flag, region, position, era, americaCompleta, stats: s }) => ({
  id: slug(name),
  name,
  flag,
  region,
  position,
  era,
  stats: {
    carrera: s.Carrera,
    champions: s.Champions,
    premier: s.Premier,
    laliga: s.LaLiga,
    seriea: s.SerieA,
    bundesliga: s.Bundesliga,
    ligue1: s.Ligue1,
    eredivisie: s.Eredivisie,
    seleccion: s.Selección,
    america: Math.max(s.América ?? 0, americaCompleta ?? 0),
    faltas: s.Faltas,
    penaltis: s.Penaltis,
    mundiales: s.Mundiales,
    finalChampions: s['Final Champions'],
    finalLibertadores: s['Final Libertadores'],
    finalMundial: s['Final Mundial'],
    cabeza: s.Cabeza,
    olimpicos: s.Olímpicos,
    tarjetasRojas: s['Tarjetas Rojas'] ?? 0,
  },
}));

const ids = new Set(players.map((p) => p.id));
if (ids.size !== players.length) throw new Error('Hay nombres que generan el mismo id');
writeFileSync(new URL('../src/data/players.json', import.meta.url), JSON.stringify(players, null, 2) + '\n');
console.log(`Convertidos ${players.length} jugadores`);
