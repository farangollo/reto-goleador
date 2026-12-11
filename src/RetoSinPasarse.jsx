import { useEffect, useRef, useState } from 'react';
import players from './data/goles200.json';
import {
  SIN_PASARSE_TARGET, SIN_PASARSE_WIN_MIN,
  createSinPasarse, sign, stand, total, finalScore, isFinished, isWon, currentCard,
} from './engine/sinPasarse.js';
import { makeResult, addResult, DEMO_RESULTS_SIN_PASARSE } from './engine/leaderboard.js';
import { loadResults, saveResults, clearResults, KEYS } from './storage.js';
import { submitScore } from './supabase.js';
import NamePrompt from './NamePrompt.jsx';
import EndScreen from './EndScreen.jsx';
import Leaderboard from './Leaderboard.jsx';
import PlayerPhoto from './PlayerPhoto.jsx';
import SoundToggle from './SoundToggle.jsx';
import { play } from './sound.js';
import { useCountUp } from './useCountUp.js';

const fmt = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });

export default function RetoSinPasarse({ name, onName, onHome }) {
  const [game, setGame] = useState(() => createSinPasarse({ players }));
  const [results, setResults] = useState(() => loadResults(KEYS.sin_pasarse));
  const [lastId, setLastId] = useState(null);
  const [globalLastId, setGlobalLastId] = useState(null);
  const [editingName, setEditingName] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const savedSeed = useRef(null);

  const card = currentCard(game);
  const currentTotal = total(game);
  const shownTotal = useCountUp(currentTotal, 600);
  const finished = isFinished(game);
  const won = isWon(game);
  const score = finalScore(game);
  const inProgress = game.signed.length > 0 && !finished;

  useEffect(() => {
    if (!finished || savedSeed.current === game.seed) return;
    savedSeed.current = game.seed;
    const result = makeResult(
      { seed: game.seed, score, target: SIN_PASARSE_WIN_MIN, won },
      new Date(), name,
    );
    setLastId(result.id);
    setGlobalLastId(null);
    submitScore('sin_pasarse', result).then((row) => { if (row?.id) setGlobalLastId(row.id); });
    setShowBoard(!window.matchMedia?.('(max-width: 640px)').matches);
    setResults((prev) => {
      const next = addResult(prev, result);
      saveResults(next, KEYS.sin_pasarse);
      return next;
    });
  }, [finished, game, score, won, name]);

  function start() {
    setConfirmRestart(false);
    setLastId(null);
    setGlobalLastId(null);
    setGame(createSinPasarse({ players }));
  }

  function restart() {
    if (inProgress && !confirmRestart) { setConfirmRestart(true); return; }
    start();
  }

  function onSign() {
    if (finished) return;
    const next = sign(game);
    play(next.busted ? 'discard' : 'place');
    setGame(next);
  }

  function onStand() {
    if (finished || game.signed.length === 0) return;
    play('place');
    setGame(stand(game));
  }

  function clearBoard() {
    clearResults(KEYS.sin_pasarse);
    setResults([]);
    setLastId(null);
  }

  const endMessage = game.busted
    ? `¡Te pasaste! Llegaste a ${fmt(currentTotal)} goles (el máximo era ${fmt(game.target)}).`
    : won
      ? `${name ? `${name}, ` : ''}¡clavaste ${fmt(score)} goles sin pasarte!`
      : `Te plantaste con ${fmt(score)} goles. Hacían falta al menos ${fmt(SIN_PASARSE_WIN_MIN)} para ganar.`;

  return (
    <main className="app goles">
      <header className="top">
        <button className="ghost home-btn" onClick={onHome} aria-label="Volver al menú de retos">← Retos</button>
        <h1>Sin Pasarse</h1>
        <p className="goal">Llega a <b>{fmt(SIN_PASARSE_WIN_MIN)}–{fmt(game.target)}</b> sin pasarte</p>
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
          <span className="label">Acumulado</span>
          <strong className={`score ${game.busted ? 'bust' : ''}`}>{fmt(shownTotal)}</strong>
        </div>
        <div>
          <span className="label">Límite</span>
          <strong>{fmt(game.target)}</strong>
        </div>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={game.target} aria-valuenow={Math.min(currentTotal, game.target)}>
          <i className={game.busted ? 'bust' : ''} style={{ width: `${Math.min(100, (currentTotal / game.target) * 100)}%` }} />
        </div>
      </section>

      {!finished && card && (
        <section className="card" aria-label="Jugador actual" key={game.turn}>
          <p className="hint">Fichaje #{game.signed.length + 1} · goles ocultos</p>
          <PlayerPhoto player={card} size="lg" key={card.id} />
          <h2>{card.flag} {card.name}</h2>
          <div className="decide">
            <button className="primary" onClick={onSign}>Fichar (+?)</button>
            <button className="ghost" onClick={onStand} disabled={game.signed.length === 0}>
              Plantarse ({fmt(currentTotal)})
            </button>
          </div>
        </section>
      )}

      {finished && (
        <EndScreen
          won={won}
          name={name}
          score={score}
          target={game.target}
          scoreText={`${fmt(score)} goles`}
          message={endMessage}
          onRestart={start}
          onBoard={() => setShowBoard(true)}
        />
      )}

      {game.signed.length > 0 && (
        <section className="board seleccion-board" aria-label="Jugadores fichados">
          {game.signed.map((p, i) => (
            <div key={`${p.id}-${i}`} className={`slot filled ${game.busted && i === game.signed.length - 1 ? 'bad' : ''}`}>
              <span className="slot-name">#{i + 1}</span>
              <span className="slot-result">
                <PlayerPhoto player={p} size="sm" />
                <b>{p.flag} {p.name}</b>
                <em>+{fmt(p.goals)}</em>
              </span>
            </div>
          ))}
        </section>
      )}

      {showBoard && (
        <Leaderboard
          results={results}
          demo={DEMO_RESULTS_SIN_PASARSE}
          highlightId={lastId}
          globalHighlightId={globalLastId}
          challenge="sin_pasarse"
          onClear={clearBoard}
          onClose={() => setShowBoard(false)}
        />
      )}
    </main>
  );
}
