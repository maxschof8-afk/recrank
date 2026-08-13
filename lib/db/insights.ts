import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import type { InsightLine } from "@/lib/insights/generate";

type Client = SupabaseClient<Database>;

export async function getInsights(
  supabase: Client,
  playerId: string,
  seasonId: string,
): Promise<InsightLine[] | null> {
  // Reading insights must never break the card — any failure here (including
  // "table not found" during a not-yet-migrated environment) degrades to "no
  // insights yet" rather than a 500, same as an Anthropic generation failure.
  try {
    const { data, error } = await supabase
      .from("player_insights")
      .select("lines")
      .eq("player_id", playerId)
      .eq("season_id", seasonId)
      .maybeSingle();

    if (error) throw error;
    return (data?.lines as InsightLine[] | undefined) ?? null;
  } catch (error) {
    console.error("Failed to load player insights", error);
    return null;
  }
}

export async function upsertInsights(
  supabase: Client,
  teamId: string,
  playerId: string,
  seasonId: string,
  lines: InsightLine[],
) {
  const { error } = await supabase.from("player_insights").upsert(
    {
      team_id: teamId,
      player_id: playerId,
      season_id: seasonId,
      lines,
      generated_at: new Date().toISOString(),
    },
    { onConflict: "player_id,season_id" },
  );

  if (error) throw error;
}
