import { useCallback, useEffect, useState } from "react";
import { getGameState, getPlayers, getRoomByCode, getRound } from "../lib/game.js";
import { otherRole } from "../lib/rules.js";
import { supabase } from "../lib/supabase.js";

// How long the other player may be gone (a refresh, a short drop)
// before the board says they left.
const LEAVE_GRACE_MS = 15000;

export function useGame(code, role) {
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState({});
  const [game, setGameRow] = useState(null);
  const [round, setRound] = useState(null);
  const [error, setError] = useState("");
  const [opponentLeft, setOpponentLeft] = useState(false);
  // Counting up makes the load effect read everything from the database again.
  const [reload, setReload] = useState(0);

  // Keep the newest game_state. An older row never replaces a newer one.
  const setGame = useCallback((next) => {
    setGameRow((prev) => (prev && prev.version > next.version ? prev : next));
  }, []);

  // Load the room, its players and its game_state.
  useEffect(() => {
    let ignore = false;
    async function load() {
      const nextRoom = await getRoomByCode(code);
      const [nextPlayers, nextGame] = await Promise.all([
        getPlayers(nextRoom.id),
        getGameState(nextRoom.id),
      ]);
      if (nextRoom.status === "finished" && nextGame.phase !== "finished") {
        throw new Error("This game has ended.");
      }
      if (ignore) return;
      setRoom(nextRoom);
      setPlayers(nextPlayers);
      setGame(nextGame);
    }
    load().catch((err) => {
      if (!ignore) setError(err.message);
    });
    return () => {
      ignore = true;
    };
  }, [code, reload, setGame]);

  // Every change to this room's game_state arrives here, on both screens.
  // Presence shows which players have this game open right now.
  const roomId = room?.id;
  useEffect(() => {
    if (!roomId || !role) return;
    let leftTimer = null;
    const channel = supabase
      .channel(`game-${roomId}`, { config: { presence: { key: role } } })
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "feud",
          table: "game_state",
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => setGame(payload.new),
      )
      .on("presence", { event: "sync" }, () => {
        const here = Object.keys(channel.presenceState());
        if (here.includes(otherRole(role))) {
          clearTimeout(leftTimer);
          leftTimer = null;
          setOpponentLeft(false);
        } else if (!leftTimer) {
          leftTimer = setTimeout(() => setOpponentLeft(true), LEAVE_GRACE_MS);
        }
      })
      .subscribe((status) => {
        // Joined, or joined again after a drop: moves made while this
        // screen was away never arrive as events, so read them now.
        if (status === "SUBSCRIBED") {
          setReload((n) => n + 1);
          channel.track({ online_at: new Date().toISOString() });
        }
      });
    return () => {
      clearTimeout(leftTimer);
      supabase.removeChannel(channel);
    };
  }, [roomId, role, setGame]);

  // Back online, or back to this tab after the phone slept: read again.
  useEffect(() => {
    function handleReturn() {
      if (document.visibilityState === "visible") setReload((n) => n + 1);
    }
    window.addEventListener("online", handleReturn);
    document.addEventListener("visibilitychange", handleReturn);
    return () => {
      window.removeEventListener("online", handleReturn);
      document.removeEventListener("visibilitychange", handleReturn);
    };
  }, []);

  // Load the question and answers whenever the round's question changes.
  const questionId = game?.question_id;
  useEffect(() => {
    if (!questionId) return;
    let ignore = false;
    getRound(questionId)
      .then((next) => {
        if (!ignore) setRound(next);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [questionId]);

  // A round loaded for an older question is not shown.
  const current = round?.questionId === questionId ? round : null;

  return {
    room,
    players,
    game,
    setGame,
    question: current?.question ?? null,
    answers: current?.answers ?? [],
    opponentLeft,
    error,
  };
}
