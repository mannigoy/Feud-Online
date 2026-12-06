-- Feud Online: columns the team added after schema.sql.
-- Safe to run more than once: whoever needs it first runs it.

-- Shane: the host picks the number of rounds in the Waiting Room.
alter table feud.rooms
  add column if not exists rounds int not null default 3
    check (rounds between 1 and 10);
alter table feud.game_state
  add column if not exists total_rounds int not null default 3
    check (total_rounds between 1 and 10);

-- Emman writes one entry per finished round; Gave's Results page shows them.
alter table feud.game_state
  add column if not exists history jsonb not null default '[]'::jsonb;

-- Gave: which game a score came from, who won, and the player's colour.
alter table feud.scores
  add column if not exists room_id uuid,
  add column if not exists role text check (role in ('host', 'guest')),
  add column if not exists won boolean not null default false,
  add column if not exists avatar_color text not null default '#2340a8';

-- The avatar colour is drawn as a background, so only a plain #rrggbb colour is allowed.
alter table feud.scores drop constraint if exists scores_avatar_color_hex;
alter table feud.scores add constraint scores_avatar_color_hex
  check (avatar_color ~ '^#[0-9a-fA-F]{6}$');

-- One saved score per player per game.
create unique index if not exists scores_one_per_player
  on feud.scores (room_id, role);

-- A score can only be saved for a game that has finished, and only as
-- that game's real result: the points and won must match game_state, and
-- the role must be one of the room's players. (Anyone can still save a
-- player's score under any name: there is no sign-in.)
drop policy if exists "add scores" on feud.scores;
create policy "add scores" on feud.scores for insert to anon
  with check (
    points between 0 and 1000
    and exists (
      select 1 from feud.game_state g
      where g.room_id = scores.room_id
        and g.phase = 'finished'
        and scores.points = case scores.role
          when 'host' then g.host_score else g.guest_score end
        and scores.won = case scores.role
          when 'host' then g.host_score > g.guest_score
          else g.guest_score > g.host_score end
    )
    and exists (
      select 1 from feud.players p
      where p.room_id = scores.room_id and p.role = scores.role
    )
  );
