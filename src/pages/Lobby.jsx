import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePlayer } from "../context/usePlayer.js";
import { createRoom, joinRoom } from "../lib/rooms.js";
import LobbyHeader from "./LobbyHeader.jsx";
import "./Lobby.css";
 
const RULES = [
  "- Two players, one survey question per round.",
  "- Name the most popular answers to fill the board and the bank.",
  "- Three wrong answers, and your opponent gets one guess to steal the bank.",
  "- Most points after the last round wins.",
];

function Lobby() {
  const navigate = useNavigate();
  const { setPlayer } = usePlayer();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const cleanName = name.trim();

  async function handleCreate(e) {
    e.preventDefault();
    if (!cleanName) {
      setError("Type your name first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const room = await createRoom(cleanName);
      setPlayer({ name: cleanName, role: "host", code: room.code });
      navigate(`/room/${room.code}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function handleJoin(e) {
    e.preventDefault();
    if (!cleanName) {
      setError("Type your name first.");
      return;
    }
    setBusy(true);
    setError("");
        try {
      const room = await joinRoom(code, cleanName);
      setPlayer({ name: cleanName, role: "guest", code: room.code });
      navigate(`/room/${room.code}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="lobby">
      <LobbyHeader />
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
        <button type="submit" disabled={busy}>
          Create room
        </button>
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
        <button type="submit" disabled={busy}>
          Join
        </button>
      </form>

      {error && (
        <p className="lobby-error" role="alert">
          {error}
        </p>
      )}

      <section className="lobby-rules">
        <h2>How to play</h2>
        <ol>
          {RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
      </section>
 
      <Link to="/leaderboard">View Leaderboard</Link>
    </main>
  );
}

export default Lobby;
