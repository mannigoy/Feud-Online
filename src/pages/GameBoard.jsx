import { useState } from "react";
import { useParams } from "react-router-dom";
import { useEffect } from "react";
import { supabase } from "../lib/supabase.js";
import AnswerBoard from "../components/AnswerBoard.jsx";
import ScoreBar from "../components/ScoreBar.jsx";
import { usePlayer } from "../context/usePlayer.js";
import Strikes from "../components/Strikes.jsx";
import { useGame } from "../hooks/useGame.js";
import { updateGame } from "../lib/game.js";
import { applyGuess, canGuess } from "../lib/rules.js";
import "../styles/GameBoard.css";

const MESSAGES = {
  hit: (result) => `${result.answer.text}! +${result.answer.points}`,
  miss: () => "Strike!",
  "strike-out": () => "Three strikes! Your opponent can steal.",
   "steal-hit": (result) => `Stolen with ${result.answer.text}!`,
  "steal-miss": () => "The steal missed. The bank goes to your opponent.",
  "not-your-turn": () => "Wait for your turn.",
};
function turnText(game, isMine, activeName) {
  if (game.phase === "steal") {
    return isMine ? "Steal! One guess to take the bank." : `${activeName} is trying to steal…`;
  }
  if (game.phase === "round_over") return "Round over";
  return isMine ? "Your turn" : `${activeName}'s turn`;
}

function GameBoard() {
  const { code } = useParams();
 const { player } = usePlayer();
  const role = player?.role;
  const { game, setGame, players, question, answers, error } = useGame(code);
   const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (error) {
    return (
      <main className="board">
        <p className="board-error">{error}</p>
      </main>
    );
  }
  if (!game || !question) {
    return (
      <main className="board">
        <p>Loading game…</p>
      </main>
    );
  }
 const isMyTurn = canGuess(game, role);
  const activeName = players[game.active_player] ?? game.active_player;

  async function handleSubmit(e) {

    e.preventDefault();
     if (busy) return;
     const result = applyGuess(game, answers, role, guess);
    if (!result.changes) {
      setMessage(MESSAGES[result.outcome](result));
      return;
    }
    setBusy(true);
    try {
      const saved = await updateGame(game, result.changes);
      if (!saved) {
        setMessage("The board changed. Try again.");
        return;
      }
      setGame(saved);
      setGuess("");
      setMessage(MESSAGES[result.outcome](result));
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }
 

  useEffect(() => {
    supabase.from("questions").select("*", { count: "exact", head: true })
      .then(({ count, error }) => console.log("questions:", count, error));
  }, []);
  
  return (
   <main className="board">
      <header className="board-head">
        <p className="board-round">
          Round {game.round} · Room {code}
        </p>
        <h1 className="board-question">{question.text}</h1>
      </header>
 
      <ScoreBar players={players} game={game} />
 
      <AnswerBoard answers={answers} revealed={game.revealed} />

      <Strikes count={game.strikes} />
 
     <p className={isMyTurn ? "turn turn-mine" : "turn"} aria-live="polite">
       {turnText(game, game.active_player === role, activeName)}
      </p>
 
       <form className="guess" onSubmit={handleSubmit}>
        <input
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
       placeholder={isMyTurn ? "Type your answer" : "Wait for your turn"}
          aria-label="Your answer"
          maxLength={40}
          disabled={!isMyTurn || busy}
        />
        <button type="submit" disabled={busy}>
          Guess
        </button>
      </form>
      {message && (
        <p className="board-message" aria-live="polite">
          {message}
        </p>
      )}
    </main>
  );
}
export default GameBoard;