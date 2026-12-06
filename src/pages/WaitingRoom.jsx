import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { usePlayer } from "../context/usePlayer.js";
import { useRoom } from "../hooks/useRoom.js";
import { setRounds, startGame } from "../lib/rooms.js";
import "./WaitingRoom.css";
 
const ROUND_CHOICES = [1, 2, 3, 4, 5];

function WaitingRoom() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { player } = usePlayer();
  const { room, setRoom, players, error } = useRoom(code);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const status = room?.status;
  useEffect(() => {
    if (status === "playing") navigate(`/game/${code}`);
  }, [status, code, navigate]);

  // Only the two players of this room belong here.
  if (!player || player.code !== code) return <Navigate to="/" replace />;
  if (error) {
    return (
      <main className="room">
        <p className="room-error">{error}</p>
        <Link to="/">Back to lobby</Link>
      </main>
    );
  }
  if (!room) {
    return (
      <main className="room">
        <p>Loading room…</p>
      </main>
    );
  }

  const isHost = player.role === "host";
  const host = players.find((p) => p.role === "host");
  const guest = players.find((p) => p.role === "guest");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Copy can be blocked; the code is on screen to read out.
    }
  }

  async function handleRounds(e) {
    setBusy(true);
    setMessage("");
    try {
      setRoom(await setRounds(room.id, Number(e.target.value)));
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleStart() {
    setBusy(true);
    setMessage("");
    try {
      await startGame(room);
      navigate(`/game/${code}`);
    } catch (err) {
      setMessage(err.message);
      setBusy(false);
    }
  }


  return (
    <main className="room">
      <p className="room-label">Room code</p>
      <div className="room-code-row">
        <p className="room-code">{code}</p>
        <button type="button" className="room-copy" onClick={handleCopy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="room-hint">Tell the other player this code.</p>

      <ul className="room-players">
        <li>
          <span className="room-role">Host</span>
          {host?.name ?? "…"}
        </li>
        <li className={guest ? "" : "room-empty"}>
          <span className="room-role">Guest</span>
          {guest?.name ?? "Waiting for a player to join…"}
        </li>
      </ul>

      <div className="room-settings">
        <label htmlFor="rounds">Rounds</label>
        {isHost ? (
          <select id="rounds" value={room.rounds} onChange={handleRounds} disabled={busy}>
            {ROUND_CHOICES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        ) : (
          <output id="rounds">{room.rounds}</output>
        )}
      </div>

      {isHost ? (
        <button
          type="button"
          className="room-start"
          onClick={handleStart}
          disabled={!guest || busy}
        >
          Start game
        </button>
      ) : (
        <p className="room-hint">Waiting for {host?.name ?? "the host"} to start.</p>
      )}
      {message && (
        <p className="room-error" role="alert">
          {message}
        </p>
      )}
    </main>
  );
}

export default WaitingRoom;
