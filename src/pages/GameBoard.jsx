import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import AnswerBoard from "../components/AnswerBoard.jsx";
import ScoreBar from "../components/ScoreBar.jsx";
import Strikes from "../components/Strikes.jsx";
import { usePlayer } from "../context/usePlayer.js";
import { useGame } from "../hooks/useGame.js";
import { endRoom, finishGame, pickQuestion, updateGame } from "../lib/game.js";
import {
  applyGuess,
  canGuess,
  isFinalRound,
  nextRoundChanges,
  otherRole,
  roundsInGame,
} from "../lib/rules.js";
import "../styles/GameBoard.css";

const MESSAGES = {
  hit: (result) => `${result.answer.text}! +${result.answer.points}`,
  miss: () => "Strike!",
  "strike-out": () => "Three strikes! Your opponent can steal.",
  "steal-hit": (result) => `Stolen with ${result.answer.text}!`,
  "steal-miss": () => "The steal missed. The bank goes to your opponent.",
  "not-your-turn": () => "Wait for your turn.",
  duplicate: () => "That answer was already guessed. Try another.",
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
  const navigate = useNavigate();
  const { player, setPlayer } = usePlayer();
  const role = player?.role;
  const { room, game, setGame, players, question, answers, opponentLeft, error } =
    useGame(code, role);
  const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Both screens go to Results when the game is finished.
  const phase = game?.phase;
  useEffect(() => {
    if (phase === "finished") navigate(`/results/${code}`);
  }, [phase, code, navigate]);

  // No player in this tab (or a different room): back to the Lobby.
  if (!player || player.code !== code) return <Navigate to="/" replace />;
  if (error) {
    return (
      <main className="board">
        <p className="board-error">{error}</p>
        <Link to="/">Back to lobby</Link>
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
  const roundOver = game.phase === "round_over";

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    const result = applyGuess(game, answers, role, guess);
    if (result.outcome === "empty") return;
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

  // Only the host moves the game on, so it happens once.
  async function handleNextRound() {
    setBusy(true);
    setMessage("");
    try {
      let saved;
      if (isFinalRound(game)) {
        saved = await finishGame(game);
      } else {
        const questionId = await pickQuestion(game.used_question_ids);
        saved = await updateGame(game, nextRoundChanges(game, questionId));
      }
      if (saved) setGame(saved);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  // The other player is gone: close the room and go back to the Lobby.
  async function handleLeave() {
    try {
      await endRoom(room.id);
    } catch {
      // Leave anyway: the room is closed by the other player or by Results.
    }
    setPlayer(null);
    navigate("/");
  }

  return (
    <main className="board">
      <header className="board-head">
        <p className="board-round">
          Round {game.round} of {roundsInGame(game)} · Room {code}
        </p>
        <h1 className="board-question">{question.text}</h1>
      </header>

      <ScoreBar players={players} game={game} />

      <AnswerBoard answers={answers} revealed={game.revealed} showAll={roundOver} />

      <Strikes count={game.strikes} />

      <p className={isMyTurn ? "turn turn-mine" : "turn"} aria-live="polite">
        {turnText(game, game.active_player === role, activeName)}
      </p>

      {roundOver && role === "host" && (
        <button type="button" className="next" onClick={handleNextRound} disabled={busy}>
          {isFinalRound(game) ? "See results" : "Next round"}
        </button>
      )}
      {roundOver && role !== "host" && (
        <p className="board-note">Waiting for the host to continue.</p>
      )}
      {!roundOver && (
        <form className="guess" onSubmit={handleSubmit}>
          <input
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder={isMyTurn ? "Type your answer" : "Wait for your turn"}
            aria-label="Your answer"
            maxLength={40}
            disabled={!isMyTurn || busy}
          />
          <button type="submit" disabled={!isMyTurn || busy || !guess.trim()}>
            Guess
          </button>
        </form>
      )}
      {message && (
        <p className="board-message" aria-live="polite">
          {message}
        </p>
      )}

      {!opponentLeft && (
        <button
          type="button"
          className="board-leave"
          onClick={() => {
            if (window.confirm("Leave the game? It ends for both players.")) handleLeave();
          }}
        >
          Leave game
        </button>
      )}

      {opponentLeft && (
        <div className="left-banner" role="alert">
          <p>{players[otherRole(role)] ?? "Your opponent"} left the game.</p>
          <button type="button" onClick={handleLeave}>
            End game
          </button>
        </div>
      )}
    </main>
  );
}

export default GameBoard;
