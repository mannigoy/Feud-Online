import { supabase } from "./supabase.js";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 5;

const UNIQUE_VIOLATION = "23505";
const NOT_ALLOWED = "42501";

export function makeCode(length = CODE_LENGTH) {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return code;
}

async function addPlayer(roomId, name, role) {
  const { error } = await supabase
    .from("players")
    .insert({ room_id: roomId, name, role });
  return error;
}

export async function createRoom(name) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = makeCode();
    const { data: room, error } = await supabase
      .from("rooms")
      .insert({ code })
      .select("id, code")
      .single();
    if (error?.code === UNIQUE_VIOLATION) continue; // code taken: try another
    if (error) throw error;

    const playerError = await addPlayer(room.id, name, "host");
    if (playerError) throw playerError;
    return room;
  }
  throw new Error("Could not make a room code. Try again.");
}


// " ab-c d2 " -> "ABCD2"
export function cleanCode(text) {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export async function joinRoom(rawCode, name) {
  const code = cleanCode(rawCode);
  if (!/^[A-Z0-9]{4,6}$/.test(code)) {
    throw new Error("Room codes are 4 to 6 letters and numbers.");
  }
 
  const { data: room, error } = await supabase
    .from("rooms")
    .select("id, code, status")
    .eq("code", code)
    .maybeSingle();
  if (error) throw error;
  if (!room) throw new Error(`There is no room ${code}.`);
  if (room.status !== "waiting") {
    throw new Error(`Room ${code} has already started or finished.`);
  }
 
  const { count, error: countError } = await supabase
    .from("players")
    .select("*", { count: "exact", head: true })
    .eq("room_id", room.id);
  if (countError) throw countError;
  if (count >= 2) throw new Error(`Room ${code} is full.`);
 
  const joinError = await addPlayer(room.id, name, "guest");
  if (joinError?.code === UNIQUE_VIOLATION) throw new Error(`Room ${code} is full.`);
  if (joinError?.code === NOT_ALLOWED) {
    throw new Error(`Room ${code} has already started or finished.`);
  }
  if (joinError) throw joinError;
  return room;
}

export async function setRounds(roomId, rounds) {
  const { data, error } = await supabase
    .from("rooms")
    .update({ rounds })
    .eq("id", roomId)
    .select("id, code, status, rounds")
    .single();
  if (error) throw error;
  return data;
}

 
async function randomQuestionId() {
  const { data, error } = await supabase.from("questions").select("id");
  if (error) throw error;
  if (data.length === 0) {
    throw new Error("There are no questions yet. Gave's seed adds them.");
  }
  return data[Math.floor(Math.random() * data.length)].id;
}
export async function startGame(room) {
  const questionId = await randomQuestionId();
  const { error } = await supabase.from("game_state").insert({
    room_id: room.id,
    question_id: questionId,
    used_question_ids: [questionId],
    total_rounds: room.rounds,
  });
  if (error && error.code !== UNIQUE_VIOLATION) throw error;
 
  const { error: roomError } = await supabase
    .from("rooms")
    .update({ status: "playing" })
    .eq("id", room.id);
  if (roomError) throw roomError;
}