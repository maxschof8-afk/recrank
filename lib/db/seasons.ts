import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database>;

export async function getActiveSeasonForTeam(supabase: Client, teamId: string) {
  const { data, error } = await supabase
    .from("seasons")
    .select("*")
    .eq("team_id", teamId)
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}
