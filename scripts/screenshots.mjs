// Genera las capturas de docs/screenshots/ con Chrome headless (sin dependencias: usa el WebSocket
// integrado de Node para hablar el protocolo DevTools).
// Uso: npm run build && npx vite preview --port 4173 &   y luego   npm run screenshots
//      (opcional: node scripts/screenshots.mjs <url-base> <carpeta-salida>)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] ?? 'http://localhost:4173/';
const OUT = process.argv[3] ?? 'docs/screenshots';
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9444;
const PLAYER = 'Ana'; // nombre que aparece en las capturas
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(OUT, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'retos-shots-')); // perfil temporal: lo limpia el sistema
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' });

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const targets = await (await fetch(`http://localhost:${PORT}/json`)).json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* aún arrancando */ }
    await sleep(200);
  }
  throw new Error('No se pudo conectar con Chrome');
}

const ws = new WebSocket(await connect());
await new Promise((r) => ws.addEventListener('open', r));
let nextId = 1;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  pending.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
  ws.send(JSON.stringify({ id, method, params }));
});
// Ejecuta código async dentro de la página y devuelve su resultado.
const run = async (code) => {
  const r = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'error en la página');
  return r.result.value;
};
const VIEWS = { mobile: { width: 390, height: 844, dsf: 2 }, desktop: { width: 1280, height: 800, dsf: 1 } };
async function open(view, { name = true } = {}) {
  const v = VIEWS[view];
  await send('Emulation.setDeviceMetricsOverride', { width: v.width, height: v.height, deviceScaleFactor: v.dsf, mobile: false });
  await send('Page.navigate', { url: BASE });
  await sleep(600);
  await run(`localStorage.clear(); localStorage.setItem('reto-goleador-sonido-v1','off'); ${name ? `localStorage.setItem('reto-goleador-jugador-v1','${PLAYER}');` : ''}`);
  await send('Page.navigate', { url: BASE });
  await sleep(900);
  await run('await document.fonts.ready;');
}
async function shot(file) {
  await sleep(500);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
  writeFileSync(join(OUT, `${file}.jpg`), Buffer.from(data, 'base64'));
  console.log('  ✓', file);
}
// Utilidades que se inyectan en la página.
const H = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const until = async (fn, tries = 80) => { for (let i = 0; i < tries; i++) { if (fn()) return true; await sleep(150); } return false; };
`;
const pick = (index) => run(`${H} $$('.reto-card')[${index}].click(); await sleep(500);`);
const spinWheel = () => run(`${H} $$('button').find((b) => b.textContent.includes('Girar')).click(); await until(() => $('.card'), 120);`);
const placeSlots = (n, { board, pickLast = false }) => run(`${H}
  for (let k = 0; k < ${n}; k++) {
    const free = $$('${board} .slot').filter((x) => !x.disabled);
    if (!free.length) break;
    (${pickLast} ? free[free.length - 1] : free[0]).click(); await sleep(1100);
  }`);

try {
  console.log('Capturas en', OUT);
  // 1. Nombre
  await open('mobile', { name: false }); await shot('01-nombre');

  // 2. Menú de retos
  await open('mobile'); await shot('02-menu');
  await open('desktop'); await shot('desktop-menu');

  // 3-4. Reto Goleador (ruleta y tablero con banderas)
  await open('mobile'); await pick(0); await shot('03-goleador-ruleta');
  await spinWheel(); await placeSlots(7, { board: '.board' }); await shot('04-goleador-partida');
  await open('desktop'); await pick(0); await spinWheel(); await placeSlots(5, { board: '.board' }); await shot('desktop-goleador');

  // 5. Reto de Goles
  await open('mobile'); await pick(1); await placeSlots(5, { board: '.goles-board', pickLast: true }); await shot('05-goles');

  // 6. El Clásico a mitad de partida (tus 5 fichados y el Madrid desvelándose)
  await open('mobile'); await pick(2);
  await run(`${H} for (let k = 0; k < 5; k++) { $('.decide .primary').click(); await sleep(250); } await until(() => $('.card .hint')?.textContent.includes('jugador 3'), 120);`);
  await shot('06-clasico');

  // 7. El Millón
  await open('mobile'); await pick(3); await placeSlots(4, { board: '.goles-board', pickLast: true }); await shot('07-millon');

  // 8-9. Pantallas finales del Clásico: repite partidas hasta conseguir una victoria y una derrota
  const wanted = { victoria: false, derrota: false };
  for (let attempt = 0; attempt < 40 && !(wanted.victoria && wanted.derrota); attempt++) {
    await open('mobile'); await pick(2);
    const result = await run(`${H}
      let used = false;
      for (let k = 0; k < 60; k++) {
        if ($('.endscreen')) break;
        const keep = $('.decide .primary');
        if (keep) {
          const goals = Number(($('.card-goals b')?.textContent ?? '0').replace(/\\./g, ''));
          const disc = $('.discard');
          if (!used && disc && !disc.disabled && goals < 90) { disc.click(); used = true; } else keep.click();
        }
        await sleep(450);
      }
      await sleep(800);
      return $('.endscreen')?.classList.contains('win') ? 'victoria' : 'derrota';`);
    if (!wanted[result]) { wanted[result] = true; await shot(result === 'victoria' ? '08-victoria' : '09-derrota'); }
    console.log(`  partida ${attempt + 1}: ${result}`);
  }

  // 10. Clasificación (en escritorio se abre sola al terminar)
  await open('desktop'); await pick(2);
  await run(`${H} for (let k = 0; k < 60 && !$('.endscreen'); k++) { const b = $('.decide .primary'); if (b) b.click(); await sleep(450); } await sleep(900);`);
  await shot('desktop-clasificacion');
} finally {
  ws.close();
  chrome.kill();
}
