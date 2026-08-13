import type { SportPack } from "@/lib/sports/types";
import type { StatLine } from "./pwr";

export function computeHighlightTotals(
  pack: SportPack,
  gameStatLines: StatLine[],
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const highlight of pack.highlightStats) {
    totals[highlight.key] = gameStatLines.reduce(
      (sum, line) => sum + highlight.sumOf.reduce((s, key) => s + (line[key] ?? 0), 0),
      0,
    );
  }
  return totals;
}
