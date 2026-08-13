import { describe, expect, it } from "vitest";
import { flagFootballPack } from "@/lib/sports/flag-football/config";
import { computeHighlightTotals } from "@/lib/rating/aggregate";

describe("computeHighlightTotals", () => {
  it("sums each highlight's stat keys across all games", () => {
    const totals = computeHighlightTotals(flagFootballPack, [
      { pass_td: 1, rush_td: 1, rush_yds: 40 },
      { rec_td: 1, rec_yds: 60, receptions: 3 },
    ]);
    expect(totals.total_td).toBe(3);
    expect(totals.total_yds).toBe(100);
    expect(totals.receptions).toBe(3);
  });

  it("returns zero for highlights with no matching stats", () => {
    const totals = computeHighlightTotals(flagFootballPack, [{ pass_td: 1 }]);
    expect(totals.flag_pulls).toBe(0);
    expect(totals.def_int).toBe(0);
  });

  it("returns all-zero totals for an empty game list", () => {
    const totals = computeHighlightTotals(flagFootballPack, []);
    for (const highlight of flagFootballPack.highlightStats) {
      expect(totals[highlight.key]).toBe(0);
    }
  });
});
