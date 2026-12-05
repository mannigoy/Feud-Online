import { useState } from "react";
import { Link } from "react-router-dom";
import "./Lobby.css";

function Lobby() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const cleanName = name.trim();

  function handleCreate(e) {
    e.preventDefault();
    if (!cleanName) {
      setError("Type your name first.");
      return;
    }
    setError("");
    console.log("create a room for", cleanName);
  }

  function handleJoin(e) {
    e.preventDefault();
    if (!cleanName) {
      setError("Type your name first.");
      return;
    }
    setError("");
    console.log("join", code, "as", cleanName);
  }

  return (
    <main className="lobby">
      <h1 className="lobby-title">Feud Online</h1>

      <label className="lobby-field">
        <span>Your name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          autoComplete="nickname"
          placeholder="Ana"
        />
      </label>

      <form className="lobby-card" onSubmit={handleCreate}>
        <h2>New game</h2>
        <button type="submit">Create room</button>
      </form>

      <form className="lobby-card" onSubmit={handleJoin}>
        <h2>Join a friend</h2>
        <input
          className="lobby-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Room code"
          aria-label="Room code"
          maxLength={8}
          autoCapitalize="characters"
          autoComplete="off"
        />
        <button type="submit">Join</button>
      </form>

      {error && (
        <p className="lobby-error" role="alert">
          {error}
        </p>
      )}

      <Link to="/leaderboard">View Leaderboard</Link>
    </main>
  );
}

export default Lobby;
