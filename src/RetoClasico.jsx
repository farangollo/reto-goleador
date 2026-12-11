import { useEffect, useRef, useState } from 'react';
import data from './data/clasico.json';
import {
  createClasico, buildPools, currentCard, currentClub, sign, discard, canDiscard, totals, isFinished, isWon, isDraw, isMyTurn,
  rivalOf, CLUB_NAMES, MAX_DISCARDS, PER_CLUB,
} from './engine/clasico.js';
import { makeResult, addResult, DEMO_RESULTS_CLASICO } from './engine/leaderboard.js';
import { loadResults, saveResults, clearResults, KEYS } from './storage.js';
import { submitScore } from './supabase.js';
import NamePrompt from './NamePrompt.jsx';
import EndScreen from './EndScreen.jsx';
import Leaderboard from './Leaderboard.jsx';
import PlayerPhoto from './PlayerPhoto.jsx';
import SoundToggle from './SoundToggle.jsx';
import { play } from './sound.js';
import { useCountUp } from './useCountUp.js';

const players = buildPools(data);
const SIDE = 'barca'; // el reto es siempre: que el Barça gane al Madrid
const newGame = () => createClasico({ players, side: SIDE });
const fmt = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });
const RIVAL_MS = 1400; // cada jugador del rival se ve un momento antes de entrar en su plantilla

// Marcador enfrentado: tu equipo a la izquierda.
function Versus({ game }) {
  const t = totals(game);
  const mine = useCountUp(t[game.side], 700);
  const rival = useCountUp(t[rivalOf(game.side)], 700);
  const sum = Math.max(1, mine + rival);
  return (
    <section className="versus" aria-live="polite">
      <div className={`team club-${game.side}`}>
        <span className="label">{CLUB_NAMES[game.side]} · tú</span>
        <strong className="score">{fmt(mine)}</strong>
      </div>
      <div className="vs-bar" role="img" aria-label={`${fmt(mine)} contra ${fmt(rival)}`}>
        <i className={`club-${game.side}`} style={{ width: `${(mine / sum) * 100}%` }} />
        <i className={`club-${rivalOf(game.side)}`} style={{ width: `${(rival / sum) * 100}%` }} />
      </div>
      <div className={`team right club-${rivalOf(game.side)}`}>
        <span className="label">{CLUB_NAMES[rivalOf(game.side)]}</span>
        <strong className="score">{fmt(rival)}</strong>
      </div>
    </section>
  );
}

