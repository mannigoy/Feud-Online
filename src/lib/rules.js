import { findMatch, normalize } from "./match.js";
 
export const MAX_STRIKES = 3;
export const TOTAL_ROUNDS = 3;

export function otherRole(role) {
  return role === "host" ? "guest" : "host";
}
 
function scoreKey(role) {
  return role === "host" ? "host_score" : "guest_score";
}

export function canGuess(game, role) {
  return (
    game.active_player === role &&
    (game.phase === "guessing" || game.phase === "steal")
  );
}



// Works out what one guess does to the game. It writes nothing:
// the caller saves result.changes with updateGame().


export function applyGuess(game, answers, role, rawGuess) {
    const guess = normalize(rawGuess);
  if (!guess) return { outcome: "empty" };
  if (!canGuess(game, role)) return { outcome: "not-your-turn" };
// Already guessed, or a near match of an answer already on the board.
  const shown = answers.filter((answer) => game.revealed.includes(answer.id));
  if (game.guesses.includes(guess) || findMatch(guess, shown)) {
    return { outcome: "duplicate" };
  }

  const hidden = answers.filter((answer) => !game.revealed.includes(answer.id));
const match = findMatch(guess, hidden);
  let result;
  if (game.phase === "steal") result = steal(game, role, match);
  else if (match) result = hit(game, answers, role, match);
  else result = miss(game, role);
 
  result.changes.guesses = [...game.guesses, guess];
  return result;
}

function hit(game, answers, role, match) {
  const revealed = [...game.revealed, match.id];
  const bank = game.bank + match.points;
  const changes = { revealed, bank };
  if (revealed.length === answers.length) {
    changes.bank = 0;
    changes[scoreKey(role)] = game[scoreKey(role)] + bank;
    changes.phase = "round_over";
    changes.history = addRound(game, role, bank);
  }
  return { outcome: "hit", answer: match, changes };
}

function miss(game, role) {
  const strikes = game.strikes + 1;
   if (strikes >= MAX_STRIKES) {
    return {
      outcome: "strike-out",
      changes: { strikes, phase: "steal", active_player: otherRole(role) },
    };
  }
  return { outcome: "miss", changes: { strikes } };
  // The stealer gets one guess. A hit wins the bank plus that answer;
// a miss gives the bank to the player who built it.
function steal(game, role, match) {
  const winner = match ? role : otherRole(role);
  const won = game.bank + (match ? match.points : 0);
  const changes = {
    bank: 0,
    [scoreKey(winner)]: game[scoreKey(winner)] + won,
    phase: "round_over",
    history: addRound(game, winner, won),
  };
  if (match) changes.revealed = [...game.revealed, match.id];
  return { outcome: match ? "steal-hit" : "steal-miss", answer: match, changes };
}


}
// One line of the Results page's round breakdown.
function addRound(game, winner, points) {
  const entry = { round: game.round, question_id: game.question_id, winner, points };
  return [...(game.history ?? []), entry];
}
 
// total_rounds is set by the host in the Waiting Room (Shane).
export function roundsInGame(game) {
  return game.total_rounds ?? TOTAL_ROUNDS;
}
 
export function isFinalRound(game) {
  return game.round >= roundsInGame(game);
}
 
// Starts the next round with a new question. Players take turns starting.
export function nextRoundChanges(game, questionId) {
  const round = game.round + 1;
  return {
    round,
    question_id: questionId,
    used_question_ids: [...game.used_question_ids, questionId],
    revealed: [],
    guesses: [],
    strikes: 0,
    bank: 0,
    phase: "guessing",
    active_player: round % 2 === 1 ? "host" : "guest",
  };
}// One line of the Results page's round breakdown.
function addRound(game, winner, points) {
  const entry = { round: game.round, question_id: game.question_id, winner, points };
  return [...(game.history ?? []), entry];
}
 
// total_rounds is set by the host in the Waiting Room (Shane).
export function roundsInGame(game) {
  return game.total_rounds ?? TOTAL_ROUNDS;
}
 
export function isFinalRound(game) {
  return game.round >= roundsInGame(game);
}
 
// Starts the next round with a new question. Players take turns starting.
export function nextRoundChanges(game, questionId) {
  const round = game.round + 1;
  return {
    round,
    question_id: questionId,
    used_question_ids: [...game.used_question_ids, questionId],
    revealed: [],
    guesses: [],
    strikes: 0,
    bank: 0,
    phase: "guessing",
    active_player: round % 2 === 1 ? "host" : "guest",
  };
}
