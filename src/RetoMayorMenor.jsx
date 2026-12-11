import { useEffect, useRef, useState } from 'react';
import players from './data/players.json';
import { createMayorMenor, guess, statOf, isFinished, isWon } from './engine/mayorMenor.js';
import { makeResult, addResult, DEMO_RESULTS_MAYOR_MENOR } from './engine/leaderboard.js';
import { loadResults, saveResults, clearResults, KEYS } from './storage.js';
import { submitScore } from './supabase.js';
import NamePrompt from './NamePrompt.jsx';
import EndScreen from './EndScreen.jsx';
import Leaderboard from './Leaderboard.jsx';
import PlayerPhoto from './PlayerPhoto.jsx';
import SoundToggle from './SoundToggle.jsx';
import { play } from './sound.js';

const REVEAL_MS = 1000;

export default function RetoMayorMenor({ name, onName, onHome }) {
  const [game, setGame] = useState(() => createMayorMenor({ players }));
  const [reveal, setReveal] = useState(null); // muestra brevemente la cifra revelada del retador
  const [results, setResults] = useState(() => loadResults(KEYS.mayor_menor));
  const [lastId, setLastId] = useState(null);
  const [globalLastId, setGlobalLastId] = useState(null);
  const [editingName, setEditingName] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const timer = useRef(null);
  const savedSeed = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const finished = isFinished(game);
  const won = isWon(game);
  const busy = Boolean(reveal);
  const showResult = finished && !busy;
  const inProgress = game.streak > 0 && !finished;

  useEffect(() => {
    if (!finished || savedSeed.current === game.seed) return;
    savedSeed.current = game.seed;
    const result = makeResult(
      { seed: game.seed, score: game.streak, target: 5, won },
      new Date(), name,
    );
    setLastId(result.id);
    setGlobalLastId(null);
    submitScore('mayor_menor', result).then((row) => { if (row?.id) setGlobalLastId(row.id); });
    setShowBoard(!window.matchMedia?.('(max-width: 640px)').matches);
    setResults((prev) => {
      const next = addResult(prev, result);
      saveResults(next, KEYS.mayor_menor);
      return next;
    });
  }, [finished, game, won, name]);

  function start() {
    clearTimeout(timer.current);
    setReveal(null);
    setConfirmRestart(false);
    setLastId(null);
    setGlobalLastId(null);
    setGame(createMayorMenor({ players }));
  }

  function restart() {
    if (inProgress && !confirmRestart) { setConfirmRestart(true); return; }
    start();
  }

  function choose(choice) {
    if (busy || finished) return;
    const next = guess(game, choice);
    play(next.lastResult.correct ? 'place' : 'discard');
    setReveal(next.lastResult);
    timer.current = setTimeout(() => {
      setReveal(null);
      setGame(next);
    }, REVEAL_MS);
  }

  function clearBoard() {
    clearResults(KEYS.mayor_menor);
    setResults([]);
    setLastId(null);
  }

  const shownLeft = reveal ? reveal.left : game.left;
  const shownRight = reveal ? reveal.right : game.right;
  const shownCat = reveal ? reveal.category : game.category;
  const leftVal = statOf(shownLeft, shownCat.key);
  const rightVal = statOf(shownRight, shownCat.key);

  const failMsg = game.lastResult && !game.lastResult.correct
    ? `${game.lastResult.right.name} tenía ${game.lastResult.rightVal} en ${game.lastResult.category.label} (frente a ${game.lastResult.leftVal} de ${game.lastResult.left.name}).`
    : undefined;

  return (
    <main className="app goles">
      <header className="top">
        <button className="ghost home-btn" onClick={onHome} aria-label="Volver al menú de retos">← Retos</button>
        <h1>Mayor o Menor</h1>
        <p className="goal">Racha de aciertos · <b>5+</b> para superar</p>
        <div className="actions">
          {confirmRestart ? (
            <>
              <span className="muted">Se perderá la racha</span>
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
          <span className="label">Racha</span>
          <strong className="score">{game.streak}</strong>
        </div>
        <div>
          <span className="label">Categoría</span>
          <strong>{shownCat.label}</strong>
        </div>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={Math.min(game.streak, 5)}>
          <i style={{ width: `${Math.min(100, (game.streak / 5) * 100)}%` }} />
        </div>
      </section>

      {(!finished || busy) && (
        <section className="mm-arena" aria-label="Duelo">
          <article className="card mm-card">
            <p className="hint">Referencia</p>
            <PlayerPhoto player={shownLeft} size="lg" key={shownLeft.id} />
            <h2>{shownLeft.flag} {shownLeft.name}</h2>
            <p className="mm-stat"><strong>{leftVal}</strong> <small>{shownCat.label}</small></p>
          </article>

          <article className={`card mm-card ${reveal ? (reveal.correct ? 'mm-ok' : 'mm-bad') : ''}`}>
            <p className="hint">¿Tiene más o menos?</p>
            <PlayerPhoto player={shownRight} size="lg" key={shownRight.id} />
            <h2>{shownRight.flag} {shownRight.name}</h2>
            {reveal ? (
              <p className="mm-stat"><strong>{rightVal}</strong> <small>{shownCat.label}</small></p>
            ) : (
              <div className="mm-actions">
                <button className="primary" onClick={() => choose('higher')} disabled={busy}>▲ Mayor o igual</button>
                <button className="ghost" onClick={() => choose('lower')} disabled={busy}>▼ Menor o igual</button>
              </div>
            )}
          </article>
        </section>
      )}

      {showResult && (
        <EndScreen
          won={won}
          name={name}
          score={game.streak}
          target={5}
          scoreText={`Racha de ${game.streak}`}
          message={won ? `${name ? `${name}, ` : ''}¡gran racha de ${game.streak} aciertos! ${failMsg ?? ''}` : failMsg}
          onRestart={start}
          onBoard={() => setShowBoard(true)}
        />
      )}

      {showBoard && (
        <Leaderboard
          results={results}
          demo={DEMO_RESULTS_MAYOR_MENOR}
          highlightId={lastId}
          globalHighlightId={globalLastId}
          challenge="mayor_menor"
          onClear={clearBoard}
          onClose={() => setShowBoard(false)}
          scoreLabel="Racha"
          winsLabel="5+"
        />
      )}
    </main>
  );
}
