// Fotos de jugadores: una imagen por jugador en public/players/<id>.jpg.
// Las fotos NO vienen incluidas: se añaden con imágenes propias o con licencia.
// La base se puede cambiar con VITE_PHOTOS_BASE (p. ej. un CDN propio).
export const DEFAULT_PHOTOS_BASE = '/players/';

export function photoUrl(player, base = DEFAULT_PHOTOS_BASE) {
  const b = base.endsWith('/') ? base : `${base}/`;
  return `${b}${encodeURIComponent(player.id)}.jpg`;
}

// Iniciales para el avatar de reserva: "Lionel Messi" -> "LM", "Pelé" -> "P".
export function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}
