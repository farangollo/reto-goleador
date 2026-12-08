<div align="center">

# ⚽ Retos Goleadores

**Cuatro retos de goleadores históricos del fútbol: reparte, ficha, descarta y multiplica.**
Gratis, sin registro, sin anuncios y desde cualquier navegador (móvil u ordenador).

### 👉 [**Jugar ahora: farangollo.github.io/reto-goleador**](https://farangollo.github.io/reto-goleador/) 👈

[![Publicado en GitHub Pages](https://github.com/farangollo/reto-goleador/actions/workflows/deploy.yml/badge.svg)](https://github.com/farangollo/reto-goleador/actions/workflows/deploy.yml)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green.svg)](LICENSE)
![Sin registro ni cookies](https://img.shields.io/badge/registro-no%20necesario-blue)
![React 19](https://img.shields.io/badge/React-19-61dafb)

<img src="docs/screenshots/desktop-menu.jpg" alt="Menú de retos en ordenador" width="760">

</div>

> 🇬🇧 **In English:** *Retos Goleadores* ("Goalscorer Challenges") is a free browser game of football-legend
> challenges: draw random all-time top scorers and place them in multiplier slots to reach a goal total.
> Four modes (including a Barça-vs-Madrid duel), 100 % client-side, works on phones and desktops. Play it at the link above.

---

## 🎮 Los cuatro retos

| Reto | Qué hay que hacer | Descartes | Dificultad real* |
|---|---|:---:|:---:|
| 🎯 **Reto Goleador** | Llegar a **15.000 goles** repartiendo jugadores en **17 casillas** (ligas, Champions, Mundiales…) con una **ruleta** que multiplica una liga ×5. | 0 | Casi imposible (≈ 0,03 %) |
| ⚽ **Reto de Goles** | Llegar a **30.000 goles** con **10 jugadores al azar** (de una lista de 200) colocados de **×1 a ×10**. | 3 | Muy difícil (≈ 1 %) |
| 🏆 **El Clásico** | **Que el Barça gane al Madrid**: ficha o descarta a tus 5 goleadores; después se desvelan los 5 del Madrid, al azar. | 1 | Difícil (≈ 26 %) |
| 💎 **El Millón** | Llegar a **900.000 goles** con 10 jugadores en casillas de **×100 a ×300**. | 1 | Muy difícil (≈ 2 %) |

<sub>*Probabilidad de ganar jugando con criterio, calculada simulando decenas de miles de partidas (ver [docs/COMO-JUGAR.md](docs/COMO-JUGAR.md#-dificultad-medida)).</sub>

Todas las reglas, ejemplos con números reales y consejos están en la **[guía de juego](docs/COMO-JUGAR.md)**.

## 📸 Capturas

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-nombre.jpg" width="200" alt="Pantalla para escribir tu nombre"><br><sub>Tu nombre, una sola vez</sub></td>
    <td align="center"><img src="docs/screenshots/02-menu.jpg" width="200" alt="Menú de retos"><br><sub>Menú de retos</sub></td>
    <td align="center"><img src="docs/screenshots/03-goleador-ruleta.jpg" width="200" alt="Ruleta de liga"><br><sub>Ruleta de liga</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/04-goleador-partida.jpg" width="200" alt="Reto Goleador con banderas de las ligas"><br><sub>Reto Goleador con banderas</sub></td>
    <td align="center"><img src="docs/screenshots/05-goles.jpg" width="200" alt="Reto de Goles"><br><sub>Reto de Goles (×1 a ×10)</sub></td>
    <td align="center"><img src="docs/screenshots/06-clasico.jpg" width="200" alt="El Clásico"><br><sub>El Clásico: Barça vs Madrid</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/07-millon.jpg" width="200" alt="El Millón"><br><sub>El Millón (×100 a ×300)</sub></td>
    <td align="center"><img src="docs/screenshots/08-victoria.jpg" width="200" alt="Pantalla de victoria"><br><sub>Victoria</sub></td>
    <td align="center"><img src="docs/screenshots/09-derrota.jpg" width="200" alt="Pantalla de derrota"><br><sub>Derrota</sub></td>
  </tr>
</table>

**En ordenador:**

<img src="docs/screenshots/desktop-goleador.jpg" alt="Reto Goleador en ordenador" width="760">
<img src="docs/screenshots/desktop-clasificacion.jpg" alt="Clasificación en ordenador" width="760">

## ✨ Características

- **4 modos de juego** con motor propio, multiplicadores y descartes distintos en cada uno.
- **Cientos de goleadores históricos** (Messi, Cristiano, Pelé, Raúl, Di Stéfano, César Rodríguez…) con sus estadísticas.
- **Pensado para el móvil:** cada pantalla cabe sin deslizar (probado desde 375 × 667).
- **Clasificación por reto** con tu nombre, estadísticas (mejor, media, victorias) y 10 récords de ejemplo para retarte.
- **Efectos de sonido** sintetizados en el navegador (ruleta, fichajes, victoria, derrota) con botón de silencio.
- **Banderas de las ligas** (Inglaterra, España, Italia, Alemania, Francia, Países Bajos) en vectores: se ven igual en Windows, Mac y móvil.
- **Sin registro, sin cookies, sin seguimiento:** tus datos se quedan en tu navegador.
- **Accesible:** etiquetas ARIA, foco visible por teclado y animaciones reducidas si tu sistema lo pide.

## 🚀 Ejecutarlo en local

Necesitas [Node.js](https://nodejs.org/) 20 o superior.

```bash
git clone https://github.com/farangollo/reto-goleador.git
cd reto-goleador
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
```

Otros comandos útiles:

```bash
npm test                  # 45 tests del motor de juego
npm run build             # genera la web estática en dist/
npm run calibrate:goles   # tasas de victoria del Reto de Goles
npm run calibrate:clasico # ... de El Clásico
npm run calibrate:millon  # ... de El Millón
npm run screenshots       # regenera las capturas de docs/screenshots (necesita Chrome)
```

Cada vez que se sube un cambio a `main`, GitHub Actions ejecuta los tests, compila y publica la web en GitHub Pages
(ver [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

## 🧱 Cómo está hecho

React 19 + Vite 7, sin backend. La lógica de cada reto es un **motor puro e inmutable** (`src/engine/`) con generador
aleatorio con semilla, testeado con el runner de Node. La interfaz solo pinta el estado.
Más detalle en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## 🔒 Privacidad

- No hay cuentas, servidor ni analítica. Tu nombre, tus partidas y el ajuste de sonido se guardan **solo en tu navegador**
  (`localStorage`); borrar los datos del sitio los elimina.
- Las clasificaciones **no se comparten** entre personas ni entre dispositivos.
- La web carga las tipografías *Oswald* e *Inter* desde Google Fonts, así que Google puede ver tu IP al cargarlas.

## 📊 Datos y créditos

Las cifras de goles proceden de BDFutbol (Real Madrid y FC Barcelona), del proyecto de partida y de listas históricas de
goleadores; detalle y limitaciones en [docs/DATOS.md](docs/DATOS.md). Las cifras pueden diferir en uno o dos goles de otras
fuentes. Los jugadores se muestran con **ilustraciones genéricas** (no son retratos reales) y las imágenes de victoria y derrota
están generadas con IA.

Este es un proyecto independiente de aficionados: **no está afiliado ni respaldado** por ningún club, liga, federación ni jugador.
Los nombres se usan solo de forma descriptiva.

## 🤝 Contribuir

¡Las ideas y los arreglos son bienvenidos! Lee la [guía de contribución](CONTRIBUTING.md) y abre una
[incidencia](https://github.com/farangollo/reto-goleador/issues/new/choose) si encuentras un fallo o quieres proponer un reto nuevo.

## 📄 Licencia

Código bajo licencia [MIT](LICENSE). Los datos de jugadores, nombres y marcas mencionados pertenecen a sus respectivos titulares.
