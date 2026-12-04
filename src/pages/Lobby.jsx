import { useState } from "react";
import LobbyHeader from './LobbyHeader.jsx'

const HOW_TO_PLAY_RULES = [
  "Enter your player name, then create a new room or join a friend's room with a 4–6 character code.",
  "Both players wait in the Waiting Room until the host starts the game.",
  "Take turns guessing the top survey answers to reveal slots and earn points.",
  "Three strikes pass control to your opponent for one chance to steal the round's points.",
  "Highest score after the final round wins and earns a spot on the leaderboard.",
];

function generateRoomCode(length = 5) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function Lobby() {

  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  function validateName() {
    const trimmedName = playerName.trim();
    if (!trimmedName) {
      setError("Please enter your player name first.");
      return null;
    }
    return trimmedName;
  }

  function handleCreateRoom(e) {
    e.preventDefault();
    setError("");
    setStatusMessage("");

    const trimmedName = validateName();
    if (!trimmedName) return;

    const newCode = generateRoomCode(5);
    setStatusMessage(`Created room ${newCode} as ${trimmedName}...`);
  }

  function handleJoinRoom(e) {
    e.preventDefault();
    setError("");
    setStatusMessage("");

    const trimmedName = validateName();
    if (!trimmedName) return;

    const normalizedCode = roomCode.trim().toUpperCase();
    if (!normalizedCode) {
      setError("Please enter a room code to join.");
      return;
    }
    if (normalizedCode.length < 4 || normalizedCode.length > 6) {
      setError("Room code must be 4 to 6 characters.");
      return;
    }

    setStatusMessage(`Joining room ${normalizedCode} as ${trimmedName}...`);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <LobbyHeader />

      <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-4 pt-24 pb-10">
        <header className="text-center">
          <h1 className="text-5xl font-extrabold tracking-tight text-amber-400 sm:text-6xl">
            Feud Online
          </h1>
          <p className="mt-2 text-base text-slate-300">
            1v1 online  ·  Survey says!
          </p>
        </header>

        <section className="rounded-lg border border-[#2E3D7A] bg-[#16224F] p-6 text-slate-900 shadow-sm">
          <label
            htmlFor="player-name"
            className="block text-xs font-semibold tracking-wider text-white uppercase"
          >
            Your Player Name
          </label>
          <input
            id="player-name"
            type="text"
            maxLength={24}
            value={playerName}
            onChange={(e) => {
              setPlayerName(e.target.value);
              if (error) setError("");
            }}
            placeholder="Enter your name..."
            className="mt-2 h-11 w-full rounded border border-[#2E3D7A] px-3.5 text-base text-white outline-none placeholder:text-slate-400 focus:border-slate-700"
          />

          {error && (
            <p role="alert" className="mt-3 text-sm font-medium text-red-600">
              {error}
            </p>
          )}
          {statusMessage && !error && (
            <p className="mt-3 text-sm font-medium text-emerald-700">
              {statusMessage}
            </p>
          )}

          <div className="mt-6 grid gap-6 border-t border-[#2E3D7A] pt-6 sm:grid-cols-2">
            <form onSubmit={handleCreateRoom} className="flex flex-col justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Create a Room
                </h2>
                <p className="mt-1 text-sm text-white">
                  Start a new room and share the generated code.
                </p>
              </div>
              <button
                type="submit"
                className="h-11 w-full cursor-pointer rounded bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
              >
                Create Room
              </button>
            </form>

            <form onSubmit={handleJoinRoom} className="flex flex-col justify-between gap-3">
              <div>
                <label
                  htmlFor="room-code"
                  className="block text-base font-semibold text-white"
                >
                  Join by Code
                </label>
                <input
                  id="room-code"
                  type="text"
                  maxLength={6}
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(e.target.value.toUpperCase());
                    if (error) setError("");
                  }}
                  placeholder="e.g. A7K9P"
                  className="mt-2 h-11 w-full rounded border border-slate-300 px-3.5 font-mono text-base tracking-widest text-slate-900 uppercase outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 focus:border-slate-700"
                />
              </div>
              <button
                type="submit"
                className="h-11 w-full cursor-pointer rounded border border-amber-600 bg-amber-400 px-4 text-sm font-medium text-slate-900 hover:bg-slate-50"
              >
                Join Room
              </button>
            </form>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-[#16224F] p-6 text-slate-900 shadow-sm">
          <h2 className="text-base font-semibold text-white">How to Play</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-white">
            {HOW_TO_PLAY_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}