import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

export function useRoom(code) {
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Load the room and the players in it.
  useEffect(() => {
    let ignore = false;
    async function load() {
      const { data: nextRoom, error: roomError } = await supabase
        .from("rooms")
        .select("id, code, status, rounds")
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
  }, [code, reload]);
 
  const roomId = room?.id;
  useEffect(() => {
    if (!roomId) return;
    const channel = supabase
      .channel(`room-${roomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "feud",
          table: "players",
          filter: `room_id=eq.${roomId}`,
        },
        () => setReload((n) => n + 1),
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "feud",
          table: "rooms",
          filter: `id=eq.${roomId}`,
        },
        (payload) => setRoom(payload.new),
      )
      .subscribe((status) => {
        // Joined, or joined again after a drop: catch up on what was missed.
        if (status === "SUBSCRIBED") setReload((n) => n + 1);
      });
    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  return { room, setRoom, players, error };
}
