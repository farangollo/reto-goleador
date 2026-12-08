# 🤝 Cómo contribuir

¡Gracias por querer mejorar Retos Goleadores! Se puede ayudar de muchas formas, no solo con código.

## Sin programar
- **Encontrar fallos:** [abre una incidencia](https://github.com/farangollo/reto-goleador/issues/new/choose) con el reto, qué hiciste,
  qué esperabas y qué pasó (y si fue en móvil u ordenador).
- **Corregir una cifra:** indica el jugador, el valor actual, el correcto y una fuente fiable.
- **Proponer un reto nuevo o un ajuste de dificultad.**

## Programando
Necesitas [Node.js](https://nodejs.org/) 20+.

```bash
git clone https://github.com/farangollo/reto-goleador.git
cd reto-goleador
npm install
npm run dev     # http://localhost:5173
npm test        # los tests deben pasar antes de abrir una PR
```

1. Haz un *fork*, crea una rama (`git checkout -b mi-cambio`) y haz commits pequeños y claros.
2. **La lógica va en `src/engine/` con tests** (`*.test.js`). Si cambias una regla o un dato, actualiza o añade el test.
3. Si tocas la dificultad, ejecuta el script `npm run calibrate:*` correspondiente y pon los resultados en la descripción.
4. Comprueba la pantalla **en móvil (≈ 375 × 667)**: el juego debe caber sin deslizar.
5. Abre la *pull request* explicando el qué y el porqué. Si cambias algo visual, adjunta una captura.

### Añadir un reto parecido a Goles o Millón
Crea un archivo en `src/engine/` con `makeSlotGame({ multipliers, maxDiscards, target })`, un envoltorio como
`src/RetoMillon.jsx`, una clave en `src/storage.js`, una tarjeta en `src/Home.jsx` y su ruta en `src/App.jsx`. Añade tests y un script
de calibración.

### Capturas
`npm run build`, sirve `dist/` (`npx vite preview --port 4173`) y ejecuta `npm run screenshots` (necesita Google Chrome; usa
`CHROME_PATH` si no está en la ruta por defecto).

### Imagen para compartir
`docs/social/preview.html` es la fuente de la imagen de 1280 × 640 que se ve al compartir el enlace; `npm run social` la regenera en `docs/social/preview.png`.

## Reglas básicas
- Sé amable y respetuoso en las incidencias y revisiones.
- No subas fotos de jugadores ni material con derechos de autor que no tengas permiso para compartir.
- Al contribuir aceptas que tu aportación se publique bajo la licencia [MIT](LICENSE) del proyecto.
