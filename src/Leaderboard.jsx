import { useState } from 'react';
import { ranking, summary } from './engine/leaderboard.js';

const fmt = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });
const fmtDate = (iso) =>
  new Date(iso).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Leaderboard({ results, demo = [], highlightId, onClear, onClose, showWon = false, winsLabel = 'Metas', scoreLabel = 'Goles' }) {
  const [confirmClear, setConfirmClear] = useState(false);
  const ranked = ranking([...demo, ...results]);
  const stats = summary(results);
  const top = ranked.slice(0, 10);
  const lastInTop = top.some((r) => r.id === highlightId);
  const highlighted = ranked.find((r) => r.id === highlightId);
  const highlightedPos = highlighted ? ranked.indexOf(highlighted) + 1 : null;

  return (
    <section className="leaderboard" aria-label="Clasificación">
      <div className="lb-head">
        <h2>Clasificación</h2>
        {onClose && <button className="ghost lb-close" onClick={onClose}>Cerrar</button>}
      </div>
      {results.length === 0 && (
        <p className="muted">Estos son récords de ejemplo. Termina un reto y tu nombre aparecerá aquí.</p>
      )}
      {(
        <>
          {results.length > 0 && <dl className="stats">
            <div><dt>Mejor</dt><dd>{fmt(stats.best)}</dd></div>
            <div><dt>Media</dt><dd>{fmt(stats.average)}</dd></div>
            <div><dt>Partidas</dt><dd>{stats.games}</dd></div>
            <div><dt>{winsLabel}</dt><dd>{stats.wins}</dd></div>
          </dl>}
          <table>
            <thead>
              <tr><th>#</th><th>Jugador</th><th>{scoreLabel}</th>{showWon && <th>Ganó</th>}<th>Fecha</th></tr>
            </thead>
            <tbody>
              {top.map((r, i) => (
                <tr key={r.id} className={r.id === highlightId ? 'me' : r.demo ? 'demo' : undefined}>
                  <td>{i + 1}</td>
                  <td>{r.name || '—'}</td>
                  <td className="num">{fmt(r.score)}</td>
                  {showWon && <td>{r.won ? '✓' : '—'}</td>}
                  <td>{fmtDate(r.date)}</td>
                </tr>
              ))}
              {highlighted && !lastInTop && (
                <tr className="me">
                  <td>{highlightedPos}</td>
                  <td>{highlighted.name || '—'}</td>
                  <td className="num">{fmt(highlighted.score)}</td>
                  {showWon && <td>{highlighted.won ? '✓' : '—'}</td>}
                  <td>{fmtDate(highlighted.date)}</td>
                </tr>
              )}
            </tbody>
          </table>
          {results.length > 0 && <div className="lb-actions">
            {confirmClear ? (
              <>
                <span className="muted">¿Borrar tus {stats.games} partidas guardadas?</span>
                <button className="danger" onClick={() => { onClear(); setConfirmClear(false); }}>Sí, borrar</button>
                <button className="ghost" onClick={() => setConfirmClear(false)}>Cancelar</button>
              </>
            ) : (
              <button className="ghost" onClick={() => setConfirmClear(true)}>Borrar mis partidas</button>
            )}
          </div>}
        </>
      )}
    </section>
  );
}
