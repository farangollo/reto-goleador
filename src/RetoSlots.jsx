import { useEffect, useRef, useState } from 'react';
import { makeResult, addResult } from './engine/leaderboard.js';
import { loadResults, saveResults, clearResults } from './storage.js';
import { submitScore } from './supabase.js';
import NamePrompt from './NamePrompt.jsx';
import EndScreen from './EndScreen.jsx';
import Leaderboard from './Leaderboard.jsx';
import PlayerPhoto from './PlayerPhoto.jsx';
import SoundToggle from './SoundToggle.jsx';
import { play } from './sound.js';
import { useCountUp } from './useCountUp.js';

const fmt = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });
const REVEAL_MS = 900;

function Points({ value }) {
  const shown = useCountUp(value, 700);
  return <em>+{fmt(shown)}</em>;
}

// Pantalla genérica de los retos de casillas con multiplicador (Goles, Millón…).
// `engine` viene de makeSlotGame; `storageKey` y `demo` son de la clasificación de cada reto.
export default function RetoSlots({ engine, players, title, storageKey, challenge, demo, name, onName, onHome }) {
  const {
    create, currentCard, place, discard, canDiscard, total, isFinished, isWon, multiplier, slots,
  } = engine;
  const [game, setGame] = useState(() => create({ players }));
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState(() => loadResults(storageKey));
  const [lastId, setLastId] = useState(null);
  const [globalLastId, setGlobalLastId] = useState(null);
  const [editingName, setEditingName] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const timer = useRef(null);
  const savedSeed = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const card = currentCard(game);
  const score = useCountUp(total(game), 800);
  const finished = isFinished(game);
  const showResult = finished && !busy;
  const placed = game.placements.filter(Boolean).length;
  const inProgress = (placed > 0 || game.turn > 0) && !finished;

  useEffect(() => {
    if (!finished || savedSeed.current === game.seed) return;
    savedSeed.current = game.seed;
    const result = makeResult(
      { seed: game.seed, score: total(game), target: game.target, won: isWon(game) },
      new Date(), name,
    );
    setLastId(result.id);
    setGlobalLastId(null);
    submitScore(challenge, result).then((row) => { if (row?.id) setGlobalLastId(row.id); });
    setShowBoard(!window.matchMedia?.('(max-width: 640px)').matches);
    setResults((prev) => {
      const next = addResult(prev, result);
      saveResults(next, storageKey);
      return next;
    });
  }, [finished, game]); // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    clearTimeout(timer.current);
    setBusy(false);
    setConfirmRestart(false);
    setLastId(null);
    setGlobalLastId(null);
    setGame(create({ players }));
  }

  function restart() {
    if (inProgress && !confirmRestart) { setConfirmRestart(true); return; }
    start();
  }

  function reveal() {
    setBusy(true);
    timer.current = setTimeout(() => setBusy(false), REVEAL_MS);
  }

  function choose(i) {
    if (busy || finished) return;
    play('place');
    setGame((g) => place(g, i));
    reveal();
  }

  function skip() {
    if (busy || !canDiscard(game)) return;
    play('discard');
    setGame((g) => discard(g));
  }

  function clearBoard() {
    clearResults(storageKey);
    setResults([]);
    setLastId(null);
    setGlobalLastId(null);
  }

  return (
    <main className="app goles">
      <header className="top">
        <button className="ghost home-btn" onClick={onHome} aria-label="Volver al menú de retos">← Retos</button>
        <h1>{title}</h1>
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

      {editingName && (
        <NamePrompt initial={name} onSave={(n) => { onName(n); setEditingName(false); }} onCancel={() => setEditingName(false)} />
      )}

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

      {!finished && card && (
        <section className="card" aria-label="Jugador actual" key={game.turn}>
          <p className="hint">Jugador {placed + 1} de {slots}</p>
          <PlayerPhoto player={card} size="lg" key={card.id} />
          <h2>{card.name}</h2>
          <p className="card-goals"><b>{fmt(card.goals)}</b> goles oficiales</p>
          <button className="ghost discard" onClick={skip} disabled={busy || !canDiscard(game)}>
            Descartar ({game.discards})
          </button>
        </section>
      )}

      {showResult && (
        <EndScreen won={isWon(game)} name={name} score={total(game)} target={game.target} onRestart={start} onBoard={() => setShowBoard(true)} />
      )}

      <section className="board goles-board" aria-label="Tablero">
        {game.placements.map((p, i) => (
          <button
            key={i}
            className={p ? 'slot filled' : 'slot'}
            disabled={finished || !!p || busy}
            onClick={() => choose(i)}
            aria-label={`Casilla ×${multiplier(i)}${card && !p ? `, ${fmt(card.goals * multiplier(i))} goles` : ''}`}
          >
            <span className="slot-name">×{multiplier(i)}</span>
            {p ? (
              <span className="slot-result">
                <PlayerPhoto player={p.player} size="sm" />
                <b>{p.player.name}</b>
                <span className="slot-calc">{fmt(p.player.goals)} × {multiplier(i)} =</span>
                <Points value={p.points} />
              </span>
            ) : (
              card && !finished && <span className="slot-mult">+{fmt(card.goals * multiplier(i))}</span>
            )}
          </button>
        ))}
      </section>

      {showBoard && (
        <Leaderboard results={results} demo={demo} highlightId={lastId} globalHighlightId={globalLastId} challenge={challenge} onClear={clearBoard} onClose={() => setShowBoard(false)} />
      )}
    </main>
  );
}
