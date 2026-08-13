import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database>;

export async function createGame(
  supabase: Client,
  teamId: string,
  seasonId: string,
  input: { opponentName: string | null; gameDate: string },
) {
  const { data, error } = await supabase
    .from("games")
    .insert({
      team_id: teamId,
      season_id: seasonId,
      opponent_name: input.opponentName,
      game_date: input.gameDate,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function getGame(supabase: Client, gameId: string) {
  const { data, error } = await supabase.from("games").select("*").eq("id", gameId).single();
  if (error) throw error;
  return data;
}

export async function listGamesForTeam(supabase: Client, teamId: string, limit = 10) {
  const { data, error } = await supabase
    .from("games")
    .select("*")
    .eq("team_id", teamId)
    .order("game_date", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function getGamesForTeamSeason(supabase: Client, teamId: string, seasonId: string) {
  const { data, error } = await supabase
    .from("games")
    .select("*")
    .eq("team_id", teamId)
    .eq("season_id", seasonId);

  if (error) throw error;
  return data;
}

export async function updateGameScore(
  supabase: Client,
  gameId: string,
  input: { teamScore: number | null; opponentScore: number | null },
) {
  const { error } = await supabase
    .from("games")
    .update({ team_score: input.teamScore, opponent_score: input.opponentScore })
    .eq("id", gameId);

  if (error) throw error;
}
