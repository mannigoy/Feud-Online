import { useEffect, useState } from "react";
import { getGameState, getPlayers, getRoomByCode, getRound } from "../lib/game.js";

export function useGame(code) {
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState({});
  const [game, setGame] = useState(null);
  const [round, setRound] = useState(null);
  const [error, setError] = useState("");

  // Load the room, its players and its game_state.
  useEffect(() => {
    let ignore = false;
    async function load() {
      const nextRoom = await getRoomByCode(code);
      const [nextPlayers, nextGame] = await Promise.all([
        getPlayers(nextRoom.id),
        getGameState(nextRoom.id),
      ]);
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
  }, [code]);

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
    error,
  };
}
