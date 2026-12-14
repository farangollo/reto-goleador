import { useEffect, useState } from 'react';
import { ranking, summary } from './engine/leaderboard.js';
import { fetchGlobalRank, fetchGlobalScores, isSupabaseConfigured } from './supabase.js';

const fmt = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });
const fmtDate = (iso) =>
  new Date(iso).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Leaderboard({
  results,
  demo = [],
  highlightId,
  globalHighlightId = null,
  challenge = null,
  onClear,
  onClose,
  showWon = false,
  winsLabel = 'Metas',
  scoreLabel = 'Goles',
}) {
  const hasGlobal = Boolean(challenge && isSupabaseConfigured);
  const [tab, setTab] = useState(hasGlobal ? 'global' : 'local');
  const [confirmClear, setConfirmClear] = useState(false);
  const [globalState, setGlobalState] = useState({ loading: hasGlobal, ok: true, rows: [], myPos: null });

  const rankedLocal = ranking([...demo, ...results]);
  const stats = summary(results);
  const topLocal = rankedLocal.slice(0, 10);
  const bestLocal = ranking(results)[0] ?? null;
  const localTarget = rankedLocal.find((r) => r.id === highlightId)
    ?? (bestLocal ? rankedLocal.find((r) => r.id === bestLocal.id) : null);
  const localInTop = localTarget ? topLocal.some((r) => r.id === localTarget.id) : false;
  const localPos = localTarget ? rankedLocal.indexOf(localTarget) + 1 : null;

  // Referencia de la partida del jugador para consultar su posición global si queda fuera del Top 10.
  const myRef = results.find((r) => r.id === highlightId) ?? bestLocal;

  useEffect(() => {
    if (!hasGlobal || tab !== 'global') return undefined;
    let cancelled = false;
    setGlobalState((s) => ({ ...s, loading: true }));
    fetchGlobalScores(challenge, 10).then(async ({ ok, rows }) => {
      if (cancelled) return;
      const inTop = globalHighlightId && rows.some((r) => r.id === globalHighlightId);
      let myPos = null;
      if (ok && !inTop && myRef) {
        const rank = await fetchGlobalRank(challenge, myRef.score);
        if (!cancelled && rank && rank > 10) myPos = rank;
      }
      if (!cancelled) setGlobalState({ loading: false, ok, rows, myPos });
    });
    return () => { cancelled = true; };
  }, [hasGlobal, tab, challenge, globalHighlightId, myRef?.id, myRef?.score]);

  const isGlobal = hasGlobal && tab === 'global';
  const topGlobal = globalState.rows.slice(0, 10);
  const activeRows = isGlobal ? topGlobal : topLocal;
  const activeHighlight = isGlobal ? globalHighlightId : localTarget?.id;

  const extraRow = isGlobal
    ? (globalState.myPos && myRef ? { pos: globalState.myPos, row: myRef } : null)
    : (!localInTop && localTarget ? { pos: localPos, row: localTarget } : null);

  return (
    <section className="leaderboard" aria-label="Clasificación">
      <div className="lb-head">
        <h2>Clasificación</h2>
        {hasGlobal && (
          <div className="lb-tabs" role="tablist" aria-label="Tipo de clasificación">
            <button
              role="tab"
              aria-selected={isGlobal}
              className={isGlobal ? 'chip on' : 'chip'}
              onClick={() => setTab('global')}
            >
              🌍 Global
            </button>
            <button
              role="tab"
              aria-selected={!isGlobal}
              className={!isGlobal ? 'chip on' : 'chip'}
              onClick={() => setTab('local')}
            >
              👤 Mis partidas
            </button>
          </div>
        )}
        {onClose && <button className="ghost lb-close" onClick={onClose}>Cerrar</button>}
      </div>

      {isGlobal ? (
        <>
          {globalState.loading && <p className="muted">Cargando clasificación global…</p>}
          {!globalState.loading && !globalState.ok && (
            <p className="muted">No se pudo conectar con la clasificación global. Puedes ver tus partidas locales.</p>
          )}
          {!globalState.loading && globalState.ok && globalState.rows.length === 0 && (
            <p className="muted">Todavía no hay partidas globales en este reto. ¡Sé el primero en puntuar!</p>
          )}
        </>
      ) : (
        <>
          {results.length === 0 && (
            <p className="muted">Estos son récords de ejemplo. Termina un reto y tu nombre aparecerá aquí.</p>
          )}
          {results.length > 0 && (
            <dl className="stats">
              <div><dt>Mejor</dt><dd>{fmt(stats.best)}</dd></div>
              <div><dt>Media</dt><dd>{fmt(stats.average)}</dd></div>
              <div><dt>Partidas</dt><dd>{stats.games}</dd></div>
              <div><dt>{winsLabel}</dt><dd>{stats.wins}</dd></div>
            </dl>
          )}
        </>
      )}

      {(!isGlobal || (!globalState.loading && topGlobal.length > 0)) && (
        <table>
          <thead>
            <tr><th>#</th><th>Jugador</th><th>{scoreLabel}</th>{showWon && <th>Ganó</th>}<th>Fecha</th></tr>
          </thead>
          <tbody>
            {activeRows.map((r, i) => (
              <tr key={r.id} className={r.id === activeHighlight ? 'me' : r.demo ? 'demo' : undefined}>
                <td>{i + 1}</td>
                <td>{r.name || '—'}</td>
                <td className="num">{fmt(r.score)}</td>
                {showWon && <td>{r.won ? '✓' : '—'}</td>}
                <td>{fmtDate(r.date)}</td>
              </tr>
            ))}
            {extraRow && (
              <tr className="me">
                <td>{extraRow.pos}</td>
                <td>{extraRow.row.name || '—'}</td>
                <td className="num">{fmt(extraRow.row.score)}</td>
                {showWon && <td>{extraRow.row.won ? '✓' : '—'}</td>}
                <td>{fmtDate(extraRow.row.date)}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {extraRow && (
        <p className="muted lb-mypos">Tu posición: <b>#{extraRow.pos}</b></p>
      )}

      {!isGlobal && results.length > 0 && (
        <div className="lb-actions">
          {confirmClear ? (
            <>
              <span className="muted">¿Borrar tus {stats.games} partidas guardadas?</span>
              <button className="danger" onClick={() => { onClear(); setConfirmClear(false); }}>Sí, borrar</button>
              <button className="ghost" onClick={() => setConfirmClear(false)}>Cancelar</button>
            </>
          ) : (
            <button className="ghost" onClick={() => setConfirmClear(true)}>Borrar mis partidas</button>
          )}
        </div>
      )}
    </section>
  );
}
