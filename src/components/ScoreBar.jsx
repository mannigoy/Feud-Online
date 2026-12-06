import { useCountUp } from "../hooks/useCountUp.js";

function Points({ value }) {
  const shown = useCountUp(value);
  return <strong className="score-points">{shown}</strong>;
}

function Score({ name, points, active }) {
  return (
    <div className={active ? "score score-active" : "score"}>
      <span className="score-name">{name}</span>
      <Points value={points} />
    </div>
  );
}

function ScoreBar({ players, game }) {
  return (
    <div className="scores">
      <Score
        name={players.host}
        points={game.host_score}
        active={game.active_player === "host"}
      />
      <div className="bank">
        <span className="score-name">Bank</span>
        <Points value={game.bank} />
      </div>
      <Score
        name={players.guest}
        points={game.guest_score}
        active={game.active_player === "guest"}
      />
    </div>
  );
}

export default ScoreBar;
