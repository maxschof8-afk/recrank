import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { getActiveSeasonForTeam } from "@/lib/db/seasons";
import { listGamesForTeam } from "@/lib/db/games";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const team = await getTeamForCoach(supabase, user.id);
  if (!team) redirect("/onboarding/team");

  const season = await getActiveSeasonForTeam(supabase, team.id);

  const { count: playerCount } = await supabase
    .from("players")
    .select("*", { count: "exact", head: true })
    .eq("team_id", team.id);

  const { count: gameCount } = await supabase
    .from("games")
    .select("*", { count: "exact", head: true })
    .eq("team_id", team.id);

  const recentGames = await listGamesForTeam(supabase, team.id, 5);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{team.name}</h1>
        <p className="text-sm text-muted">{season?.name ?? "No active season"}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatTile label="Roster" value={playerCount ?? 0} />
        <StatTile label="Games logged" value={gameCount ?? 0} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/roster"
          className="rounded-xl border border-hairline bg-card px-3 py-2 text-sm font-semibold text-ink"
        >
          Manage roster
        </Link>
        <Link
          href="/games/new"
          className="rounded-xl bg-brand-blue px-3 py-2 text-sm font-semibold text-white hover:bg-brand-blue/90"
        >
          Log a game
        </Link>
        <Link
          href="/leaderboard"
          className="rounded-xl border border-hairline bg-card px-3 py-2 text-sm font-semibold text-ink"
        >
          View leaderboard
        </Link>
      </div>

      {recentGames.length > 0 && (
        <div>
          <h2 className="mb-3 font-bold text-ink">Recent games</h2>
          <div className="flex flex-col gap-2">
            {recentGames.map((game) => (
              <Link
                key={game.id}
                href={`/games/${game.id}`}
                className="flex items-center justify-between rounded-2xl border border-hairline bg-card px-4 py-2 text-sm hover:border-brand-blue/40"
              >
                <span className="font-semibold text-ink">
                  vs {game.opponent_name || "opponent"}
                </span>
                <span className="text-muted">{game.game_date}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-hairline bg-card p-4">
      <div className="text-2xl font-extrabold tracking-tight text-ink">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </div>
  );
}
