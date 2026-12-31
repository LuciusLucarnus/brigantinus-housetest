import test from 'node:test';
import assert from 'node:assert/strict';
import { HOUSES, INTRO, QUESTIONS, QUESTION_HINT, SONG_COUNT } from '../src/data.js';

const allowedScenes = new Set(['island', 'storm', 'wilderness', 'depth', 'mind', 'crafts']);

test('genau 16 Fragen mit je 5 Antworten und festen IDs', () => {
  assert.equal(QUESTIONS.length, 16);
  assert.deepEqual(
    QUESTIONS.map((question) => question.id),
    Array.from({ length: 16 }, (_, index) => `q${index + 1}`),
  );
  for (const question of QUESTIONS) {
    assert.equal(question.choices.length, 5, question.id);
  }
});

test('jede Frage hat eine erlaubte Szene und einen Kamera-Shot', () => {
  for (const question of QUESTIONS) {
    assert.ok(allowedScenes.has(question.scene), `${question.id}: ${question.scene}`);
    assert.ok(Number.isInteger(question.shot) && question.shot >= 0);
  }
  const used = new Set(QUESTIONS.map((question) => question.scene));
  assert.deepEqual([...used].sort(), [...allowedScenes].sort());
});

test('Hinweis unter der Frage bleibt wortgleich erhalten', () => {
  assert.equal(QUESTION_HINT, '(Falls nichts auf dich zutrifft, wähle das, dass am besten passt)');
});

test('fünf Häuser in der verbindlichen Reihenfolge, ohne Haus der Nebel', () => {
  assert.deepEqual(
    HOUSES.map((house) => house.name),
    ['Haus des Sturms', 'Haus der Wildnis', 'Haus der Tiefe', 'Haus des Geistes', 'Haus der Zünfte'],
  );
  assert.equal(HOUSES.length, 5);
  assert.ok(HOUSES.every((house) => !/nebel/i.test(house.name)));
  assert.equal(HOUSES[0].motto, 'Wer wind sät, wird Sturm ernten.');
  assert.equal(HOUSES[3].motto, 'Es war einmal …');
});

test('Hausbeschreibungen enthalten Schwerpunkte, Gründer, Farben, Wappentier und Gemeinschaftsraum', () => {
  for (const house of HOUSES) {
    assert.ok(house.focus.length > 20, house.id);
    assert.ok(house.founder.length > 5, house.id);
    assert.ok(house.colors.includes('/'), house.id);
    assert.ok(house.animal.length > 3, house.id);
    assert.ok(house.room.split('. ').length >= 2, house.id);
    assert.ok(house.takeaway.length > 40, house.id);
    assert.match(house.crestBase, /^Crest-/);
  }
});

test('Songfrage enthält zehn Songs in fünf Paaren', () => {
  const songQuestion = QUESTIONS.find((question) => question.id === 'q4');
  assert.equal(songQuestion.kind, 'songs');
  assert.equal(SONG_COUNT, 10);
  const songs = songQuestion.choices.flat();
  assert.equal(songs.length, 10);
  assert.equal(new Set(songs.map((song) => `${song.title} – ${song.artist}`)).size, 10);
});

test('alte Tippfehler und Falschschreibungen sind entfernt', () => {
  const quizText = JSON.stringify(QUESTIONS.map(({ text, choices }) => ({ text, choices })));
  const forbidden = [
    /Muggel Schulfach/i,
    /Muggel Traumberuf/i,
    /Lieblings[\s-]+Muggel/i,
    /Lieblings[\s-]+(Film|Harry)/i,
    /Deads Poets/i,
    /Little Woman(?!e)/i,
    /Ironman/i,
    /Not Teamfähig/,
    /Nicht Teamfähig/,
    /freien lauf/,
    /zusammen hält/i,
    /du Alles verstehen/,
    /was unglaubliches/,
    /Repario/i,
    /den zu magst/i,
    /genannt werden wollen/i,
    /findet man dich am ehesten auf/i,
    /  +/,
    /Wildness/i,
  ];
  for (const pattern of forbidden) {
    assert.doesNotMatch(quizText, pattern, `Alter Fehler gefunden: ${pattern}`);
  }
  assert.match(quizText, /Muggel-Schulfach/);
  assert.match(quizText, /Dead Poets Society/);
  assert.match(quizText, /Little Women/);
  assert.match(quizText, /Nicht teamfähig/);
  assert.match(quizText, /Reparo/);
});

test('Intro nennt die Autorin, die Welt und den Ausschluss des Hauses der Nebel', () => {
  assert.match(INTRO.lead, /Asa Junix/);
  assert.match(INTRO.lead, /Brigantinus/);
  assert.match(INTRO.lead, /Einschätzung/);
  assert.match(INTRO.note, /Haus der Nebel/);
  assert.ok(!/Wildness/.test(INTRO.lead));
});
