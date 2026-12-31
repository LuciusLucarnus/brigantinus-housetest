import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseWinner, scoreAnswers } from '../src/scoring.js';

test('jedes Haus gewinnt bei einer klaren Mehrheit', () => {
  for (let house = 0; house < 5; house += 1) {
    const answers = Array(16).fill(house);
    assert.equal(scoreAnswers(answers).winner, house);
  }
});

test('gemischte Muster kippen das Ergebnis korrekt', () => {
  const pattern = [4, 0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 1, 2, 3, 4];
  assert.equal(scoreAnswers(pattern).winner, 4);

  const storm = [0, 0, 0, 1, 1, 2, 3, 4, 0, 0, 0, 1, 1, 2, 3, 4];
  assert.equal(scoreAnswers(storm).winner, 0);
});

test('Gleichstand: die letzte Antwort entscheidet, wenn sie punktgleich ist', () => {
  const lastWildnis = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 2, 1];
  const result = scoreAnswers(lastWildnis);
  assert.deepEqual(result.scores, [7, 7, 2, 0, 0]);
  assert.equal(result.winner, 1);
});

test('Gleichstand: letzte Antwort außerhalb der Spitze wählt das erste Haus', () => {
  const answers = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 2, 2, 2, 2];
  const result = scoreAnswers(answers);
  assert.deepEqual(result.scores, [6, 6, 4, 0, 0]);
  assert.equal(result.winner, 0);
});

test('Gleichstand: letzte Antwort bei zwei punktgleichen Häusern gewinnt', () => {
  const answers = [0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 1, 1, 2];
  const result = scoreAnswers(answers);
  assert.deepEqual(result.scores, [7, 2, 7, 0, 0]);
  assert.equal(result.winner, 2);
});

test('chooseWinner nutzt die erste Hausreihenfolge bei Gleichstand ohne letzte Stimme', () => {
  assert.equal(chooseWinner([4, 4, 4, 4, 0], [1, 2, 3, 4]), 0);
  assert.equal(chooseWinner([0, 2, 2, 5, 5], [0, 1, 2]), 3);
  assert.equal(chooseWinner([0, 2, 2, 5, 5], [0, 1, 2, 4, 4]), 4);
});

test('ungültige Eingaben werden abgewiesen', () => {
  assert.throws(() => scoreAnswers([0, 1]), RangeError);
  assert.throws(() => scoreAnswers(Array(16).fill(5)), RangeError);
  assert.throws(() => scoreAnswers(Array(16).fill(1.5)), RangeError);
  assert.throws(() => chooseWinner([1, 2, 3], []), TypeError);
});
