# 🧱 Arquitectura

Web estática de una sola página: **React 19 + Vite 7**, sin backend. Todo corre en el navegador.

```
src/
├─ engine/            # lógica pura, sin React ni DOM (testeable con node --test)
│  ├─ rng.js          # generador aleatorio con semilla (mulberry32) y barajado
│  ├─ slotGame.js     # motor genérico "colocar jugadores en casillas con multiplicador"
│  ├─ goles.js        # Reto de Goles    = slotGame (×1…×10, 3 descartes, meta 30.000)
│  ├─ millon.js       # El Millón        = slotGame (×100…×300, 1 descarte, meta 900.000)
│  ├─ clasico.js      # El Clásico: Barça vs Madrid, 5+5 jugadores, fichar/descartar
│  ├─ game.js, deck.js, slots.js   # Reto Goleador: 17 casillas, ruleta de liga, mazo con calidad
│  ├─ leaderboard.js  # resultados, ranking, estadísticas y récords de ejemplo
│  └─ *.test.js       # 45 tests
├─ data/              # jugadores en JSON (ver docs/DATOS.md)
├─ App.jsx            # raíz: nombre, menú y navegación entre retos
├─ Home.jsx           # menú de retos
├─ RetoGoleador.jsx, RetoSlots.jsx (Goles/Millón), RetoGoles.jsx, RetoMillon.jsx, RetoClasico.jsx
├─ LeagueWheel.jsx, Leaderboard.jsx, EndScreen.jsx, NamePrompt.jsx
├─ Avatar.jsx, PlayerPhoto.jsx, Flag.jsx
├─ sound.js, SoundToggle.jsx          # efectos de sonido con Web Audio
└─ storage.js         # localStorage (nombre, clasificaciones por reto, sonido)
scripts/              # generación de datos, calibración de dificultad y capturas
docs/                 # documentación y capturas
```

## Decisiones de diseño

- **Motor puro e inmutable.** Cada jugada (`place`, `discard`, `sign`) devuelve un estado nuevo y lanza error si es inválida.
  La interfaz solo pinta el estado, de modo que todas las reglas se prueban sin navegador.
- **Aleatoriedad con semilla.** Cada partida se crea con una semilla: mismas semillas, mismas partidas. Permite pruebas y
  simulaciones reproducibles.
- **Motor genérico de casillas.** `slotGame.js` recibe `{ multipliers, maxDiscards, target }`; el Reto de Goles y El Millón son
  dos configuraciones del mismo motor y comparten pantalla (`RetoSlots.jsx`). Añadir un reto parecido son unas pocas líneas.
- **Dificultad medida, no supuesta.** `scripts/calibrate-*.mjs` simulan decenas de miles de partidas con varias estrategias
  y dan la probabilidad de ganar; las metas y bolsas de jugadores se ajustaron con ellos.
- **Sonido sin archivos.** `sound.js` sintetiza todos los efectos con Web Audio; no hay audio que licenciar ni descargar.
- **Móvil primero.** En pantallas estrechas el juego ocupa exactamente la altura de la ventana (`100dvh`) y las
  clasificaciones y pantallas finales se abren a pantalla completa.
- **Privacidad.** Solo `localStorage`; sin cuentas ni servidor. Las claves están en `src/storage.js`.

## Publicación

`.github/workflows/deploy.yml` instala dependencias, ejecuta `npm test`, hace `npm run build` y publica `dist/` en GitHub Pages
en cada subida a `main`. `vite.config.js` usa `base: './'` para que el sitio funcione en una subcarpeta.
