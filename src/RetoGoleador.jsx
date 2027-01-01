import { useEffect, useRef, useState } from 'react';
import players from './data/players.json';
import {
  createGame, currentCard, place, total, isFinished, isWon,
} from './engine/game.js';
import { SLOTS } from './engine/slots.js';
import { multiplierFor } from './engine/game.js';
import { makeResult, addResult, DEMO_RESULTS } from './engine/leaderboard.js';
import { loadResults, saveResults, clearResults, KEYS } from './storage.js';
import { submitScore } from './supabase.js';
import NamePrompt from './NamePrompt.jsx';
import EndScreen from './EndScreen.jsx';
import LeagueWheel from './LeagueWheel.jsx';
import Leaderboard from './Leaderboard.jsx';
import PlayerPhoto from './PlayerPhoto.jsx';
import { LeagueFlag } from './Flag.jsx';
import SoundToggle from './SoundToggle.jsx';
import { play } from './sound.js';
import { useCountUp } from './useCountUp.js';

const fmt = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });
const REVEAL_MS = 1000; // tiempo de suspense tras colocar una carta

function Points({ value }) {
  const shown = useCountUp(value, 800);
  return <em>+{fmt(shown)}</em>;
}

export default function RetoGoleador({ name, onName, onHome }) {
  const [game, setGame] = useState(() => createGame({ players }));
  const [busy, setBusy] = useState(false); // revelando el resultado de la última jugada
  const [wheelDone, setWheelDone] = useState(false); // la ruleta de inicio ya giró
  const [results, setResults] = useState(() => loadResults(KEYS.goleador)); // partidas guardadas (clasificación)
  const [lastId, setLastId] = useState(null); // id de la partida recién terminada
  const [globalLastId, setGlobalLastId] = useState(null);
  const [editingName, setEditingName] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const timer = useRef(null);
  const savedSeed = useRef(null); // evita guardar dos veces la misma partida
  useEffect(() => () => clearTimeout(timer.current), []);

  const card = currentCard(game);
  const score = useCountUp(total(game), 900);
  const finished = isFinished(game);
  const showResult = finished && !busy;
  const won = isWon(game);
  const inProgress = game.turn > 0 && !finished;

  // Al terminar la partida se guarda el resultado en la clasificación (una sola vez).
  useEffect(() => {
    if (!finished || savedSeed.current === game.seed) return;
    savedSeed.current = game.seed;
    const result = makeResult(
      { seed: game.seed, score: total(game), target: game.target, won: isWon(game), league: game.league },
      new Date(), name,
    );
    setLastId(result.id);
    setGlobalLastId(null);
    submitScore('goleador', result).then((row) => { if (row?.id) setGlobalLastId(row.id); });
    // En móvil la clasificación es una pantalla completa: se abre desde la pantalla final.
    setShowBoard(!window.matchMedia?.('(max-width: 640px)').matches);
    setResults((prev) => {
      const next = addResult(prev, result);
      saveResults(next, KEYS.goleador);
      return next;
    });
  }, [finished, game]); // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    clearTimeout(timer.current);
    setBusy(false);
    setWheelDone(false);
    setConfirmRestart(false);
    setLastId(null);
    setGlobalLastId(null);
    setGame(createGame({ players }));
  }

  // Reiniciar a mitad de partida pide confirmación: esa partida no se guarda.
  function restart() {
    if (inProgress && !confirmRestart) { setConfirmRestart(true); return; }
    start();
  }

  function clearBoard() {
    clearResults(KEYS.goleador);
    setResults([]);
    setLastId(null);
    setGlobalLastId(null);
  }

  function chooseName(n) {
    onName(n);
    setEditingName(false);
  }

  function choose(i) {
    if (busy || !wheelDone) return;
    play('place');
    setGame((g) => place(g, i));
    setBusy(true);
    timer.current = setTimeout(() => setBusy(false), REVEAL_MS);
  }

  return (
    <main className="app">
      <header className="top">
        <button className="ghost home-btn" onClick={onHome} aria-label="Volver al menú de retos">← Retos</button>
        <h1>Reto Goleador</h1>
        <p className="goal">Llega a <b>{fmt(game.target)}</b> goles</p>
        <div className="actions">
          {confirmRestart ? (
            <>
              <span className="muted">Se perderá esta partida</span>
              <button className="danger" onClick={start}>Confirmar</button>
              <button className="ghost" onClick={() => setConfirmRestart(false)}>Cancelar</button>
            </>
          ) : (
            <button className="ghost" onClick={restart} aria-label="Reiniciar reto"><span className="lbl-long">Reiniciar reto</span><span className="lbl-short" aria-hidden="true">↻</span></button>
          )}
          <SoundToggle />
          <button className="ghost player-chip" onClick={() => setEditingName(true)} title="Cambiar nombre">👤 {name}</button>
          <button className="ghost" aria-expanded={showBoard} onClick={() => setShowBoard((v) => !v)}>
            Clasificación{results.length ? ` (${results.length})` : ''}
          </button>
        </div>
      </header>

      {editingName && <NamePrompt initial={name} onSave={chooseName} onCancel={() => setEditingName(false)} />}

      <section className="scoreboard" aria-live="polite">
        <div>
          <span className="label">Goles</span>
          <strong className="score">{fmt(score)}</strong>
        </div>
        <div>
          <span className="label">Meta</span>
          <strong>{fmt(game.target)}</strong>
        </div>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={game.target} aria-valuenow={Math.min(score, game.target)}>
          <i style={{ width: `${Math.min(100, (score / game.target) * 100)}%` }} />
        </div>
      </section>

      {!wheelDone && (
        <LeagueWheel key={game.seed} result={game.league} onDone={() => setWheelDone(true)} />
      )}

      {wheelDone && !finished && card && (
        <section className="card" aria-label="Carta actual" key={game.turn}>
          <p className="hint">Carta {game.turn + 1} de {game.deck.length}</p>
          <PlayerPhoto player={card} size="lg" key={card.id} />
          <h2>{card.name}</h2>
          <p className="muted">¿Dónde puede aportar más? Los goles se revelan al elegir.</p>
        </section>
      )}

      {showResult && (
        <EndScreen won={won} name={name} score={total(game)} target={game.target} onRestart={start} onBoard={() => setShowBoard(true)} />
      )}

      <section className="board" aria-label="Tablero">
        {SLOTS.map((slot, i) => {
          const placed = game.placements[i];
          const boosted = wheelDone && slot.id === game.league;
          const mult = wheelDone ? multiplierFor(game, i) : slot.multiplier;
          return (
            <button
              key={slot.id}
              className={`${placed ? 'slot filled' : 'slot'}${boosted ? ' boosted' : ''}`}
              disabled={finished || !!placed || busy || !wheelDone}
              onClick={() => choose(i)}
            >
              <span className="slot-name"><LeagueFlag league={slot.id} />{slot.label}</span>
              <span className="slot-mult">×{mult}{boosted ? ' · ruleta' : ''}</span>
              {placed && (
                <span className="slot-result">
                  <PlayerPhoto player={placed.player} size="sm" />
                  <b>{placed.player.name}</b>
                  <span className="slot-calc">{fmt(placed.player.stats[slot.stat] || 0)} × {mult} =</span>
                  <Points value={placed.points} />
                </span>
              )}
            </button>
          );
        })}
      </section>

      {showBoard && <Leaderboard results={results} demo={DEMO_RESULTS} highlightId={lastId} globalHighlightId={globalLastId} challenge="goleador" onClear={clearBoard} onClose={() => setShowBoard(false)} />}
    </main>
  );
}
