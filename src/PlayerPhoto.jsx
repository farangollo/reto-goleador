import { useState } from 'react';
import { photoUrl } from './engine/photos.js';
import Avatar from './Avatar.jsx';

const BASE = import.meta.env.VITE_PHOTOS_BASE || `${import.meta.env.BASE_URL}players/`; // funciona en raíz o subcarpeta

// Foto del jugador; si no existe el archivo, ilustración con los colores del país.
export default function PlayerPhoto({ player, size = 'lg' }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`photo ${size}`}>
      {failed ? (
        <Avatar player={player} />
      ) : (
        <img
          src={photoUrl(player, BASE)}
          alt={player.name}
          loading="eager"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
