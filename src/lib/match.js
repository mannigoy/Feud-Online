// " The  Sun-screen! " -> "sunscreen"
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(a|an|the) /, "");
}

// How many single-letter edits turn a into b (Levenshtein distance).
export function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(
        above + 1,
        row[j - 1] + 1,
        diagonal + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      diagonal = above;
    }
  }
  return row[b.length];
}

// Short answers must be exact; longer ones allow small typos.
function allowedTypos(length) {
  if (length <= 3) return 0;
  if (length <= 6) return 1;
  return 2;
}

function isCloseMatch(guess, answerText) {
  const answer = normalize(answerText);
  if (guess === answer) return true;
  if (guess.replace(/s$/, "") === answer.replace(/s$/, "")) return true;
  return distance(guess, answer) <= allowedTypos(answer.length);
}

// The first answer the guess matches, or null.
export function findMatch(rawGuess, answers) {
  const guess = normalize(rawGuess);
  if (!guess) return null;
  return answers.find((answer) => isCloseMatch(guess, answer.text)) ?? null;
}
