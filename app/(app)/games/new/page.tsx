import { startGame } from "../actions";

export default function NewGamePage() {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Log a game</h1>
      <form action={startGame} className="flex max-w-sm flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Opponent
          <input
            name="opponentName"
            placeholder="e.g. Eagles"
            className="rounded-xl border border-hairline bg-card px-3 py-2 font-medium text-ink"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-body">
          Date
          <input
            name="gameDate"
            type="date"
            required
            defaultValue={today}
            className="rounded-xl border border-hairline bg-card px-3 py-2 font-medium text-ink"
          />
        </label>
        <button
          type="submit"
          className="rounded-xl bg-brand-blue px-3 py-2 font-semibold text-white hover:bg-brand-blue/90"
        >
          Continue to stats
        </button>
      </form>
    </div>
  );
}
