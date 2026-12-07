// Ilustración genérica de futbolista (no es un retrato real): camiseta con los colores del país.
// Piel, pelo y peinado salen de un hash del id, así que cada jugador siempre se ve igual.
const KITS = {
  '🇧🇷': ['#f7d117', '#0b8f3a'], '🇮🇹': ['#1e5bd8', '#ffffff'], '🇦🇷': ['#7cc7f0', '#ffffff'],
  '🇪🇸': ['#d62828', '#f7c600'], '🇩🇪': ['#f4f4f4', '#111111'], '🇫🇷': ['#1b3fa0', '#e63946'],
  '🇺🇾': ['#74b9ee', '#111111'], '🇳🇱': ['#f58220', '#1b2a6b'], '🇵🇹': ['#b3112e', '#0b6b3a'],
  '🇲🇽': ['#0b7a3b', '#ffffff'], '🇨🇱': ['#d62828', '#1b3fa0'], '🇨🇴': ['#f7d117', '#1b3fa0'],
  '🇨🇮': ['#f58220', '#0b8f3a'], '🇵🇱': ['#f4f4f4', '#d62828'], '🇪🇬': ['#c8102e', '#111111'],
  '🇸🇳': ['#0b8f3a', '#f7d117'], '🇳🇬': ['#0b8f3a', '#ffffff'], '🇩🇿': ['#f4f4f4', '#0b8f3a'],
  '🇲🇦': ['#c1272d', '#0b6b3a'], '🇧🇪': ['#c8102e', '#111111'], '🇳🇴': ['#c8102e', '#1b3fa0'],
  '🇰🇷': ['#d62828', '#1b3fa0'], '🇭🇷': ['#e63946', '#ffffff'], '🇨🇦': ['#d62828', '#ffffff'],
  '🇭🇺': ['#c8102e', '#0b6b3a'], '🇨🇲': ['#0b8f3a', '#d62828'], '🇱🇷': ['#1b3fa0', '#d62828'],
  '🇸🇪': ['#1b6ec2', '#f7d117'],
};
// Sin bandera conocida: combinación de camiseta según el jugador.
const GENERIC = [['#2e8a4d', '#f5c542'], ['#1b3fa0', '#f4f4f4'], ['#c8102e', '#f4f4f4'], ['#6b2fa0', '#f5c542'], ['#111111', '#f5c542'], ['#0b7a7a', '#f4f4f4']];
// Reto Clásico: la camiseta es la del club, no la del país.
const KIT_CLUB = { madrid: ['#f4f4f4', '#c9a227'], barca: ['#a50044', '#004d98'] };
const ENGLAND = ['#f4f4f4', '#1b3fa0'];
const SKINS = ['#f6d3b3', '#e8b98f', '#c98f63', '#a86b43', '#7a4a2d'];
const HAIRS = ['#1a1209', '#3b2412', '#6b4423', '#c9a24a', '#8a8a8a'];

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export default function Avatar({ player }) {
  const h = hash(player.id ?? player.name);
  const [main, trim] = KIT_CLUB[player.club] ?? KITS[player.flag] ?? (player.flag?.startsWith('🏴') ? ENGLAND : GENERIC[(h >>> 12) % GENERIC.length]);
  const skin = SKINS[h % SKINS.length];
  const hair = HAIRS[(h >>> 3) % HAIRS.length];
  const style = (h >>> 6) % 4; // 0 corto, 1 rizado, 2 calvo, 3 largo
  const number = (h >>> 9) % 11 + 1;
  const dark = main.toLowerCase() === '#f4f4f4' || main.toLowerCase() === '#f7d117' || main.toLowerCase() === '#7cc7f0' || main.toLowerCase() === '#74b9ee';
  const numColor = dark ? trim : '#ffffff';
  return (
    <svg viewBox="0 0 100 100" className="avatar" role="img" aria-label={player.name}>
      <defs>
        <radialGradient id={`bg-${h}`} cx="50%" cy="25%" r="80%">
          <stop offset="0" stopColor="#2a5a35" /><stop offset="1" stopColor="#07110a" />
        </radialGradient>
        <clipPath id={`c-${h}`}><circle cx="50" cy="50" r="50" /></clipPath>
      </defs>
      <g clipPath={`url(#c-${h})`}>
        <rect width="100" height="100" fill={`url(#bg-${h})`} />
        <path d="M0 78 Q50 70 100 78 V100 H0Z" fill="#0f3a1d" opacity=".7" />
        {/* camiseta */}
        <path d="M14 100 Q16 68 36 64 L50 70 L64 64 Q84 68 86 100Z" fill={main} />
        <path d="M36 64 L50 70 L64 64 L60 60 H40Z" fill={trim} />
        <path d="M14 100 Q15 80 21 72 L27 76 Q23 88 24 100Z M86 100 Q85 80 79 72 L73 76 Q77 88 76 100Z" fill={trim} opacity=".9" />
        <text x="50" y="89" textAnchor="middle" fontSize="17" fontWeight="800" fontFamily="Oswald, Impact, sans-serif" fill={numColor}>{number}</text>
        {/* cuello y cabeza */}
        <rect x="43" y="52" width="14" height="14" rx="5" fill={skin} />
        <ellipse cx="50" cy="40" rx="15" ry="18" fill={skin} />
        <ellipse cx="35.5" cy="41" rx="2.6" ry="4" fill={skin} /><ellipse cx="64.5" cy="41" rx="2.6" ry="4" fill={skin} />
        {/* pelo */}
        {style === 0 && <path d="M35 36 Q36 20 50 20 Q64 20 65 36 Q58 27 50 28 Q42 27 35 36Z" fill={hair} />}
        {style === 1 && <g fill={hair}><circle cx="38" cy="26" r="7" /><circle cx="50" cy="22" r="8" /><circle cx="62" cy="26" r="7" /><circle cx="35" cy="34" r="5" /><circle cx="65" cy="34" r="5" /></g>}
        {style === 3 && <path d="M34 42 Q30 18 50 19 Q70 18 66 42 Q64 28 50 27 Q36 28 34 42Z M34 40 L32 56 Q38 52 36 42Z M66 40 L68 56 Q62 52 64 42Z" fill={hair} />}
        {/* cara */}
        <circle cx="44" cy="41" r="1.7" fill="#1a1209" /><circle cx="56" cy="41" r="1.7" fill="#1a1209" />
        <path d="M44 49 Q50 53 56 49" stroke="#1a1209" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
