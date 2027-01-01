import SoundToggle from './SoundToggle.jsx';
import { play } from './sound.js';

// Pantalla principal: elegir reto.
const RETOS = [
  {
    id: 'maestro20k', icon: '👑', title: 'Reto 20.000', target: '20.000',
    text: 'Reparte 18 jugadores de los 90 mejores especialistas en 18 categorías, con una ruleta inicial de 2 ligas ×5.',
    tags: ['18 casillas', 'Ruleta ×5 (2 ligas)', '90 jugadores', 'Muy difícil'],
  },
  {
    id: 'goleador', icon: '🎯', title: 'Reto Goleador', target: '15.000',
    text: 'Reparte jugadores en 17 casillas con multiplicadores y una ruleta de liga. Los goles se revelan al elegir.',
    tags: ['17 casillas', 'Ruleta', 'Muy difícil'],
  },
  {
    id: 'goles', icon: '⚽', title: 'Reto de Goles', target: '30.000',
    text: 'Te salen 10 jugadores al azar de una lista de 200 goleadores. Colócalos de ×1 a ×10 y descarta hasta 3.',
    tags: ['10 casillas ×1 a ×10', '3 descartes', '200 jugadores', 'Muy difícil'],
  },
  {
    id: 'clasico', icon: '🏆', title: 'El Clásico', target: 'Gana al Madrid',
    text: 'Tú juegas con el Barça contra el Madrid. Primero eliges a tus 5 goleadores: fichas o descartas (1 descarte). Después se desvelan los 5 del Madrid, al azar. Si el Barça suma más goles, ganas.',
    tags: ['Barça vs Madrid', '5 por equipo', '1 descarte', 'Madrid al azar'],
  },
  {
    id: 'millon', icon: '💎', title: 'El Millón', target: '900.000',
    text: 'Te salen 10 jugadores al azar de los 200 goleadores. Colócalos en casillas de ×100 a ×300 y usa tu único descarte con cabeza. Llegar a 900.000 es muy difícil.',
    tags: ['10 casillas ×100 a ×300', '1 descarte', 'Muy difícil'],
  },
  {
    id: 'seleccion', icon: '🌍', title: 'Ordenar Selección', target: '10 / 10', unit: 'en orden',
    text: 'Coloca 10 goleadores al azar del 1 (más goles con su selección) al 10 (menos) sin ver sus cifras. Si pones a alguien con menos goles por encima de otro con más, pierdes.',
    tags: ['10 puestos', 'Sin ver goles', 'Selección'],
  },
  {
    id: 'mayor_menor', icon: '⚖️', title: 'Mayor o Menor', target: '5+', unit: 'racha',
    text: '¿El nuevo jugador tiene más o menos goles que el anterior en la categoría indicada? Encadena aciertos seguidos: al primer fallo termina la racha.',
    tags: ['Racha infinita', '7 categorías', 'Rápido'],
  },
  {
    id: 'sin_pasarse', icon: '🃏', title: 'Sin Pasarse', target: '2.500', unit: 'máximo',
    text: 'Ficha jugadores sin ver sus goles para acercarte a 2.500 sin pasarte. Llega al menos a 2.000 y plántate antes de pasarte.',
    tags: ['Estilo Blackjack', '200 jugadores', 'Tensión'],
  },
  {
    id: 'trio', icon: '🔥', title: 'El Trío', target: '5+', unit: 'racha',
    text: 'Salen 3 jugadores y una categoría (Champions, faltas, cabeza, mundiales…). Elige al que más goles tiene para sumar a tu racha.',
    tags: ['3 opciones', 'Supervivencia', 'Sin empates'],
  },
];

export default function Home({ name, onPick, onRename }) {
  return (
    <main className="app home">
      <header className="top">
        <h1>Retos Goleadores</h1>
        <div className="actions">
          <SoundToggle />
          <button className="ghost player-chip" onClick={onRename} title="Cambiar nombre">👤 {name}</button>
        </div>
      </header>
      <p className="home-lead">Elige un reto, <b>{name}</b>.</p>
      <div className="retos">
        {RETOS.map((r) => (
          <button key={r.id} className="reto-card" onClick={() => { play('click'); onPick(r.id); }}>
            <span className="reto-icon" aria-hidden="true">{r.icon}</span>
            <span className="reto-body">
              <span className="reto-title">{r.title}</span>
              <span className="reto-text">{r.text}</span>
              <span className="reto-tags">{r.tags.map((t) => <i key={t}>{t}</i>)}</span>
            </span>
            <span className="reto-goal"><small>{r.id === 'clasico' ? 'Objetivo' : 'Meta'}</small><b>{r.target}</b>{r.unit ? <small>{r.unit}</small> : (r.id !== 'clasico' && <small>goles</small>)}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
