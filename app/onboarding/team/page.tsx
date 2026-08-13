import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { listSportPacks } from "@/lib/sports/registry";
import { createTeam } from "./actions";

export default async function OnboardingTeamPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const existing = await getTeamForCoach(supabase, user.id);
  if (existing) redirect("/dashboard");

  const sportPacks = listSportPacks();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 bg-page px-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Create your team</h1>
        <p className="text-sm text-muted">One team per coach account for now.</p>
      </div>

      <form action={createTeam} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Team name
          <input
            name="name"
            required
            placeholder="e.g. Comets"
            className="rounded-xl border border-hairline bg-card px-3 py-2 font-medium text-ink"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Sport
          <select
            name="sportPackId"
            defaultValue={sportPacks[0]?.id}
            className="rounded-xl border border-hairline bg-card px-3 py-2 font-medium text-ink"
          >
            {sportPacks.map((pack) => (
              <option key={pack.id} value={pack.id}>
                {pack.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-xl bg-brand-blue px-3 py-2 font-semibold text-white hover:bg-brand-blue/90"
        >
          Create team
        </button>
      </form>
    </main>
  );
}
