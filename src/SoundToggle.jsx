import { useSyncExternalStore } from 'react';
import { isMuted, setMuted, subscribe, play } from './sound.js';

// Botón de sonido (icono). Se muestra en la cabecera de cada pantalla.
export default function SoundToggle() {
  const muted = useSyncExternalStore(subscribe, isMuted);
  return (
    <button
      className="ghost sound-btn" aria-pressed={!muted}
      aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'} title={muted ? 'Activar sonido' : 'Silenciar sonido'}
      onClick={() => { setMuted(!muted); if (muted) play('click'); }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none" />
        {muted ? <path d="m16 9 5 6m0-6-5 6" /> : <><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>}
      </svg>
    </button>
  );
}
