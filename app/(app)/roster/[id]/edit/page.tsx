import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { getPlayer } from "@/lib/db/players";
import { getSportPack } from "@/lib/sports/registry";
import { editPlayer } from "../../actions";

export default async function EditPlayerPage({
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
  const pack = getSportPack(team.sport_pack_id);
  const updatePlayer = editPlayer.bind(null, player.id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Edit player</h1>
      <form action={updatePlayer} className="flex max-w-sm flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          First name
          <input
            name="firstName"
            required
            defaultValue={player.first_name}
            className="rounded-xl border border-hairline px-3 py-2 font-medium text-ink"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Last initial
          <input
            name="lastInitial"
            maxLength={1}
            defaultValue={player.last_initial ?? ""}
            className="rounded-xl border border-hairline px-3 py-2 font-medium text-ink"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Jersey number
          <input
            name="jerseyNumber"
            type="number"
            min={0}
            defaultValue={player.jersey_number ?? ""}
            className="rounded-xl border border-hairline px-3 py-2 font-medium text-ink"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Position
          <select
            name="position"
            defaultValue={player.position ?? ""}
            className="rounded-xl border border-hairline px-3 py-2 font-medium text-ink"
          >
            <option value="">No position</option>
            {pack.positions.map((position) => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-xl bg-brand-blue px-3 py-2 font-semibold text-white hover:bg-brand-blue/90"
        >
          Save
        </button>
      </form>
    </div>
  );
}
