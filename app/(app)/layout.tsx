import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { signOut } from "@/lib/auth/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const team = await getTeamForCoach(supabase, user.id);
  if (!team) redirect("/onboarding/team");

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="border-b border-hairline bg-card">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-extrabold tracking-tight text-ink">{team.name}</span>
            <nav className="flex gap-4 text-sm font-semibold text-body">
              <Link href="/dashboard" className="hover:text-brand-blue">
                Dashboard
              </Link>
              <Link href="/roster" className="hover:text-brand-blue">
                Roster
              </Link>
              <Link href="/games/new" className="hover:text-brand-blue">
                Log game
              </Link>
              <Link href="/leaderboard" className="hover:text-brand-blue">
                Leaderboard
              </Link>
            </nav>
          </div>
          <form action={signOut}>
            <button type="submit" className="text-sm font-semibold text-muted underline">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
