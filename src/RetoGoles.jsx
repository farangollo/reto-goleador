import players from './data/goles200.json';
import { golesGame } from './engine/goles.js';
import { DEMO_RESULTS_GOLES } from './engine/leaderboard.js';
import { KEYS } from './storage.js';
import RetoSlots from './RetoSlots.jsx';

export default function RetoGoles(props) {
  return <RetoSlots {...props} engine={golesGame} players={players} title="Reto de Goles" storageKey={KEYS.goles} challenge="goles" demo={DEMO_RESULTS_GOLES} />;
}
