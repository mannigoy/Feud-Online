-- Feud Online: end a game.
-- The update policy on game_state does not allow phase = 'finished', so
-- "See results" failed. This function finishes the game on the server,
-- and only when the last round is really over. Safe to run more than once.

create or replace function feud.finish_game(p_room_id uuid, p_version int)
returns setof feud.game_state
language plpgsql
security definer
set search_path = feud, pg_temp
as $$
begin
  return query
    update feud.game_state
    set phase = 'finished', version = version + 1
    where room_id = p_room_id
      and version = p_version
      and phase = 'round_over'
      and round >= total_rounds
      -- The round count must be the one the host picked for the room,
      -- and that many rounds must have been played.
      and total_rounds = (
        select r.rounds from feud.rooms r
        where r.id = p_room_id and r.status = 'playing'
      )
      and jsonb_array_length(history) >= total_rounds
    returning *;
end;
$$;

revoke all on function feud.finish_game(uuid, int) from public;
grant execute on function feud.finish_game(uuid, int) to anon, authenticated;
