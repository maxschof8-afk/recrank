create table player_insights (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams (id) on delete cascade,
  player_id uuid not null references players (id) on delete cascade,
  season_id uuid not null references seasons (id) on delete cascade,
  lines jsonb not null default '[]'::jsonb,
  generated_at timestamptz not null default now(),
  unique (player_id, season_id)
);

create index player_insights_player_season_idx on player_insights (player_id, season_id);

alter table player_insights enable row level security;

create policy "coaches manage own player_insights" on player_insights
  for all
  using (exists (
    select 1 from teams t where t.id = player_insights.team_id and t.coach_id = auth.uid()
  ))
  with check (exists (
    select 1 from teams t where t.id = player_insights.team_id and t.coach_id = auth.uid()
  ));
