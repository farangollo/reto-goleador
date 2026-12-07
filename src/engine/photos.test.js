import test from 'node:test';
import assert from 'node:assert/strict';
import { photoUrl, initials, DEFAULT_PHOTOS_BASE } from './photos.js';

test('photoUrl usa la base por defecto y el id del jugador', () => {
  assert.equal(photoUrl({ id: 'lionel-messi' }), `${DEFAULT_PHOTOS_BASE}lionel-messi.jpg`);
});

test('photoUrl respeta una base propia con o sin barra final', () => {
  assert.equal(photoUrl({ id: 'a' }, 'https://cdn.ejemplo.com/fotos'), 'https://cdn.ejemplo.com/fotos/a.jpg');
  assert.equal(photoUrl({ id: 'a' }, 'https://cdn.ejemplo.com/fotos/'), 'https://cdn.ejemplo.com/fotos/a.jpg');
});

test('photoUrl codifica caracteres especiales del id', () => {
  assert.equal(photoUrl({ id: 'a b' }, '/x/'), '/x/a%20b.jpg');
});

test('initials: nombre y apellido, un solo nombre y casos raros', () => {
  assert.equal(initials('Lionel Messi'), 'LM');
  assert.equal(initials('Pelé'), 'P');
  assert.equal(initials('Kylian  Mbappé Lottin'), 'KL');
  assert.equal(initials('   '), '?');
});
