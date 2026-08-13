import type { StatDef } from "@/lib/sports/types";

export function PlayerStatCard({
  player,
  defaultOffenseStats,
  hiddenOffenseStats,
  defenseStats,
  existingStats,
}: {
  player: { id: string; first_name: string; last_initial: string | null; position: string | null };
  defaultOffenseStats: StatDef[];
  hiddenOffenseStats: StatDef[];
  defenseStats: StatDef[];
  existingStats: Record<string, number>;
}) {
  const hasEntries = Object.keys(existingStats).length > 0;
  const hasHiddenEntries = hiddenOffenseStats.some((stat) => existingStats[stat.key] != null);

  return (
    <details className="rounded-2xl border border-hairline bg-card">
      <summary className="flex cursor-pointer items-center justify-between px-4 py-3">
        <span className="font-bold text-ink">
          {player.first_name} {player.last_initial}
          {player.position && (
            <span className="ml-2 text-xs font-semibold text-muted">{player.position}</span>
          )}
        </span>
        {hasEntries && <span className="text-xs font-semibold text-brand-blue">Logged</span>}
      </summary>

      <div className="flex flex-col gap-4 border-t border-hairline px-4 py-4">
        <input type="hidden" name="playerIds" value={player.id} />

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {defaultOffenseStats.map((stat) => (
            <StatField key={stat.key} playerId={player.id} stat={stat} value={existingStats[stat.key]} />
          ))}
        </div>

        {hiddenOffenseStats.length > 0 && (
          <>
            <label className="flex items-center gap-2 text-sm font-semibold text-body">
              <input type="checkbox" className="peer" defaultChecked={hasHiddenEntries} />
              Show all offense stats
            </label>
            <div className="hidden grid-cols-3 gap-3 peer-checked:grid sm:grid-cols-4">
              {hiddenOffenseStats.map((stat) => (
                <StatField key={stat.key} playerId={player.id} stat={stat} value={existingStats[stat.key]} />
              ))}
            </div>
          </>
        )}

        <div className="border-t border-hairline pt-3">
          <div className="mb-2 text-xs font-semibold text-muted">Defense</div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {defenseStats.map((stat) => (
              <StatField key={stat.key} playerId={player.id} stat={stat} value={existingStats[stat.key]} />
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}

function StatField({
  playerId,
  stat,
  value,
}: {
  playerId: string;
  stat: StatDef;
  value: number | undefined;
}) {
  return (
    <label className="flex flex-col items-center gap-1 text-xs font-semibold text-body">
      {stat.label}
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        name={`p_${playerId}_${stat.key}`}
        defaultValue={value ?? ""}
        className="w-full rounded-xl border border-hairline px-2 py-1.5 text-center text-sm font-medium text-ink"
      />
    </label>
  );
}
