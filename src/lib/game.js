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
