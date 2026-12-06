import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { loadProfile, safeColor } from "../lib/profile.js";
import { supabase } from "../lib/supabase.js";
import "../styles/Leaderboard.css";

const TOP = 10;
const RECENT = 10;
const MAX_ROWS = 1000;

// One row per player: wins, games, win rate and best score.
function rankPlayers(scores) {
  const byName = new Map();
  for (const s of scores) {
    // scores arrive newest first, so the first row seen has the newest colour.
    const p = byName.get(s.player_name) ?? {
      name: s.player_name,
      color: s.avatar_color,
      wins: 0,
      games: 0,
      best: 0,
    };
    p.games += 1;
    if (s.won) p.wins += 1;
    p.best = Math.max(p.best, s.points);
    byName.set(s.player_name, p);
  }
  return [...byName.values()]
    .map((p) => ({ ...p, rate: Math.round((p.wins / p.games) * 100) }))
    .sort((a, b) => b.wins - a.wins || b.rate - a.rate || b.best - a.best)
    .slice(0, TOP);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function profilePath(name) {
  return `/profile/${encodeURIComponent(name)}`;
}

function Player({ name, color, me }) {
  return (
    <span className="leaders-player">
      <span className="avatar leaders-avatar" style={{ background: safeColor(color, name) }} aria-hidden="true">
        {name.slice(0, 1).toUpperCase()}
      </span>
      <Link className="leaders-name" to={profilePath(name)}>
        {name}
      </Link>
      {me && <span className="leaders-you">(You)</span>}
    </span>
  );
}

function Leaderboard() {
  const [tab, setTab] = useState("top");
  const [scores, setScores] = useState(null);
  const [error, setError] = useState("");
  const myName = loadProfile()?.name;

  useEffect(() => {
    let ignore = false;
    supabase
      .from("scores")
      .select("id, player_name, points, won, avatar_color, created_at")
      .order("created_at", { ascending: false })
      .limit(MAX_ROWS)
      .then(({ data, error: queryError }) => {
        if (ignore) return;
        if (queryError) setError(queryError.message);
        else setScores(data);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <main className="leaders">
      <h1>Leaderboard</h1>

      <div className="leaders-filter" role="group" aria-label="Show">
        <button type="button" aria-pressed={tab === "top"} onClick={() => setTab("top")}>
          Top wins
        </button>
        <button type="button" aria-pressed={tab === "recent"} onClick={() => setTab("recent")}>
          Recent games
        </button>
      </div>

      {error && <p className="leaders-empty">{error}</p>}
      {!error && scores === null && <p className="leaders-empty">Loading…</p>}
      {scores?.length === 0 && (
        <p className="leaders-empty">No scores yet. Finish a game and save your score!</p>
      )}

      {scores?.length > 0 && tab === "top" && (
        <div className="leaders-table" role="table" aria-label="Top players">
          <div className="leaders-row leaders-head" role="row">
            <span role="columnheader">Rank</span>
            <span role="columnheader">Player</span>
            <span role="columnheader" className="num">Wins</span>
            <span role="columnheader" className="num col-games">Games</span>
            <span role="columnheader" className="num col-rate">Win %</span>
            <span role="columnheader" className="num">Best</span>
          </div>
          {rankPlayers(scores).map((p, i) => (
            <div
              key={p.name}
              role="row"
              className={p.name === myName ? "leaders-row leaders-me" : "leaders-row"}
            >
              <span role="cell">
                <span className="leaders-rank">{i + 1}</span>
              </span>
              <span role="cell">
                <Player name={p.name} color={p.color} me={p.name === myName} />
              </span>
              <span role="cell" className="num leaders-wins">{p.wins}</span>
              <span role="cell" className="num col-games">{p.games}</span>
              <span role="cell" className="num col-rate leaders-rate">{p.rate}%</span>
              <span role="cell" className="num">{p.best}</span>
            </div>
          ))}
        </div>
      )}

      {scores?.length > 0 && tab === "recent" && (
        <div className="leaders-table" role="table" aria-label="Recent games">
          <div className="leaders-row leaders-head leaders-recent" role="row">
            <span role="columnheader">Result</span>
            <span role="columnheader">Player</span>
            <span role="columnheader" className="num">Points</span>
            <span role="columnheader" className="num col-games">When</span>
          </div>
          {scores.slice(0, RECENT).map((s) => (
            <div key={s.id} role="row" className="leaders-row leaders-recent">
              <span role="cell">
                <span className={s.won ? "leaders-result leaders-won" : "leaders-result"}>
                  {s.won ? "W" : "L"}
                </span>
              </span>
              <span role="cell">
                <Player name={s.player_name} color={s.avatar_color} me={s.player_name === myName} />
              </span>
              <span role="cell" className="num leaders-wins">{s.points}</span>
              <span role="cell" className="num col-games">{formatDate(s.created_at)}</span>
            </div>
          ))}
        </div>
      )}

      <Link to="/">Back to lobby</Link>
    </main>
  );
}

export default Leaderboard;
