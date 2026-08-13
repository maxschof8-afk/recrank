"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { getActiveSeasonForTeam } from "@/lib/db/seasons";
import { getPlayersForTeam } from "@/lib/db/players";
import { getSportPack } from "@/lib/sports/registry";
import { createGame, updateGameScore } from "@/lib/db/games";
import { getOrderedStatsForTeamSeason, saveGameStats } from "@/lib/db/gameStats";
import { upsertInsights } from "@/lib/db/insights";
import { computeHighlightTotals } from "@/lib/rating/aggregate";
import { computeInsightFacts } from "@/lib/insights/facts";
import { generateInsightLines } from "@/lib/insights/generate";

async function requireTeam() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const team = await getTeamForCoach(supabase, user.id);
  if (!team) redirect("/onboarding/team");

  return { supabase, team };
}

export async function startGame(formData: FormData) {
  const { supabase, team } = await requireTeam();

  const season = await getActiveSeasonForTeam(supabase, team.id);
  if (!season) redirect("/dashboard");

  const opponentName = (formData.get("opponentName") as string) || null;
  const gameDate = formData.get("gameDate") as string;

  const game = await createGame(supabase, team.id, season.id, { opponentName, gameDate });
  redirect(`/games/${game.id}`);
}

function parseScore(formData: FormData, name: string): number | null {
  const raw = formData.get(name);
  return raw === null || raw === "" ? null : Number(raw);
}

export async function saveStats(gameId: string, formData: FormData) {
  const { supabase, team } = await requireTeam();
  const pack = getSportPack(team.sport_pack_id);
  const playerIds = formData.getAll("playerIds") as string[];

  const rows = playerIds.map((playerId) => {
    const stats: Record<string, number> = {};
    for (const stat of pack.stats) {
      const raw = formData.get(`p_${playerId}_${stat.key}`);
      const value = raw ? Number(raw) : 0;
      if (value) stats[stat.key] = value;
    }
    return { playerId, stats };
  });

  await saveGameStats(supabase, gameId, rows);
  await updateGameScore(supabase, gameId, {
    teamScore: parseScore(formData, "teamScore"),
    opponentScore: parseScore(formData, "opponentScore"),
  });

  // Runs after the response is sent — doesn't delay the coach's "Save game" redirect.
  // Regenerates the whole roster (not just this game's players) since team-leading
  // facts can shift for anyone when new data lands.
  after(async () => {
    try {
      const season = await getActiveSeasonForTeam(supabase, team.id);
      if (!season) return;

      const activePlayers = (await getPlayersForTeam(supabase, team.id)).filter((p) => p.active);
      const orderedStats = await getOrderedStatsForTeamSeason(supabase, team.id, season.id);

      const teammateTotals = activePlayers.map((player) => ({
        playerId: player.id,
        totals: computeHighlightTotals(pack, orderedStats[player.id] ?? []),
      }));

      await Promise.allSettled(
        activePlayers.map(async (player) => {
          const lines = orderedStats[player.id] ?? [];
          if (lines.length === 0) return;

          const facts = computeInsightFacts(pack, lines, teammateTotals, player.id);
          const generated = await generateInsightLines(facts);
          if (generated) {
            await upsertInsights(supabase, team.id, player.id, season.id, generated);
          }
        }),
      );
    } catch (error) {
      console.error("Insight regeneration failed", error);
    }
  });

  redirect("/leaderboard");
}
