import { useEffect, useRef, useState } from 'react';
import players from './data/players.json';
import { createTrio, pick, statOf, isFinished, isWon } from './engine/trio.js';
import { makeResult, addResult, DEMO_RESULTS_TRIO } from './engine/leaderboard.js';
import { loadResults, saveResults, clearResults, KEYS } from './storage.js';
import { submitScore } from './supabase.js';
import NamePrompt from './NamePrompt.jsx';
import EndScreen from './EndScreen.jsx';
import Leaderboard from './Leaderboard.jsx';
import PlayerPhoto from './PlayerPhoto.jsx';
import SoundToggle from './SoundToggle.jsx';
import { play } from './sound.js';

const REVEAL_MS = 1100;

export default function RetoTrio({ name, onName, onHome }) {
  const [game, setGame] = useState(() => createTrio({ players }));
  const [reveal, setReveal] = useState(null);
  const [results, setResults] = useState(() => loadResults(KEYS.trio));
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
    submitScore('trio', result).then((row) => { if (row?.id) setGlobalLastId(row.id); });
    setShowBoard(!window.matchMedia?.('(max-width: 640px)').matches);
    setResults((prev) => {
      const next = addResult(prev, result);
      saveResults(next, KEYS.trio);
      return next;
    });
  }, [finished, game, won, name]);

  function start() {
    clearTimeout(timer.current);
    setReveal(null);
    setConfirmRestart(false);
    setLastId(null);
    setGlobalLastId(null);
    setGame(createTrio({ players }));
  }

  function restart() {
    if (inProgress && !confirmRestart) { setConfirmRestart(true); return; }
    start();
  }

  function choose(index) {
    if (busy || finished) return;
    const next = pick(game, index);
    play(next.lastResult.correct ? 'place' : 'discard');
    setReveal(next.lastResult);
    timer.current = setTimeout(() => {
      setReveal(null);
      setGame(next);
    }, REVEAL_MS);
  }

  function clearBoard() {
    clearResults(KEYS.trio);
    setResults([]);
    setLastId(null);
  }

  const shownOptions = reveal ? reveal.options : game.options;
  const shownCat = reveal ? reveal.category : game.category;
  const winner = game.lastResult?.options[game.lastResult.winnerIndex];

  const failMsg = game.lastResult && !game.lastResult.correct && winner
    ? `El máximo en ${game.lastResult.category.label} era ${winner.name} (${statOf(winner, game.lastResult.category.key)} goles).`
    : undefined;

  return (
    <main className="app goles">
      <header className="top">
        <button className="ghost home-btn" onClick={onHome} aria-label="Volver al menú de retos">← Retos</button>
        <h1>El Trío</h1>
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
        <>
          <section className="card trio-prompt">
            <p className="hint">Ronda {game.roundIndex + 1}</p>
            <h2>¿Quién tiene más goles en <span>{shownCat.label}</span>?</h2>
          </section>

          <section className="trio-grid" aria-label="Opciones del trío">
            {shownOptions.map((p, i) => {
              const val = statOf(p, shownCat.key);
              const isWinner = reveal && i === reveal.winnerIndex;
              const isWrong = reveal && i === reveal.pickedIndex && !reveal.correct;
              const cls = isWinner ? 'trio-card win' : isWrong ? 'trio-card bad' : 'trio-card';
              return (
                <button key={p.id} className={cls} onClick={() => choose(i)} disabled={busy || finished}>
                  <PlayerPhoto player={p} size="lg" />
                  <strong>{p.flag} {p.name}</strong>
                  {reveal ? (
                    <em className="trio-val">{val} goles</em>
                  ) : (
                    <span className="slot-mult">Elegir</span>
                  )}
                </button>
              );
            })}
          </section>
        </>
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
          demo={DEMO_RESULTS_TRIO}
          highlightId={lastId}
          globalHighlightId={globalLastId}
          challenge="trio"
          onClear={clearBoard}
          onClose={() => setShowBoard(false)}
          scoreLabel="Racha"
          winsLabel="5+"
        />
      )}
    </main>
  );
}
