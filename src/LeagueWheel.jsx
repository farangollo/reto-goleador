import { useEffect, useRef, useState } from 'react';
import { SLOTS, LEAGUE_IDS, WHEEL_MULTIPLIER } from './engine/slots.js';
import { LeagueFlag } from './Flag.jsx';
import { play } from './sound.js';

const LABELS = Object.fromEntries(SLOTS.map((s) => [s.id, s.label]));
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Ruleta de inicio: al pulsar gira por las ligas, va frenando y se detiene en
// `result` (o `results` si se sortean varias ligas). Llama a onDone cuando termina.
export default function LeagueWheel({ result, results, onDone }) {
  const targets = results && results.length ? results : [result];
  const multi = targets.length > 1;
  const [spinning, setSpinning] = useState(false);
  const [shown, setShown] = useState(null);
  const [picked, setPicked] = useState([]);
  const [landed, setLanded] = useState(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function spin() {
    if (spinning || landed) return;
    setSpinning(true);
    if (reduceMotion()) {
      setPicked(targets);
      setShown(targets[targets.length - 1]);
      setSpinning(false);
      setLanded(true);
      play('land');
      timers.current.push(setTimeout(onDone, 600));
      return;
    }

    const spinOne = (targetLeague, roundIdx, done) => {
      const target = LEAGUE_IDS.indexOf(targetLeague);
      const loops = roundIdx === 0 ? 3 : 2;
      const steps = loops * LEAGUE_IDS.length + target;
      let i = 0;
      const next = () => {
        setShown(LEAGUE_IDS[i % LEAGUE_IDS.length]);
        if (i === steps) {
          play('land');
          setPicked((prev) => [...prev, targetLeague]);
          done();
          return;
        }
        play('tick');
        const delay = 65 + Math.pow(i / steps, 3) * 320;
        i += 1;
        timers.current.push(setTimeout(next, delay));
      };
      next();
    };

    const runRound = (idx) => {
      spinOne(targets[idx], idx, () => {
        if (idx + 1 < targets.length) {
          timers.current.push(setTimeout(() => runRound(idx + 1), 450));
        } else {
          setSpinning(false);
          setLanded(true);
          timers.current.push(setTimeout(onDone, 1100));
        }
      });
    };
    runRound(0);
  }

  return (
    <section className="wheelStage" aria-label={multi ? 'Ruleta de ligas' : 'Ruleta de liga'}>
      <p className="hint">Antes de empezar</p>
      <h2>{multi ? `Ruleta de ${targets.length} ligas` : 'Ruleta de liga'}</h2>
      <p className="muted">
        {multi
          ? `Las ${targets.length} ligas que salgan multiplican ×${WHEEL_MULTIPLIER} su casilla.`
          : `La liga que salga multiplica ×${WHEEL_MULTIPLIER} su casilla.`}
      </p>
      <div className={`wheel${spinning ? ' spinning' : ''}${landed ? ' landed' : ''}`} aria-live="polite">
        {multi && picked.length > 0 && landed ? (
          <span className="wheel-name" style={{ flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
            {picked.map((id) => (
              <span key={id} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <LeagueFlag league={id} className="flag-lg" />{LABELS[id]}
              </span>
            ))}
          </span>
        ) : (
          <span className="wheel-name">
            {shown && <LeagueFlag league={shown} className="flag-lg" />}
            {shown ? LABELS[shown] : '?'}
          </span>
        )}
        {landed && <small>×{WHEEL_MULTIPLIER}</small>}
      </div>
      {multi && picked.length > 0 && !landed && (
        <p className="muted" style={{ margin: '6px 0 0' }}>
          1.ª liga: <b>{LABELS[picked[0]]}</b> (×{WHEEL_MULTIPLIER})
        </p>
      )}
      <button className="primary" onClick={spin} disabled={spinning || landed}>
        {landed ? '¡Listo!' : spinning ? 'Girando…' : 'Girar la ruleta'}
      </button>
    </section>
  );
}
