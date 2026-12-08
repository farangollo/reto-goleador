# 📊 Datos: de dónde salen y qué limitaciones tienen

Todas las cifras de goles son **datos públicos** (estadísticas deportivas). Los datos del juego están en `src/data/`.

| Archivo | Se usa en | Contenido | Origen |
|---|---|---|---|
| `players.json` | Reto Goleador | 126 jugadores con 18 estadísticas (Champions, ligas, Selección, América, Mundiales, finales, cabeza, olímpicos…) | Datos de partida del proyecto + Raúl González (ver abajo) |
| `goles200.json` | Reto de Goles y El Millón | 200 goleadores con sus goles oficiales totales | Lista de goleadores históricos aportada para el proyecto (`scripts/goles200.txt`) |
| `clasico.json` | El Clásico | Los 100 máximos goleadores de Real Madrid y de FC Barcelona (goles oficiales, todas las competiciones) | [BDFutbol](https://www.bdfutbol.com/), `scripts/build-clasico.py` |
| `players.sample.json` | solo desarrollo | 52 jugadores ficticios para pruebas | Generados por `scripts/generate-players.mjs` |

## Cómo se generan
- `node scripts/build-goles200.mjs` convierte `scripts/goles200.txt` en `goles200.json` (y reutiliza banderas conocidas).
- `python3 -I scripts/build-clasico.py <carpeta>` lee las listas de BDFutbol de cada club, ordena por goles, toma los 100
  primeros y les pone el nombre con el que se conoce a cada jugador (Pirri, Quini…). Los datos descargados se tratan solo como
  datos, nunca se ejecutan.
- `npm run extract` rehace `players.json` a partir de los datos de partida y de `src/data/extra-players.json`.

## Limitaciones conocidas
- **Las cifras pueden variar uno o dos goles** entre fuentes (por ejemplo, Mariano Martín 132 en BDFutbol y 128 en otras;
  Santillana 289 frente a 290). Se ha usado una sola fuente por lista para que sean comparables.
- **Raúl González** no estaba en los datos de partida y se añadió a mano en `extra-players.json`. Sus goles en LaLiga (228),
  Selección (44), Champions (71) y de carrera (427) están contrastados; **Mundiales (5) y la final de Champions (2) son
  aproximaciones**, y Faltas, Penaltis, Cabeza y Olímpicos figuran como 0 por falta de dato. Cada valor lleva su fuente y su nivel
  de certeza en el propio archivo (campo `notes`).
- En `clasico.json` y `goles200.json` **"goles" son los goles oficiales totales** del jugador, no desglosados por competición.
- En el Reto de Goles se respetan los nombres de la lista original; "Baggio (Roberto)" se escribió como Roberto Baggio.
- **No hay fotos reales.** Cada jugador se muestra con una ilustración genérica generada por código (`src/Avatar.jsx`),
  con la camiseta del país o del club. Si tienes derecho a usar fotos, copia `public/players/<id>.jpg` (lista en
  `fotos-necesarias.csv`) y se mostrarán en lugar de la ilustración.

¿Has encontrado una cifra errónea? [Abre una incidencia](https://github.com/farangollo/reto-goleador/issues/new/choose)
indicando el jugador, la cifra que ves, la correcta y la fuente.
