import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { getActiveSeasonForTeam } from "@/lib/db/seasons";
import { getPlayersForTeam } from "@/lib/db/players";
import { getGamesForTeamSeason, listGamesForTeam } from "@/lib/db/games";
import { getStatsForTeamSeason } from "@/lib/db/gameStats";
import { getSportPack } from "@/lib/sports/registry";
import { buildLeaderboardRows } from "@/lib/rating/leaderboard";
import { computeHighlightTotals } from "@/lib/rating/aggregate";
import { computeTeamRecord } from "@/lib/rating/record";
import { LeaderboardRows } from "@/components/LeaderboardRows";

export default async function LeaderboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const team = await getTeamForCoach(supabase, user.id);
  if (!team) redirect("/onboarding/team");

  const season = await getActiveSeasonForTeam(supabase, team.id);
  const pack = getSportPack(team.sport_pack_id);
  const players = (await getPlayersForTeam(supabase, team.id)).filter((player) => player.active);
  const statsByPlayer = season ? await getStatsForTeamSeason(supabase, team.id, season.id) : {};
  const seasonGames = season ? await getGamesForTeamSeason(supabase, team.id, season.id) : [];
  const record = computeTeamRecord(seasonGames);
  const [mostRecentGame] = await listGamesForTeam(supabase, team.id, 1);

  const rows = buildLeaderboardRows(pack, players, statsByPlayer);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-brand-blue px-5 py-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-brand-blue-light">{team.name}</div>
            <h1 className="text-2xl font-extrabold tracking-tight">Leaderboard</h1>
            <div className="mt-1 text-sm text-brand-blue-light">
              {season?.name ?? "No active season"}
            </div>
          </div>
          {(record.wins > 0 || record.losses > 0 || record.ties > 0) && (
            <div className="rounded-full bg-white/20 px-3 py-1 text-sm font-semibold whitespace-nowrap">
              {record.wins}-{record.losses}
              {record.ties > 0 ? `-${record.ties}` : ""}
            </div>
          )}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted">No players yet.</p>
      ) : (
        <LeaderboardRows
          rows={rows.map((row, index) => {
            const rank = index + 1;
            const highlights = computeHighlightTotals(pack, statsByPlayer[row.player.id] ?? []);
            const metaLine =
              row.gamesPlayed === 0
                ? "No games logged yet"
                : [
                    row.player.position,
                    ...pack.highlightStats
                      .slice(0, 2)
                      .map((h) => `${highlights[h.key]} ${h.label}`),
                  ]
                    .filter(Boolean)
                    .join(" · ");

            return {
              playerId: row.player.id,
              rank,
              isTop: rank === 1,
              name: `${row.player.first_name} ${row.player.last_initial ?? ""}`.trim(),
              metaLine,
              rating: row.rating,
            };
          })}
        />
      )}

      {mostRecentGame && mostRecentGame.team_score != null && mostRecentGame.opponent_score != null && (
        <div className="flex overflow-hidden rounded-2xl">
          <div className="flex flex-1 items-center justify-between bg-brand-blue px-4 py-3 text-white">
            <span className="text-sm font-semibold text-brand-blue-light">{team.name}</span>
            <span className="text-xl font-extrabold">{mostRecentGame.team_score}</span>
          </div>
          <div className="flex items-center bg-ink px-3 text-xs font-bold tracking-wide text-white">
            FINAL
          </div>
          <div className="flex flex-1 items-center justify-between bg-opponent-red px-4 py-3 text-white">
            <span className="text-xl font-extrabold">{mostRecentGame.opponent_score}</span>
            <span className="truncate text-sm font-semibold text-white/80">
              {mostRecentGame.opponent_name || "Opponent"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
