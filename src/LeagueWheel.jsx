import { useEffect, useRef, useState } from 'react';
import { SLOTS, LEAGUE_IDS, WHEEL_MULTIPLIER } from './engine/slots.js';
import { LeagueFlag } from './Flag.jsx';
import { play } from './sound.js';

const LABELS = Object.fromEntries(SLOTS.map((s) => [s.id, s.label]));
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Ruleta de inicio: al pulsar gira por las ligas, va frenando y se detiene en
// `result` (que ya decidió el motor). Llama a onDone cuando termina.
export default function LeagueWheel({ result, onDone }) {
  const [spinning, setSpinning] = useState(false);
  const [shown, setShown] = useState(null);
  const [landed, setLanded] = useState(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function spin() {
    if (spinning || landed) return;
    setSpinning(true);
    const target = LEAGUE_IDS.indexOf(result);
    if (reduceMotion()) {
      setShown(result); setSpinning(false); setLanded(true); play('land');
      timers.current.push(setTimeout(onDone, 600));
      return;
    }
    // Pasos con intervalo creciente (frena) y que acaban exactamente en `target`.
    const steps = 3 * LEAGUE_IDS.length + ((target + LEAGUE_IDS.length - 0) % LEAGUE_IDS.length);
    let i = 0;
    const next = () => {
      setShown(LEAGUE_IDS[i % LEAGUE_IDS.length]);
      if (i === steps) {
        setSpinning(false); setLanded(true); play('land');
        timers.current.push(setTimeout(onDone, 1100));
        return;
      }
      play('tick');
      const delay = 70 + Math.pow(i / steps, 3) * 380;
      i += 1;
      timers.current.push(setTimeout(next, delay));
    };
    next();
  }

  return (
    <section className="wheelStage" aria-label="Ruleta de liga">
      <p className="hint">Antes de empezar</p>
      <h2>Ruleta de liga</h2>
      <p className="muted">La liga que salga multiplica ×{WHEEL_MULTIPLIER} su casilla.</p>
      <div className={`wheel${spinning ? ' spinning' : ''}${landed ? ' landed' : ''}`} aria-live="polite">
        <span className="wheel-name">{shown && <LeagueFlag league={shown} className="flag-lg" />}{shown ? LABELS[shown] : '?'}</span>
        {landed && <small>×{WHEEL_MULTIPLIER}</small>}
      </div>
      <button className="primary" onClick={spin} disabled={spinning || landed}>
        {landed ? '¡Listo!' : spinning ? 'Girando…' : 'Girar la ruleta'}
      </button>
    </section>
  );
}
