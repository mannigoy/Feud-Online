import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { usePlayer } from "../context/usePlayer.js";
import { useRoom } from "../hooks/useRoom.js";
import "./WaitingRoom.css";

function WaitingRoom() {
  const { code } = useParams();
  const { player } = usePlayer();
  const { room, players, error } = useRoom(code);
  const [copied, setCopied] = useState(false);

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

      {isHost ? (
        <button type="button" className="room-start" disabled={!guest}>
          Start game
        </button>
      ) : (
        <p className="room-hint">Waiting for {host?.name ?? "the host"} to start.</p>
      )}
    </main>
  );
}

export default WaitingRoom;
