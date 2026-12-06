import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

export function useRoom(code) {
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [error, setError] = useState("");

  // Load the room and the players in it.
  useEffect(() => {
    let ignore = false;
    async function load() {
      const { data: nextRoom, error: roomError } = await supabase
        .from("rooms")
        .select("id, code, status")
        .eq("code", code)
        .maybeSingle();
      if (roomError) throw roomError;
      if (!nextRoom) throw new Error(`There is no room ${code}.`);

      const { data: nextPlayers, error: playersError } = await supabase
        .from("players")
        .select("id, name, role")
        .eq("room_id", nextRoom.id)
        .order("joined_at");
      if (playersError) throw playersError;

      if (ignore) return;
      setRoom(nextRoom);
      setPlayers(nextPlayers);
    }
    load().catch((err) => {
      if (!ignore) setError(err.message);
    });
    return () => {
      ignore = true;
    };
  }, [code]);

  return { room, setRoom, players, error };
}
