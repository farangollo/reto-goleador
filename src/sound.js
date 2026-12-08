// Efectos de sonido sintetizados con Web Audio (sin archivos de audio, sin derechos).
// El audio solo arranca tras un gesto del usuario; el silencio se recuerda entre visitas.
const KEY = 'reto-goleador-sonido-v1';
const listeners = new Set();
let ctx = null;
let muted = (() => { try { return window.localStorage.getItem(KEY) === 'off'; } catch { return false; } })();

export const isMuted = () => muted;
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export function setMuted(value) {
  muted = !!value;
  try { window.localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch { /* sin almacenamiento */ }
  listeners.forEach((fn) => fn());
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Nota con envolvente rápida; `to` desliza la frecuencia.
function tone(c, { freq, dur = 0.12, type = 'sine', vol = 0.18, at = 0, to }) {
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Ruido filtrado (silbido/golpe de aire).
function swoosh(c, { dur = 0.2, vol = 0.12, from = 2400, to = 300, at = 0 }) {
  const t0 = c.currentTime + at;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t0);
}

const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5;

const SOUNDS = {
  click: (c) => tone(c, { freq: 700, to: 1000, dur: 0.06, type: 'triangle', vol: 0.14 }),
  place: (c) => { // fichar / colocar: "plop" + moneda
    tone(c, { freq: 260, to: 520, dur: 0.1, type: 'triangle', vol: 0.2 });
    tone(c, { freq: 988, dur: 0.09, type: 'square', vol: 0.07, at: 0.08 });
    tone(c, { freq: 1319, dur: 0.16, type: 'square', vol: 0.07, at: 0.15 });
  },
  discard: (c) => { swoosh(c, { dur: 0.22, from: 3200, to: 250, vol: 0.14 }); tone(c, { freq: 220, to: 110, dur: 0.18, type: 'sawtooth', vol: 0.08 }); },
  tick: (c) => tone(c, { freq: 1500, dur: 0.03, type: 'square', vol: 0.06 }),
  land: (c) => [C5, E5, G5, C6].forEach((f, i) => tone(c, { freq: f, dur: 0.22, type: 'triangle', vol: 0.16, at: i * 0.08 })),
  rival: (c) => { tone(c, { freq: 140, to: 70, dur: 0.22, type: 'sine', vol: 0.3 }); swoosh(c, { dur: 0.25, from: 600, to: 1800, vol: 0.07 }); },
  win: (c) => { // fanfarria ascendente y acorde final
    [C5, E5, G5, C6, E6].forEach((f, i) => tone(c, { freq: f, dur: 0.2, type: 'square', vol: 0.09, at: i * 0.11 }));
    [C5, E5, G5, C6].forEach((f) => tone(c, { freq: f, dur: 0.9, type: 'triangle', vol: 0.13, at: 0.6 }));
  },
  lose: (c) => { // tres notas descendentes y un golpe grave
    [392, 330, 262].forEach((f, i) => tone(c, { freq: f, dur: 0.32, type: 'sawtooth', vol: 0.09, at: i * 0.26 }));
    tone(c, { freq: 98, to: 55, dur: 0.7, type: 'sine', vol: 0.25, at: 0.8 });
  },
};

export function play(name) {
  if (muted) return;
  try {
    const c = audio();
    if (c && SOUNDS[name]) SOUNDS[name](c);
  } catch { /* el sonido nunca debe romper el juego */ }
}
