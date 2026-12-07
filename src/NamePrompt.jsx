import { useState } from 'react';
import { cleanName, MAX_NAME } from './engine/leaderboard.js';

// Pide el nombre del jugador (se guarda para siempre en este navegador).
export default function NamePrompt({ initial = '', onSave, onCancel }) {
  const [value, setValue] = useState(initial);
  const name = cleanName(value);
  return (
    <section className="name-prompt" aria-label="Tu nombre">
      <h2>{initial ? 'Cambiar nombre' : '¿Cómo te llamas?'}</h2>
      <p className="muted">Aparecerá en la clasificación junto a tus récords.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (name) onSave(name); }}>
        <input
          autoFocus value={value} maxLength={MAX_NAME} placeholder="Tu nombre"
          aria-label="Nombre del jugador" onChange={(e) => setValue(e.target.value)}
        />
        <button className="primary" type="submit" disabled={!name}>Guardar</button>
        {onCancel && <button className="ghost" type="button" onClick={onCancel}>Cancelar</button>}
      </form>
    </section>
  );
}
