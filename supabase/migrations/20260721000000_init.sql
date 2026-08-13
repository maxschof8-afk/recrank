-- RecRank Phase 1 schema: teams, seasons, roster, games, and per-game stats.
-- Stats are stored as jsonb keyed by sport-pack stat keys so a new sport pack
-- never requires a schema migration.

create table teams (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  sport_pack_id text not null default 'flag-football',
  created_at timestamptz not null default now()
);

create table seasons (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams (id) on delete cascade,
  name text not null,
  start_date date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams (id) on delete cascade,
  first_name text not null,
  last_initial text,
  position text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table games (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams (id) on delete cascade,
  season_id uuid not null references seasons (id) on delete cascade,
  opponent_name text,
  game_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

create table game_stats (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games (id) on delete cascade,
  player_id uuid not null references players (id) on delete cascade,
  stats jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (game_id, player_id)
);

create index teams_coach_id_idx on teams (coach_id);
create index seasons_team_id_idx on seasons (team_id);
create index players_team_id_idx on players (team_id);
create index games_team_id_idx on games (team_id);
create index games_season_id_idx on games (season_id);
create index game_stats_game_id_idx on game_stats (game_id);
create index game_stats_player_id_idx on game_stats (player_id);

-- Row level security: a coach can only see/edit data under their own team(s).

alter table teams enable row level security;
alter table seasons enable row level security;
alter table players enable row level security;
alter table games enable row level security;
alter table game_stats enable row level security;

create policy "coaches manage own teams" on teams
  for all
  using (coach_id = auth.uid())
  with check (coach_id = auth.uid());

create policy "coaches manage own seasons" on seasons
  for all
  using (exists (
    select 1 from teams t where t.id = seasons.team_id and t.coach_id = auth.uid()
  ))
  with check (exists (
    select 1 from teams t where t.id = seasons.team_id and t.coach_id = auth.uid()
  ));

create policy "coaches manage own players" on players
  for all
  using (exists (
    select 1 from teams t where t.id = players.team_id and t.coach_id = auth.uid()
  ))
  with check (exists (
    select 1 from teams t where t.id = players.team_id and t.coach_id = auth.uid()
  ));

create policy "coaches manage own games" on games
  for all
  using (exists (
    select 1 from teams t where t.id = games.team_id and t.coach_id = auth.uid()
  ))
  with check (exists (
    select 1 from teams t where t.id = games.team_id and t.coach_id = auth.uid()
  ));

create policy "coaches manage own game_stats" on game_stats
  for all
  using (exists (
    select 1 from games g
    join teams t on t.id = g.team_id
    where g.id = game_stats.game_id and t.coach_id = auth.uid()
  ))
  with check (exists (
    select 1 from games g
    join teams t on t.id = g.team_id
    where g.id = game_stats.game_id and t.coach_id = auth.uid()
  ));
