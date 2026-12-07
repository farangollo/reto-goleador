# Retos Goleadores

Juego web de retos de goleadores (React + Vite): Reto Goleador, Reto de Goles, El Clásico (Barça vs Madrid) y El Millón.

```bash
npm install
npm run dev      # servidor local
npm test         # tests del motor
npm run build    # genera dist/
```

- Las clasificaciones se guardan en el navegador de cada jugador (localStorage).
- Las fotos son opcionales: copia `public/players/<id>.jpg` (ver `fotos-necesarias.csv`). Sin foto se muestra una ilustración genérica.
- Datos: cifras de goles de BDFutbol y de la lista de goleadores del proyecto (ver `scripts/`).
