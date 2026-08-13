import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { getActiveSeasonForTeam } from "@/lib/db/seasons";
import { getPlayer, getPlayersForTeam } from "@/lib/db/players";
import { getGamesForTeamSeason } from "@/lib/db/games";
import { getStatsForTeamSeason } from "@/lib/db/gameStats";
import { getSportPack } from "@/lib/sports/registry";
import { buildLeaderboardRows } from "@/lib/rating/leaderboard";
import { computeHighlightTotals } from "@/lib/rating/aggregate";
import { computeEarnedBadges, computeGameScore, computeSeasonRating } from "@/lib/rating/pwr";
import { hasIronwoman, IRONWOMAN_BADGE } from "@/lib/rating/attendance";
import { getInsights } from "@/lib/db/insights";
import { PlayerCard } from "@/components/PlayerCard";

export default async function PlayerCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const team = await getTeamForCoach(supabase, user.id);
  if (!team) redirect("/onboarding/team");

  const player = await getPlayer(supabase, id);
  const season = await getActiveSeasonForTeam(supabase, team.id);
  const pack = getSportPack(team.sport_pack_id);

  const statsByPlayer = season ? await getStatsForTeamSeason(supabase, team.id, season.id) : {};
  const seasonGames = season ? await getGamesForTeamSeason(supabase, team.id, season.id) : [];
  const gameStatLines = statsByPlayer[player.id] ?? [];
  const gamesPlayed = gameStatLines.length;
  const rating =
    gamesPlayed === 0
      ? null
      : computeSeasonRating(pack, gameStatLines.map((stats) => computeGameScore(pack, stats)));

  const activePlayers = (await getPlayersForTeam(supabase, team.id)).filter((p) => p.active);
  const rows = buildLeaderboardRows(pack, activePlayers, statsByPlayer);
  const rankIndex = rows.findIndex((row) => row.player.id === player.id);
  const rank = rankIndex === -1 ? null : rankIndex + 1;

  const highlights = computeHighlightTotals(pack, gameStatLines);
  const highlightItems = pack.highlightStats.map((highlight) => ({
    key: highlight.key,
    label: highlight.label,
    value: highlights[highlight.key],
  }));

  const earnedBadges = computeEarnedBadges(pack, gameStatLines);
  const allBadges = hasIronwoman(gamesPlayed, seasonGames.length)
    ? [...earnedBadges, IRONWOMAN_BADGE]
    : earnedBadges;
  const noBadgesHint = `No badges earned yet — ${[...pack.badges, IRONWOMAN_BADGE]
    .map((b) => b.description)
    .join(", ")}.`;

  const insightLines = season ? await getInsights(supabase, player.id, season.id) : null;

  return (
    <PlayerCard
      teamName={team.name}
      playerName={`${player.first_name} ${player.last_initial ?? ""}`.trim()}
      position={player.position}
      jerseyNumber={player.jersey_number}
      rating={rating}
      rank={rank}
      highlightItems={highlightItems}
      gamesPlayed={gamesPlayed}
      badges={allBadges.map((badge) => ({ key: badge.key, label: badge.label }))}
      noBadgesHint={noBadgesHint}
      insightLines={insightLines}
    />
  );
}
