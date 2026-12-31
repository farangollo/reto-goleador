import { useState } from 'react';
import { loadName, saveName } from './storage.js';
import NamePrompt from './NamePrompt.jsx';
import Home from './Home.jsx';
import RetoGoleador from './RetoGoleador.jsx';
import RetoGoles from './RetoGoles.jsx';
import RetoClasico from './RetoClasico.jsx';
import RetoMillon from './RetoMillon.jsx';
import RetoSeleccion from './RetoSeleccion.jsx';
import RetoMayorMenor from './RetoMayorMenor.jsx';
import RetoSinPasarse from './RetoSinPasarse.jsx';
import RetoTrio from './RetoTrio.jsx';
import RetoMaestro from './RetoMaestro.jsx';

// Raíz: pide el nombre una vez, muestra el menú de retos y monta el reto elegido.
export default function App() {
  const [name, setName] = useState(() => loadName());
  const [screen, setScreen] = useState('home'); // home | goleador | goles | clasico | millon | seleccion | mayor_menor | sin_pasarse | trio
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
  if (screen === 'mayor_menor') return <RetoMayorMenor name={name} onName={chooseName} onHome={home} />;
  if (screen === 'sin_pasarse') return <RetoSinPasarse name={name} onName={chooseName} onHome={home} />;
  if (screen === 'trio') return <RetoTrio name={name} onName={chooseName} onHome={home} />;
  if (screen === 'maestro20k') return <RetoMaestro name={name} onName={chooseName} onHome={home} />;
  return <Home name={name} onPick={setScreen} onRename={() => setRenaming(true)} />;
}
