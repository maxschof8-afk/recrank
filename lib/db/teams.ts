import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database>;

export async function getTeamForCoach(supabase: Client, coachId: string) {
  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .eq("coach_id", coachId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createTeamWithFirstSeason(
  supabase: Client,
  coachId: string,
  teamName: string,
  sportPackId: string,
) {
  const { data: team, error: teamError } = await supabase
    .from("teams")
    .insert({ coach_id: coachId, name: teamName, sport_pack_id: sportPackId })
    .select("*")
    .single();

  if (teamError) throw teamError;

  const { error: seasonError } = await supabase.from("seasons").insert({
    team_id: team.id,
    name: "Season 1",
    start_date: new Date().toISOString().slice(0, 10),
    active: true,
  });

  if (seasonError) throw seasonError;

  return team;
}
