// Wertung wie im Original: häufigste Antwort gewinnt. Bei Gleichstand entscheidet
// die letzte Antwort, wenn sie zu einem punktgleichen Haus gehört, sonst das erste Haus.
export function chooseWinner(scores, answers) {
  if (!Array.isArray(scores) || scores.length !== 5) {
    throw new TypeError('scores muss fünf Häuser enthalten');
  }
  const max = Math.max(...scores);
  const tied = scores.map((score, index) => (score === max ? index : -1)).filter((index) => index >= 0);
  if (tied.length === 1) return tied[0];

  const last = answers.length > 0 ? answers[answers.length - 1] : -1;
  return tied.includes(last) ? last : tied[0];
}

export function scoreAnswers(answers, questionCount = 16) {
  if (!Array.isArray(answers) || answers.length !== questionCount) {
    throw new RangeError(`Es müssen genau ${questionCount} Antworten sein`);
  }
  if (answers.some((answer) => !Number.isInteger(answer) || answer < 0 || answer > 4)) {
    throw new RangeError('Jede Antwort muss zwischen 0 und 4 liegen');
  }

  const scores = [0, 0, 0, 0, 0];
  answers.forEach((answer) => {
    scores[answer] += 1;
  });

  return { scores, winner: chooseWinner(scores, answers) };
}
