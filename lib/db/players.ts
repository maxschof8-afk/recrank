import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database>;

export async function getPlayersForTeam(supabase: Client, teamId: string) {
  const { data, error } = await supabase
    .from("players")
    .select("*")
    .eq("team_id", teamId)
    .order("active", { ascending: false })
    .order("first_name", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getPlayer(supabase: Client, playerId: string) {
  const { data, error } = await supabase
    .from("players")
    .select("*")
    .eq("id", playerId)
    .single();

  if (error) throw error;
  return data;
}

export interface PlayerInput {
  firstName: string;
  lastInitial: string | null;
  position: string | null;
  jerseyNumber: number | null;
}

export async function createPlayer(supabase: Client, teamId: string, input: PlayerInput) {
  const { error } = await supabase.from("players").insert({
    team_id: teamId,
    first_name: input.firstName,
    last_initial: input.lastInitial,
    position: input.position,
    jersey_number: input.jerseyNumber,
  });

  if (error) throw error;
}

export async function updatePlayer(supabase: Client, playerId: string, input: PlayerInput) {
  const { error } = await supabase
    .from("players")
    .update({
      first_name: input.firstName,
      last_initial: input.lastInitial,
      position: input.position,
      jersey_number: input.jerseyNumber,
    })
    .eq("id", playerId);

  if (error) throw error;
}

export async function setPlayerActive(supabase: Client, playerId: string, active: boolean) {
  const { error } = await supabase.from("players").update({ active }).eq("id", playerId);
  if (error) throw error;
}

export async function deletePlayer(supabase: Client, playerId: string) {
  const { error } = await supabase.from("players").delete().eq("id", playerId);
  if (error) throw error;
}
