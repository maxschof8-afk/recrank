import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { getPlayersForTeam } from "@/lib/db/players";
import { getSportPack } from "@/lib/sports/registry";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { addPlayer, removePlayer, togglePlayerActive } from "./actions";

export default async function RosterPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const team = await getTeamForCoach(supabase, user.id);
  if (!team) redirect("/onboarding/team");

  const [players, pack] = await Promise.all([
    getPlayersForTeam(supabase, team.id),
    Promise.resolve(getSportPack(team.sport_pack_id)),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Roster</h1>
        <p className="text-sm text-muted">{players.length} players</p>
      </div>

      <section className="flex flex-col gap-3">
        {players.length === 0 && (
          <p className="text-sm text-muted">No players yet. Add your first player below.</p>
        )}
        {players.map((player) => (
          <div
            key={player.id}
            className="flex items-center justify-between rounded-2xl border border-hairline bg-card px-4 py-3"
          >
            <div>
              <div className="font-bold text-ink">
                {player.first_name} {player.last_initial}
                {player.jersey_number != null && (
                  <span className="ml-2 text-sm font-semibold text-muted">
                    #{player.jersey_number}
                  </span>
                )}
                {!player.active && (
                  <span className="ml-2 text-xs font-normal text-muted">Inactive</span>
                )}
              </div>
              <div className="text-sm text-muted">{player.position ?? "—"}</div>
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold">
              <Link href={`/roster/${player.id}/edit`} className="text-brand-blue underline">
                Edit
              </Link>
              <form action={togglePlayerActive.bind(null, player.id, !player.active)}>
                <button type="submit" className="text-body underline">
                  {player.active ? "Deactivate" : "Activate"}
                </button>
              </form>
              <form action={removePlayer.bind(null, player.id)}>
                <ConfirmSubmitButton
                  confirmMessage={`Remove ${player.first_name} from the roster? This can't be undone.`}
                  className="text-opponent-red underline"
                >
                  Remove
                </ConfirmSubmitButton>
              </form>
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-hairline bg-card p-4">
        <h2 className="font-bold text-ink">Add player</h2>
        <form action={addPlayer} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            name="firstName"
            required
            placeholder="First name"
            className="rounded-xl border border-hairline px-3 py-2 text-sm"
          />
          <input
            name="lastInitial"
            maxLength={1}
            placeholder="Last initial"
            className="rounded-xl border border-hairline px-3 py-2 text-sm"
          />
          <input
            name="jerseyNumber"
            type="number"
            min={0}
            placeholder="Jersey #"
            className="rounded-xl border border-hairline px-3 py-2 text-sm"
          />
          <select
            name="position"
            defaultValue=""
            className="rounded-xl border border-hairline px-3 py-2 text-sm"
          >
            <option value="">No position</option>
            {pack.positions.map((position) => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="col-span-full rounded-xl bg-brand-blue px-3 py-2 text-sm font-semibold text-white hover:bg-brand-blue/90 sm:col-span-1"
          >
            Add player
          </button>
        </form>
      </section>
    </div>
  );
}
