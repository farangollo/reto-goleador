import players from './data/goles200.json';
import { millonGame } from './engine/millon.js';
import { DEMO_RESULTS_MILLON } from './engine/leaderboard.js';
import { KEYS } from './storage.js';
import RetoSlots from './RetoSlots.jsx';

export default function RetoMillon(props) {
  return <RetoSlots {...props} engine={millonGame} players={players} title="El Millón" storageKey={KEYS.millon} challenge="millon" demo={DEMO_RESULTS_MILLON} />;
}
