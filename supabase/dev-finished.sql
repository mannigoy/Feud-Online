-- Dev only: room TEST2 with a finished 3-round game, for the Results page.
-- Needs schema.sql, 002_team_columns.sql and the seed. Run again to reset it.
-- Delete it before a playtest:
--   delete from feud.rooms where code = 'TEST2';
--   delete from feud.scores where player_name in ('Ana', 'Ben', 'Benjie');

delete from feud.rooms where code = 'TEST2';

with room as (
  insert into feud.rooms (code, status, rounds) values ('TEST2', 'playing', 3)
  returning id
), picked as (
  select array_agg(id order by id) as ids
  from (select id from feud.questions order by id limit 3) q
), joined as (
  insert into feud.players (room_id, name, role)
  select room.id, p.name, p.role
  from room, (values ('Ana', 'host'), ('Ben', 'guest')) as p (name, role)
)
insert into feud.game_state
  (room_id, round, total_rounds, question_id, used_question_ids, phase,
   host_score, guest_score, history)
select room.id, 3, 3, picked.ids[3], picked.ids, 'finished', 142, 97,
  jsonb_build_array(
    jsonb_build_object('round', 1, 'question_id', picked.ids[1], 'winner', 'host', 'points', 88),
    jsonb_build_object('round', 2, 'question_id', picked.ids[2], 'winner', 'guest', 'points', 97),
    jsonb_build_object('round', 3, 'question_id', picked.ids[3], 'winner', 'host', 'points', 54)
  )
from room, picked;
