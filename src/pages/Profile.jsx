import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProfileForm from "../components/ProfileForm.jsx";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";
import { defaultColor, loadGames, loadOpponents, loadProfile } from "../lib/profile.js";
import "./Profile.css";

const RECENT = 5;

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatMonth(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

function resultOf(game, opponent) {
  if (game.won) return { letter: "W", label: "Won", className: "match-won" };
  if (opponent?.points === game.points) return { letter: "T", label: "Tie", className: "" };
  return { letter: "L", label: "Lost", className: "match-lost" };
}

function Profile() {
  const { name } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  // Counting up shows the newly saved colour without leaving the page.
  const [, setEdits] = useState(0);

  // Every saved game for this name, newest first, with the opponents.
  useEffect(() => {
    let ignore = false;
    loadGames(name)
      .then(async (games) => {
        const opponents = await loadOpponents(games.slice(0, RECENT));
        if (!ignore) setData({ name, games, opponents });
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [name]);

  if (error) {
    return (
      <main className="page">
        <p className="form-error">{error}</p>
        <Link to="/leaderboard">Leaderboard</Link>
      </main>
    );
  }
  // data.name lags behind name for a moment after the page moves to a new name.
  if (!data || data.name !== name) {
    return (
      <main className="page">
        <p>Loading profile…</p>
      </main>
    );
  }

  const { games: rows, opponents } = data;
  const profile = loadProfile();
  const isMe = profile?.name === name;
  const color = (isMe && profile.color) || rows[0]?.avatar_color || defaultColor(name);
  const games = rows.length;
  const wins = rows.filter((r) => r.won).length;
  const winRate = games > 0 ? Math.round((wins / games) * 100) : 0;
  const best = games > 0 ? Math.max(...rows.map((r) => r.points)) : 0;
  const since = games > 0 ? rows[games - 1].created_at : null;

  function handleSaved(newName) {
    setEditing(false);
    if (newName === name) setEdits((n) => n + 1);
    else navigate(`/profile/${encodeURIComponent(newName)}`);
  }

  return (
    <main className="page profile">
      <div className="profile-side">
        <Card className="profile-card">
          <span className="avatar profile-avatar" style={{ background: color }} aria-hidden="true">
            {name.slice(0, 1).toUpperCase()}
          </span>
          <div className="profile-name">
            <h1>{name}</h1>
            {since && <p>Playing since {formatMonth(since)}</p>}
          </div>

          {isMe && !editing && (
            <Button variant="secondary" onClick={() => setEditing(true)}>
              ✏️ Edit profile
            </Button>
          )}
          {isMe && editing && (
            <ProfileForm
              key={name}
              profile={{ name: profile.name, color: profile.color ?? color }}
              onSaved={handleSaved}
              onCancel={() => setEditing(false)}
            />
          )}
        </Card>

        <Card title="Stats">
          <dl className="profile-stats">
            <div>
              <dt>Games</dt>
              <dd>{games}</dd>
            </div>
            <div>
              <dt>Wins</dt>
              <dd>{wins}</dd>
            </div>
            <div>
              <dt>Win rate</dt>
              <dd>{winRate}%</dd>
            </div>
            <div>
              <dt>Best score</dt>
              <dd>{best}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card className="profile-history">
        <div className="profile-history-title">
          <h2>Recent games</h2>
          {games > 0 && <span>Last {Math.min(games, RECENT)} games</span>}
        </div>

        {games === 0 ? (
          <p className="profile-empty">No saved games for {name} yet.</p>
        ) : (
          <ol className="recent">
            {rows.slice(0, RECENT).map((r) => {
              const opponent = opponents[r.id];
              const result = resultOf(r, opponent);
              return (
                <li key={r.id} className={result.className}>
                  <span className="match-result" title={result.label}>
                    <span aria-hidden="true">{result.letter}</span>
                    <span className="sr-only">{result.label}</span>
                  </span>
                  <span className="match-info">
                    <span className="match-vs">
                      {opponent?.name ? `vs ${opponent.name}` : "Saved game"}
                    </span>
                    <span className="match-date">{formatDate(r.created_at)}</span>
                  </span>
                  <span className="match-score">
                    <span className="match-mine">{r.points}</span>
                    {opponent?.points != null && (
                      <>
                        <span className="match-dash">–</span>
                        <span>{opponent.points}</span>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </Card>
    </main>
  );
}

export default Profile;
