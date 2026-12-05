function Score({ name, points, active }) {
  return (
    <div className={active ? "score score-active" : "score"}>
      <span className="score-name">{name}</span>
      <strong className="score-points">{points}</strong>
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
        <strong className="score-points">{game.bank}</strong>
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
