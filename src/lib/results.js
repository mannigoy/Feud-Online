import { getGameState, getPlayers, getRoomByCode } from "./game.js";
import { supabase } from "./supabase.js";

// Everything the Results page shows, in one object.
export async function loadResults(code) {
  const room = await getRoomByCode(code);
  const [players, game] = await Promise.all([
    getPlayers(room.id),
    getGameState(room.id),
  ]);

  const history = game.history ?? [];
  const ids = [...new Set(history.map((r) => r.question_id))];
  let textById = {};
  if (ids.length > 0) {
    const { data, error } = await supabase
      .from("questions")
      .select("id, text")
      .in("id", ids);
    if (error) throw error;
    textById = Object.fromEntries(data.map((q) => [q.id, q.text]));
  }

  // Which players already saved a score for this game, and their colour.
  const { data: saved, error: savedError } = await supabase
    .from("scores")
    .select("role, avatar_color")
    .eq("room_id", room.id);
  if (savedError) throw savedError;
  const savedColors = Object.fromEntries(saved.map((s) => [s.role, s.avatar_color]));

  return { room, players, game: { ...game, history }, textById, savedColors };
}

// "host", "guest", or null for a tie.
export function winnerOf(game) {
  if (game.host_score === game.guest_score) return null;
  return game.host_score > game.guest_score ? "host" : "guest";
}

const UNIQUE_VIOLATION = "23505";

// Saves one player's final score once, then marks the room finished.
export async function saveScore({ game, role, name, color }) {
  const mine = role === "host" ? game.host_score : game.guest_score;
  const theirs = role === "host" ? game.guest_score : game.host_score;
  const { error } = await supabase.from("scores").insert({
    room_id: game.room_id,
    role,
    player_name: name,
    points: mine,
    won: mine > theirs,
    ...(color && { avatar_color: color }),
  });
  // Saved already (a double tap, or the other tab): that is fine.
  if (error && error.code !== UNIQUE_VIOLATION) throw error;

  // The room is over. A room that is already finished is left alone by RLS.
  const room = await supabase
    .from("rooms")
    .update({ status: "finished" })
    .eq("id", game.room_id);
  if (room.error) throw room.error;
}
