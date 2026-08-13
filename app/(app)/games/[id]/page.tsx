import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { getPlayersForTeam } from "@/lib/db/players";
import { getGame } from "@/lib/db/games";
import { getStatsForGame } from "@/lib/db/gameStats";
import { getSportPack } from "@/lib/sports/registry";
import { getDefaultOffenseStats, getDefenseStats, getHiddenOffenseStats } from "@/lib/sports/visibility";
import { PlayerStatCard } from "@/components/PlayerStatCard";
import { saveStats } from "../actions";

export default async function GameStatsPage({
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

  const [game, allPlayers, existingStats] = await Promise.all([
    getGame(supabase, id),
    getPlayersForTeam(supabase, team.id),
    getStatsForGame(supabase, id),
  ]);

  const pack = getSportPack(team.sport_pack_id);
  const players = allPlayers.filter((player) => player.active);
  const defenseStats = getDefenseStats(pack);
  const saveStatsForGame = saveStats.bind(null, game.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          vs {game.opponent_name || "opponent"}
        </h1>
        <p className="text-sm text-muted">{game.game_date}</p>
      </div>

      {players.length === 0 ? (
        <p className="text-sm text-muted">
          No active players on the roster yet. Add players first.
        </p>
      ) : (
        <form action={saveStatsForGame} className="flex flex-col gap-3">
          <div className="flex items-end gap-4 rounded-2xl border border-hairline bg-card p-4">
            <label className="flex flex-col gap-1 text-sm font-semibold text-body">
              {team.name} score
              <input
                name="teamScore"
                type="number"
                min={0}
                defaultValue={game.team_score ?? ""}
                className="w-24 rounded-xl border border-hairline px-3 py-2 text-center font-bold text-brand-blue"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold text-body">
              {game.opponent_name || "Opponent"} score
              <input
                name="opponentScore"
                type="number"
                min={0}
                defaultValue={game.opponent_score ?? ""}
                className="w-24 rounded-xl border border-hairline px-3 py-2 text-center font-bold text-opponent-red"
              />
            </label>
          </div>

          {players.map((player) => (
            <PlayerStatCard
              key={player.id}
              player={player}
              defaultOffenseStats={getDefaultOffenseStats(pack, player.position)}
              hiddenOffenseStats={getHiddenOffenseStats(pack, player.position)}
              defenseStats={defenseStats}
              existingStats={existingStats[player.id] ?? {}}
            />
          ))}

          <button
            type="submit"
            className="w-fit rounded-xl bg-brand-blue px-4 py-2 font-semibold text-white hover:bg-brand-blue/90"
          >
            Save game
          </button>
        </form>
      )}
    </div>
  );
}