export default function RetoClasico({ name, onName, onHome }) {
  const [game, setGame] = useState(newGame);
  const [results, setResults] = useState(() => loadResults(KEYS.clasico));
  const [lastId, setLastId] = useState(null);
  const [globalLastId, setGlobalLastId] = useState(null);
  const [editingName, setEditingName] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const savedSeed = useRef(null);

  const finished = isFinished(game);
  const card = currentCard(game);
  const myTurn = isMyTurn(game);
  const clubNow = currentClub(game);
  const signed = game.step;
  const inProgress = (signed > 0 || game.discards < MAX_DISCARDS) && !finished;

  // Turno del rival: su jugador entra solo, sin posibilidad de descartarlo.
  useEffect(() => {
    if (finished || myTurn) return undefined;
    const id = setTimeout(() => { play('rival'); setGame((g) => (g && !isFinished(g) && !isMyTurn(g) ? sign(g) : g)); }, RIVAL_MS);
    return () => clearTimeout(id);
  }, [game, finished, myTurn]);

  // Al terminar se guarda el resultado (una sola vez por partida).
  useEffect(() => {
    if (!finished || savedSeed.current === game.seed) return;
    savedSeed.current = game.seed;
    const t = totals(game);
    const result = makeResult(
      { seed: game.seed, score: t[game.side], target: 0, won: isWon(game), league: game.side },
      new Date(), name,
    );
    setLastId(result.id);
    setGlobalLastId(null);
    submitScore('clasico', result).then((row) => { if (row?.id) setGlobalLastId(row.id); });
    setShowBoard(!window.matchMedia?.('(max-width: 640px)').matches);
    setResults((prev) => {
      const next = addResult(prev, result);
      saveResults(next, KEYS.clasico);
      return next;
    });
  }, [finished, game]); // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    setConfirmRestart(false);
    setLastId(null);
    setGlobalLastId(null);
    setGame(newGame());
  }

  function restart() {
    if (inProgress && !confirmRestart) { setConfirmRestart(true); return; }
    start();
  }

  const keep = () => { if (myTurn) { play('place'); setGame((g) => sign(g)); } };
  const skip = () => { if (canDiscard(game)) { play('discard'); setGame((g) => discard(g)); } };

  function clearBoard() {
    clearResults(KEYS.clasico);
    setResults([]);
    setLastId(null);
    setGlobalLastId(null);
  }

  const header = (
    <header className="top">
      <button className="ghost home-btn" onClick={onHome} aria-label="Volver al menú de retos">← Retos</button>
      <h1>El Clásico</h1>
      <p className="goal">Que el <b>Barça</b> gane al Madrid</p>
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
  );

  const overlays = (
    <>
      {editingName && (
        <NamePrompt initial={name} onSave={(n) => { onName(n); setEditingName(false); }} onCancel={() => setEditingName(false)} />
      )}
      {showBoard && (
        <Leaderboard
          results={results} demo={DEMO_RESULTS_CLASICO} highlightId={lastId} globalHighlightId={globalLastId} challenge="clasico" showWon winsLabel="Victorias"
          onClear={clearBoard} onClose={() => setShowBoard(false)}
        />
      )}
    </>
  );

  const t = totals(game);
  const draw = isDraw(game);
  const rivalClub = rivalOf(game.side);
  return (
    <main className="app clasico">
      {header}
      {overlays}
      <Versus game={game} />

      {!finished && card && (
        <section className={`card club-card club-${clubNow}`} aria-label="Jugador actual" key={`${clubNow}-${game.used[clubNow]}`}>
          <p className="hint">{myTurn ? `Tu jugador ${signed + 1} de ${PER_CLUB}` : `${CLUB_NAMES[rivalClub]} · jugador ${signed - PER_CLUB + 1} de ${PER_CLUB}`}</p>
          <PlayerPhoto player={card} size="lg" key={card.id} />
          <h2>{card.name}</h2>
          <p className="card-goals">
            <span className={`club-tag club-${card.club}`}>{CLUB_NAMES[card.club]}</span>
            <b>{fmt(card.goals)}</b> goles
          </p>
          {myTurn ? (
            <div className="decide">
              <button className="primary" onClick={keep}>Fichar</button>
              <button className="ghost discard" onClick={skip} disabled={!canDiscard(game)}>Descartar ({game.discards})</button>
            </div>
          ) : (
            <p className="muted rival-note">Desvelando al {CLUB_NAMES[rivalClub]}…</p>
          )}
        </section>
      )}

      {finished && (
        <EndScreen
          won={isWon(game)} name={name} score={t[game.side]} target={0} onRestart={start} onBoard={() => setShowBoard(true)}
          scoreText={<>{fmt(t[game.side])} <small>– {fmt(t[rivalClub])}</small></>}
          message={isWon(game)
            ? `${name}, ¡el ${CLUB_NAMES[game.side]} gana el Clásico!`
            : draw
              ? `${name}, empate a goles: no basta. Siempre queda un intento más.`
              : `${name}, el ${CLUB_NAMES[rivalClub]} se lleva el Clásico por ${fmt(t[rivalClub] - t[game.side])} goles.`}
        />
      )}

      <section className="duo" aria-label="Plantillas">
        {[game.side, rivalClub].map((club) => (
          <div key={club} className={`club-board club-${club}${club === clubNow ? ' active' : ''}`}>
            <h3>{CLUB_NAMES[club]}{club === game.side ? ' · tú' : ''}</h3>
            {Array.from({ length: PER_CLUB }, (_, i) => {
              const p = game.squads[club][i];
              return (
                <div key={i} className={p ? 'slot filled' : 'slot'}>
                  <span className="slot-name">{i + 1}</span>
                  {p && (
                    <span className="slot-result">
                      <PlayerPhoto player={p} size="sm" />
                      <b>{p.name}</b>
                      <em>{fmt(p.goals)}</em>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </section>
    </main>
  );
}
