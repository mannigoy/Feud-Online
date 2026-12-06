import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import SaveScoreForm from "../components/SaveScoreForm.jsx";
import Button from "../components/ui/Button.jsx";
import { usePlayer } from "../context/usePlayer.js";
import { defaultColor } from "../lib/profile.js";
import { loadResults, winnerOf } from "../lib/results.js";
import "./Results.css";

const ROLES = ["host", "guest"];
const ROLE_NAMES = { host: "Host", guest: "Guest" };

function Results() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { player, setPlayer } = usePlayer();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [savedAs, setSavedAs] = useState("");

  useEffect(() => {
    let ignore = false;
    loadResults(code)
      .then((next) => {
        if (!ignore) setData(next);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [code]);

  // Forget this game's player so the Lobby starts fresh.
  function handlePlayAgain() {
    setPlayer(null);
    navigate("/");
  }

  if (error) {
    return (
      <main className="page">
        <p className="form-error">{error}</p>
        <Link to="/">Back to lobby</Link>
      </main>
    );
  }
  if (!data) {
    return (
      <main className="page">
        <p>Loading results…</p>
      </main>
    );
  }

  const { players, game, textById, savedColors } = data;
  if (game.phase !== "finished") {
    return (
      <main className="page">
        <p>This game is still being played.</p>
        <Link to={`/game/${code}`}>Back to the game</Link>
      </main>
    );
  }

  const winner = winnerOf(game);
  const nameOf = (role) => players[role] ?? ROLE_NAMES[role];
  // Only a player of this game, in their own tab, can save their score.
  const myRole = player?.code === code ? player.role : null;
  const isSaved = Boolean(myRole && savedColors[myRole]);

  function handleSaved(name, color) {
    setSavedAs(name);
    setData({ ...data, savedColors: { ...savedColors, [myRole]: color } });
  }

  return (
    <main className="page results">
      <header className="results-hero">
        <span className="results-trophy" aria-hidden="true">
          🏆
        </span>
        <h1 className="results-title">
          {winner ? `${nameOf(winner)} wins!` : "It's a tie!"}
        </h1>
        <p className="results-room">Room {code}</p>
      </header>

      <div className="results-scores">
        {ROLES.map((role, i) => (
          <div key={role} className="results-pair">
            {i === 1 && (
              <span className="results-vs" aria-hidden="true">
                VS
              </span>
            )}
            <div className={role === winner ? "results-score results-winner" : "results-score"}>
              <span
                className="avatar"
                style={{ background: savedColors[role] ?? defaultColor(nameOf(role)) }}
                aria-hidden="true"
              >
                {nameOf(role).slice(0, 1).toUpperCase()}
              </span>
              <span className="results-name">{nameOf(role)}</span>
              <strong className="results-points">{game[`${role}_score`]}</strong>
            </div>
          </div>
        ))}
      </div>

      {myRole && !isSaved && (
        <SaveScoreForm
          game={game}
          role={myRole}
          defaultName={player.name}
          onSaved={handleSaved}
        />
      )}
      {isSaved && (
        <p className="results-saved" role="status">
          {savedAs ? `Saved as ${savedAs}.` : "Your score is on the Leaderboard."}
        </p>
      )}

      {game.history.length > 0 && (
        <section className="results-breakdown" aria-label="Round by round">
          <table className="results-rounds">
            <thead>
              <tr>
                <th>Round</th>
                <th>Question</th>
                {ROLES.map((role) => (
                  <th key={role} className="num">
                    {nameOf(role)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {game.history.map((r) => (
                <tr key={r.round}>
                  <td className="results-round">{r.round}</td>
                  <td className="results-question">
                    {textById[r.question_id] ?? "Question removed"}
                  </td>
                  {ROLES.map((role) => (
                    <td
                      key={role}
                      className={role === r.winner ? "num results-took" : "num"}
                      data-label={nameOf(role)}
                    >
                      {role === r.winner ? r.points : 0}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <div className="results-actions">
        <Button onClick={handlePlayAgain}>🔁 Play again</Button>
        <Link className="btn btn-secondary" to="/leaderboard">
          Leaderboard
        </Link>
      </div>
    </main>
  );
}

export default Results;
