import { supabase } from "./supabase.js";

export async function getRoomByCode(code) {
  const { data, error } = await supabase
    .from("rooms")
    .select("id, code, status")
    .eq("code", code)
    .single();
  if (error) throw new Error(`Room ${code} was not found.`);
  return data;
}

// { host: "Ana", guest: "Ben" }
export async function getPlayers(roomId) {
  const { data, error } = await supabase
    .from("players")
    .select("name, role")
    .eq("room_id", roomId);
  if (error) throw error;
  return Object.fromEntries(data.map((p) => [p.role, p.name]));
}

export async function getGameState(roomId) {
  const { data, error } = await supabase
    .from("game_state")
    .select("*")
    .eq("room_id", roomId)
    .single();
  if (error) throw new Error("This game has not started yet.");
  return data;
}

// The question and its answers, best answer first.
export async function getRound(questionId) {
  const [question, answers] = await Promise.all([
    supabase.from("questions").select("id, text").eq("id", questionId).single(),
    supabase
      .from("answers")
      .select("id, text, points, rank")
      .eq("question_id", questionId)
      .order("rank"),
  ]);
  if (question.error) throw question.error;
  if (answers.error) throw answers.error;
  return { questionId, question: question.data, answers: answers.data };
}

// Saves changes only if nobody changed the game since this screen read it.
// Returns the saved row, or null when another write got there first.
export async function updateGame(game, changes) {
  const { data, error } = await supabase
    .from("game_state")
    .update({ ...changes, version: game.version + 1 })
    .eq("room_id", game.room_id)
    .eq("version", game.version)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// A random question this room has not played yet.
export async function pickQuestion(usedIds) {
  const { data, error } = await supabase.from("questions").select("id");
  if (error) throw error;
  const fresh = data.filter((q) => !usedIds.includes(q.id));
  const pool = fresh.length > 0 ? fresh : data;
  if (pool.length === 0) throw new Error("There are no questions yet.");
  return pool[Math.floor(Math.random() * pool.length)].id;
}

// Ends the game. Both screens then go to Results, where each player
// saves their own score and the room is closed (Gave's tasks).
// The server function checks that the last round is over (003_finish_game.sql).
// Returns the saved row, or null when another write got there first.
export async function finishGame(game) {
  const { data, error } = await supabase.rpc("finish_game", {
    p_room_id: game.room_id,
    p_version: game.version,
  });
  if (error) throw error;
  return data?.[0] ?? null;
}

// Closes a room when a player has left for good.
export async function endRoom(roomId) {
  const { error } = await supabase
    .from("rooms")
    .update({ status: "finished" })
    .eq("id", roomId);
  if (error) throw error;
}
