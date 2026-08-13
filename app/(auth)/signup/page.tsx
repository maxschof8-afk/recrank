import Link from "next/link";
import { signup } from "./actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 bg-page px-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          Create your coach account
        </h1>
        <p className="text-sm text-muted">
          Track your team&apos;s stats, ratings, and leaderboard.
        </p>
      </div>

      {error && (
        <p className="rounded-xl bg-opponent-red/10 px-3 py-2 text-sm font-semibold text-opponent-red">
          {error}
        </p>
      )}

      <form action={signup} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="rounded-xl border border-hairline bg-card px-3 py-2 font-medium text-ink"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            className="rounded-xl border border-hairline bg-card px-3 py-2 font-medium text-ink"
          />
        </label>
        <button
          type="submit"
          className="rounded-xl bg-brand-blue px-3 py-2 font-semibold text-white hover:bg-brand-blue/90"
        >
          Sign up
        </button>
      </form>

      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-blue underline">
          Log in
        </Link>
      </p>
    </main>
  );
}
