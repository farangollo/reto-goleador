const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || 'https://narukltjomfyqyjmrkbt.supabase.co').replace(/\/$/, '');
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_LVy_M9ja95WUkQq8h0IpQg_NwP2kJkp';

const headers = () => ({
  apikey: SUPABASE_KEY,
  'Content-Type': 'application/json',
});

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

// Envía una partida terminada a Supabase. Nunca lanza excepción para no romper el juego offline.
export async function submitScore(challenge, result) {
  if (!isSupabaseConfigured || !challenge || !result) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/scores`, {
      method: 'POST',
      headers: { ...headers(), Prefer: 'return=representation' },
      body: JSON.stringify({
        challenge,
        name: result.name || 'Anónimo',
        score: Math.round(Number(result.score) || 0),
        target: Math.round(Number(result.target) || 0),
        won: Boolean(result.won),
        league: result.league ?? null,
        seed: Number.isFinite(result.seed) ? Math.trunc(result.seed) : 0,
      }),
    });
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  } catch {
    return null;
  }
}

// Lee el top global de un reto ordenado por puntuación descendente y antigüedad ascendente.
export async function fetchGlobalScores(challenge, limit = 10) {
  if (!isSupabaseConfigured || !challenge) return { ok: false, rows: [] };
  try {
    const url = `${SUPABASE_URL}/rest/v1/scores`
      + `?challenge=eq.${encodeURIComponent(challenge)}`
      + '&select=id,name,score,target,won,league,created_at'
      + `&order=score.desc,created_at.asc&limit=${limit}`;
    const res = await fetch(url, { headers: headers() });
    if (!res.ok) return { ok: false, rows: [] };
    const data = await res.json();
    if (!Array.isArray(data)) return { ok: false, rows: [] };
    return {
      ok: true,
      rows: data.map((r) => ({
        id: r.id,
        name: r.name,
        score: r.score,
        target: r.target,
        won: Boolean(r.won),
        league: r.league ?? null,
        date: r.created_at,
      })),
    };
  } catch {
    return { ok: false, rows: [] };
  }
}

// Calcula la posición global (1-based) de una puntuación concreta usando Content-Range.
export async function fetchGlobalRank(challenge, score) {
  if (!isSupabaseConfigured || !challenge || !Number.isFinite(score)) return null;
  try {
    const url = `${SUPABASE_URL}/rest/v1/scores`
      + `?challenge=eq.${encodeURIComponent(challenge)}`
      + `&score=gt.${Math.round(score)}`
      + '&select=id&limit=1';
    const res = await fetch(url, { headers: { ...headers(), Prefer: 'count=exact' } });
    if (!res.ok) return null;
    const range = res.headers.get('content-range');
    const totalAbove = range ? Number.parseInt(range.split('/')[1], 10) : NaN;
    return Number.isFinite(totalAbove) ? totalAbove + 1 : null;
  } catch {
    return null;
  }
}
