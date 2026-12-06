import { supabase } from "./supabase.js";

// The player's profile on this device: { name, color }.
const KEY = "feud-profile";

// Avatar colours that keep white initials readable on the dark design.
export const COLORS = ["#1e4fd8", "#e5383b", "#178a55", "#b86e00", "#7b3fb8", "#d1460b"];

export function loadProfile() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Private browsing can block storage; the score is saved anyway.
  }
}

// Every saved game for a name, newest first.
export async function loadGames(name) {
  const { data, error } = await supabase
    .from("scores")
    .select("id, room_id, role, points, won, avatar_color, created_at")
    .eq("player_name", name)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// The opponent's name and score for each game, by room id.
export async function loadOpponents(games) {
  const roomIds = [...new Set(games.map((g) => g.room_id).filter(Boolean))];
  if (roomIds.length === 0) return {};
  const [players, states] = await Promise.all([
    supabase.from("players").select("room_id, role, name").in("room_id", roomIds),
    supabase.from("game_state").select("room_id, host_score, guest_score").in("room_id", roomIds),
  ]);
  if (players.error) throw players.error;
  if (states.error) throw states.error;

  const opponents = {};
  for (const game of games) {
    const other = game.role === "host" ? "guest" : "host";
    const player = players.data.find((p) => p.room_id === game.room_id && p.role === other);
    const state = states.data.find((s) => s.room_id === game.room_id);
    opponents[game.id] = {
      name: player?.name ?? null,
      points: state ? state[`${other}_score`] : null,
    };
  }
  return opponents;
}

// A colour from storage or the database is drawn as a background, so only a
// plain #rrggbb colour is used; anything else falls back to the name's colour.
export function safeColor(color, name) {
  return /^#[0-9a-f]{6}$/i.test(color ?? "") ? color : defaultColor(name);
}

// The same name always starts with the same colour.
export function defaultColor(name) {
  let sum = 0;
  for (const ch of name) sum += ch.codePointAt(0);
  return COLORS[sum % COLORS.length];
}
