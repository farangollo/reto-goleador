// Genera jugadores FICTICIOS de ejemplo. Sustituye src/data/players.sample.json por tus
// propios datos (mismo formato) cuando los tengas.
import { writeFileSync } from 'node:fs';
import { createRng } from '../src/engine/rng.js';

const rng = createRng(2026);
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const between = (lo, hi) => lo + rng() * (hi - lo);

const firstNames = ['Aldo','Bruno','Caio','Dario','Elian','Fabio','Gael','Hugo','Iker','Joel','Kian','Leo','Mateo','Nico','Omar','Pablo','Quim','Rafa','Saúl','Teo','Uri','Vico','Zeno'];
const lastNames = ['Arroyo','Bellido','Cárcamo','Dorado','Escobar','Fontán','Galiano','Herrera','Ibarra','Jaramillo','Lasso','Mendaña','Navarro','Ortuño','Palacios','Quiroga','Rentería','Sandoval','Tarifa','Uribe','Valcárcel','Zamudio'];

// Arquetipos: élite, fuerte, medio, bajo.
const tiers = [
  { name: 'elite', count: 8, carrera: [650, 900] },
  { name: 'fuerte', count: 14, carrera: [400, 640] },
  { name: 'medio', count: 18, carrera: [220, 390] },
  { name: 'bajo', count: 12, carrera: [90, 210] },
];

const used = new Set();
const players = [];
for (const tier of tiers) {
  for (let i = 0; i < tier.count; i++) {
    let name;
    do name = `${pick(firstNames)} ${pick(lastNames)}`;
    while (used.has(name));
    used.add(name);
    const carrera = Math.round(between(...tier.carrera));
    const r = (lo, hi) => Math.round(carrera * between(lo, hi));
    players.push({
      id: `p${String(players.length + 1).padStart(3, '0')}`,
      name,
      tier: tier.name,
      stats: {
        carrera,
        liga: r(0.45, 0.8),
        copa: r(0.08, 0.2),
        seleccion: r(0.1, 0.22),
        mundiales: Math.round(between(0, carrera / 40)),
        finales: Math.round(between(0, carrera / 70)),
        faltas: Math.round(between(0, carrera / 25)),
        penaltis: r(0.05, 0.18),
        cabeza: r(0.06, 0.2),
        derbis: r(0.04, 0.12),
        hattricks: Math.round(between(1, carrera / 30)),
        lejos: Math.round(between(1, carrera / 22)),
      },
    });
  }
}
writeFileSync(new URL('../src/data/players.sample.json', import.meta.url), JSON.stringify(players, null, 2) + '\n');
console.log(`Generados ${players.length} jugadores ficticios`);
