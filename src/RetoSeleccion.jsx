import { useEffect, useRef, useState } from 'react';
import rawPlayers from './data/seleccion.json';
import {
  SELECCION_SLOTS, buildSeleccionPool, createSeleccion,
  currentCard, place, placedCount, correctCount, isWon, isFinished,
} from './engine/seleccion.js';
import { makeResult, addResult, DEMO_RESULTS_SELECCION } from './engine/leaderboard.js';
import { loadResults, saveResults, clearResults, KEYS } from './storage.js';
import { submitScore } from './supabase.js';
import NamePrompt from './NamePrompt.jsx';
import EndScreen from './EndScreen.jsx';
import Leaderboard from './Leaderboard.jsx';
import PlayerPhoto from './PlayerPhoto.jsx';
import SoundToggle from './SoundToggle.jsx';
import { play } from './sound.js';

const players = buildSeleccionPool(rawPlayers);
const REVEAL_MS = 900;

export default function RetoSeleccion({ name, onName, onHome }) {
  const [game, setGame] = useState(() => createSeleccion({ players }));
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState(() => loadResults(KEYS.seleccion));
  const [lastId, setLastId] = useState(null);
  const [globalLastId, setGlobalLastId] = useState(null);
  const [editingName, setEditingName] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const timer = useRef(null);
  const savedSeed = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const card = currentCard(game);
  const placed = placedCount(game);
  const correct = correctCount(game);
  const finished = isFinished(game);
  const won = isWon(game);
  const showResult = finished && !busy;
  const inProgress = placed > 0 && !finished;

  useEffect(() => {
    if (!finished || savedSeed.current === game.seed) return;
    savedSeed.current = game.seed;
    const result = makeResult(
      { seed: game.seed, score: correct, target: SELECCION_SLOTS, won },
      new Date(), name,
    );
    setLastId(result.id);
    setGlobalLastId(null);
    submitScore('seleccion', result).then((row) => { if (row?.id) setGlobalLastId(row.id); });
    setShowBoard(!window.matchMedia?.('(max-width: 640px)').matches);
    setResults((prev) => {
      const next = addResult(prev, result);
      saveResults(next, KEYS.seleccion);
      return next;
    });
  }, [finished, game, correct, won, name]);

  function start() {
    clearTimeout(timer.current);
    setBusy(false);
    setConfirmRestart(false);
    setLastId(null);
    setGlobalLastId(null);
    setGame(createSeleccion({ players }));
  }

  function restart() {
    if (inProgress && !confirmRestart) { setConfirmRestart(true); return; }
    start();
  }

  function choose(i) {
    if (busy || finished) return;
    const next = place(game, i);
    play(next.failed ? 'discard' : 'place');
    setGame(next);
    setBusy(true);
    timer.current = setTimeout(() => setBusy(false), REVEAL_MS);
  }

  function clearBoard() {
    clearResults(KEYS.seleccion);
    setResults([]);
    setLastId(null);
    setGlobalLastId(null);
  }

  const failMsg = game.failed
    ? `${game.failed.player.name} (${game.failed.player.goals} goles) en el #${game.failed.slotIndex + 1} rompe el orden con ${game.failed.conflictPlayer.name} (${game.failed.conflictPlayer.goals} goles en el #${game.failed.conflictIndex + 1}).`
    : undefined;

  return (
    <main className="app goles">
      <header className="top">
        <button className="ghost home-btn" onClick={onHome} aria-label="Volver al menú de retos">← Retos</button>
        <h1>Ordenar Selección</h1>
        <p className="goal">Ordena <b>10</b> jugadores del 1 al 10</p>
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
          <span className="label">Colocados</span>
          <strong className="score">{correct}</strong>
        </div>
        <div>
          <span className="label">Meta</span>
          <strong>{SELECCION_SLOTS}</strong>
        </div>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={SELECCION_SLOTS} aria-valuenow={correct}>
          <i style={{ width: `${(correct / SELECCION_SLOTS) * 100}%` }} />
        </div>
      </section>

      {!finished && card && (
        <section className="card" aria-label="Jugador actual" key={game.turn}>
          <p className="hint">Jugador {placed + 1} de {SELECCION_SLOTS}</p>
          <PlayerPhoto player={card} size="lg" key={card.id} />
          <h2>{card.name}</h2>
          <p className="card-goals">
            <span className="sel-flag" aria-hidden="true">{card.flag}</span> Selección nacional
          </p>
          <p className="hint">Elige su puesto del 1 (más goles) al 10 (menos goles)</p>
        </section>
      )}

      {showResult && (
        <EndScreen
          won={won}
          name={name}
          score={correct}
          target={SELECCION_SLOTS}
          scoreText={`${correct} / ${SELECCION_SLOTS} colocados`}
          message={won ? `${name ? `${name}, ` : ''}¡ordenaste los 10 goleadores de selección!` : failMsg}
          onRestart={start}
          onBoard={() => setShowBoard(true)}
        />
      )}

      <section className="board goles-board seleccion-board" aria-label="Tablero">
        {game.placements.map((p, i) => {
          const isBad = game.failed && (i === game.failed.slotIndex || i === game.failed.conflictIndex);
          const cls = p ? (isBad ? 'slot filled bad' : 'slot filled') : 'slot';
          return (
            <button
              key={i}
              className={cls}
              disabled={finished || !!p || busy}
              onClick={() => choose(i)}
              aria-label={`Puesto ${i + 1}${p ? `: ${p.name}, ${p.goals} goles` : ''}`}
            >
              <span className="slot-name">#{i + 1}</span>
              {p ? (
                <span className="slot-result">
                  <PlayerPhoto player={p} size="sm" />
                  <b>{p.flag} {p.name}</b>
                  <em>{p.goals}</em>
                </span>
              ) : (
                !finished && (
                  <span className="slot-mult">
                    {i === 0 ? 'Más goles' : i === SELECCION_SLOTS - 1 ? 'Menos goles' : 'Colocar'}
                  </span>
                )
              )}
            </button>
          );
        })}
      </section>

      {showBoard && (
        <Leaderboard
          results={results}
          demo={DEMO_RESULTS_SELECCION}
          highlightId={lastId}
          globalHighlightId={globalLastId}
          challenge="seleccion"
          onClear={clearBoard}
          onClose={() => setShowBoard(false)}
          scoreLabel="Aciertos"
          winsLabel="Victorias"
        />
      )}
    </main>
  );
}
