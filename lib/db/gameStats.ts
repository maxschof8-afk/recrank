import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import type { StatLine } from "@/lib/rating/pwr";
import { getGamesForTeamSeason } from "./games";

type Client = SupabaseClient<Database>;

export async function getStatsForGame(supabase: Client, gameId: string) {
  const { data, error } = await supabase
    .from("game_stats")
    .select("*")
    .eq("game_id", gameId);

  if (error) throw error;

  const byPlayer: Record<string, StatLine> = {};
  for (const row of data) {
    byPlayer[row.player_id] = row.stats;
  }
  return byPlayer;
}

export async function saveGameStats(
  supabase: Client,
  gameId: string,
  rows: { playerId: string; stats: StatLine }[],
) {
  const { error } = await supabase
    .from("game_stats")
    .upsert(
      rows.map((row) => ({ game_id: gameId, player_id: row.playerId, stats: row.stats })),
      { onConflict: "game_id,player_id" },
    );

  if (error) throw error;
}

export async function getStatsForTeamSeason(supabase: Client, teamId: string, seasonId: string) {
  const games = await getGamesForTeamSeason(supabase, teamId, seasonId);
  if (games.length === 0) return {};

  const { data, error } = await supabase
    .from("game_stats")
    .select("player_id, stats")
    .in(
      "game_id",
      games.map((game) => game.id),
    );

  if (error) throw error;

  const byPlayer: Record<string, StatLine[]> = {};
  for (const row of data) {
    if (!byPlayer[row.player_id]) byPlayer[row.player_id] = [];
    byPlayer[row.player_id].push(row.stats);
  }
  return byPlayer;
}

// Unlike getStatsForTeamSeason, this returns each player's stat lines in true
// chronological order (oldest game first) — required for trend/first-game
// calculations, not just sums, where order doesn't matter.
export async function getOrderedStatsForTeamSeason(
  supabase: Client,
  teamId: string,
  seasonId: string,
): Promise<Record<string, StatLine[]>> {
  const games = await getGamesForTeamSeason(supabase, teamId, seasonId);
  if (games.length === 0) return {};

  const gamesByDateAsc = [...games].sort((a, b) => a.game_date.localeCompare(b.game_date));
  const gameOrder = new Map(gamesByDateAsc.map((game, index) => [game.id, index]));

  const { data, error } = await supabase
    .from("game_stats")
    .select("game_id, player_id, stats")
    .in(
      "game_id",
      games.map((game) => game.id),
    );

  if (error) throw error;

  const byPlayer: Record<string, { order: number; stats: StatLine }[]> = {};
  for (const row of data) {
    const order = gameOrder.get(row.game_id)!;
    (byPlayer[row.player_id] ??= []).push({ order, stats: row.stats });
  }

  const result: Record<string, StatLine[]> = {};
  for (const [playerId, entries] of Object.entries(byPlayer)) {
    result[playerId] = entries.sort((a, b) => a.order - b.order).map((entry) => entry.stats);
  }
  return result;
}
