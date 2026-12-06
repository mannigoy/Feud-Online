import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import "../styles/Leaderboard.css";

const LIMIT = 10;

// Midnight today, in the player's own time zone.
function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.toISOString();
}

function Leaderboard() {
  const [range, setRange] = useState("all");
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    let query = supabase
      .from("scores")
      .select("id, player_name, points, created_at")
      .order("points", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(LIMIT);
    if (range === "today") query = query.gte("created_at", startOfToday());

    query.then(({ data, error: queryError }) => {
      if (ignore) return;
      if (queryError) setError(queryError.message);
      else setRows(data);
    });
    return () => {
      ignore = true;
    };
  }, [range]);

  return (
    <main className="leaders">
      <h1>Leaderboard</h1>

      <div className="leaders-filter" role="group" aria-label="Show scores from">
        <button type="button" aria-pressed={range === "all"} onClick={() => setRange("all")}>
          All time
        </button>
        <button type="button" aria-pressed={range === "today"} onClick={() => setRange("today")}>
          Today
        </button>
      </div>

      {error && <p className="leaders-empty">{error}</p>}
      {!error && rows === null && <p className="leaders-empty">Loading…</p>}
      {rows?.length === 0 && <p className="leaders-empty">No scores yet. Play a game!</p>}
      {rows?.length > 0 && (
        <ol className="leaders-list">
          {rows.map((row, i) => (
            <li key={row.id}>
              <span className="leaders-rank">{i + 1}</span>
              <Link
                className="leaders-name"
                to={`/profile/${encodeURIComponent(row.player_name)}`}
              >
                {row.player_name}
              </Link>
              <span className="leaders-points">{row.points}</span>
            </li>
          ))}
        </ol>
      )}

      <Link to="/">Back to lobby</Link>
    </main>
  );
}

export default Leaderboard;
