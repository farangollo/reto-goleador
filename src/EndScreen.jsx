import { useEffect, useState } from 'react';
import { play } from './sound.js';

const fmt = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });
const BASE = import.meta.env.VITE_SCREENS_BASE ?? `${import.meta.env.BASE_URL}screens/`; // funciona en raíz o subcarpeta

// Pantalla final: imagen de victoria/derrota (public/screens/victoria.jpg y derrota.jpg).
// Si la imagen no existe se ve un fondo de degradado.
export default function EndScreen({ won, name, score, target, onRestart, onBoard, scoreText, message }) {
  const [broken, setBroken] = useState(false);
  const file = won ? 'victoria.jpg' : 'derrota.jpg';
  useEffect(() => { play(won ? 'win' : 'lose'); }, [won]);
  return (
    <section className={`endscreen ${won ? 'win' : 'lose'}`} role="status" aria-label={won ? 'Victoria' : 'Derrota'}>
      {!broken && <img src={`${BASE}${file}`} alt="" onError={() => setBroken(true)} />}
      <div className="end-overlay">
        <h2>{won ? '¡VICTORIA!' : 'DERROTA'}</h2>
        <p className="end-score">{scoreText ?? <>{fmt(score)} <small>/ {fmt(target)} goles</small></>}</p>
        <p>
          {message ?? (won
            ? `${name ? `${name}, ` : ''}¡reto conseguido!`
            : `${name ? `${name}, t` : 'T'}e faltaron ${fmt(Math.max(0, target - score))} goles. Siempre queda un intento más.`)}
        </p>
        <div className="end-actions">
          <button className="primary" onClick={onRestart}>Jugar otra vez</button>
          {onBoard && <button className="ghost end-board" onClick={onBoard}>Clasificación</button>}
        </div>
      </div>
    </section>
  );
}
