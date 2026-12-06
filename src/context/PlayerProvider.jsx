import { useEffect, useState } from "react";
import { PlayerContext } from "./PlayerContext.js";

const KEY = "feud-player";

// sessionStorage belongs to one tab and survives a refresh.
function loadPlayer() {
  try {
    const saved = sessionStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function PlayerProvider({ children }) {
  // player: { name, role: "host" | "guest", code } or null
  const [player, setPlayer] = useState(loadPlayer);

  useEffect(() => {
    if (player) sessionStorage.setItem(KEY, JSON.stringify(player));
    else sessionStorage.removeItem(KEY);
  }, [player]);

  return (
    <PlayerContext value={{ player, setPlayer }}>
      {children}
    </PlayerContext>
  );
}

export default PlayerProvider;
