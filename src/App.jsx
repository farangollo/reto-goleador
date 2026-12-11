import { useState } from 'react';
import { loadName, saveName } from './storage.js';
import NamePrompt from './NamePrompt.jsx';
import Home from './Home.jsx';
import RetoGoleador from './RetoGoleador.jsx';
import RetoGoles from './RetoGoles.jsx';
import RetoClasico from './RetoClasico.jsx';
import RetoMillon from './RetoMillon.jsx';
import RetoSeleccion from './RetoSeleccion.jsx';

// Raíz: pide el nombre una vez, muestra el menú de retos y monta el reto elegido.
export default function App() {
  const [name, setName] = useState(() => loadName());
  const [screen, setScreen] = useState('home'); // home | goleador | goles | clasico | millon | seleccion
  const [renaming, setRenaming] = useState(false);

  function chooseName(n) {
    saveName(n);
    setName(n);
    setRenaming(false);
  }

  if (!name || renaming) {
    return (
      <main className="app">
        <header className="top"><h1>Retos Goleadores</h1></header>
        <NamePrompt initial={name} onSave={chooseName} onCancel={name ? () => setRenaming(false) : undefined} />
      </main>
    );
  }
  const home = () => setScreen('home');
  if (screen === 'goleador') return <RetoGoleador name={name} onName={chooseName} onHome={home} />;
  if (screen === 'goles') return <RetoGoles name={name} onName={chooseName} onHome={home} />;
  if (screen === 'millon') return <RetoMillon name={name} onName={chooseName} onHome={home} />;
  if (screen === 'clasico') return <RetoClasico name={name} onName={chooseName} onHome={home} />;
  if (screen === 'seleccion') return <RetoSeleccion name={name} onName={chooseName} onHome={home} />;
  return <Home name={name} onPick={setScreen} onRename={() => setRenaming(true)} />;
}
