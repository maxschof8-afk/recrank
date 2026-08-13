import { describe, expect, it } from "vitest";
import { flagFootballPack } from "@/lib/sports/flag-football/config";
import { computeEarnedBadges, computeGameScore, computeSeasonRating, evaluateBadges } from "@/lib/rating/pwr";

describe("computeGameScore", () => {
  it("weights each stat and sums them", () => {
    const score = computeGameScore(flagFootballPack, { pass_td: 2, rush_yds: 50 });
    expect(score).toBeCloseTo(2 * 4 + 50 * 0.07);
  });

  it("treats missing stats as zero", () => {
    expect(computeGameScore(flagFootballPack, {})).toBe(0);
  });

  it("applies negative weights for turnovers", () => {
    const score = computeGameScore(flagFootballPack, { int_thrown: 2 });
    expect(score).toBeCloseTo(-6);
  });
});

describe("computeSeasonRating", () => {
  it("returns the base rating clamped when there are no games", () => {
    expect(computeSeasonRating(flagFootballPack, [])).toBe(52);
  });

  it("scales the average game score by the pack's scale factor", () => {
    // avg = 10 -> 52 + 10 * 1.6 = 68
    expect(computeSeasonRating(flagFootballPack, [5, 15])).toBe(68);
  });

  it("clamps to the pack's minimum", () => {
    expect(computeSeasonRating(flagFootballPack, [-100])).toBe(40);
  });

  it("clamps to the pack's maximum", () => {
    expect(computeSeasonRating(flagFootballPack, [1000])).toBe(99);
  });
});

describe("evaluateBadges", () => {
  it("awards CENTURY_CLUB at 100+ combined yards", () => {
    const badges = evaluateBadges(flagFootballPack, { rush_yds: 60, rec_yds: 45 });
    expect(badges.map((b) => b.key)).toContain("CENTURY_CLUB");
  });

  it("does not award CENTURY_CLUB below 100 combined yards", () => {
    const badges = evaluateBadges(flagFootballPack, { rush_yds: 60, rec_yds: 30 });
    expect(badges.map((b) => b.key)).not.toContain("CENTURY_CLUB");
  });

  it("awards HAT_TRICK at 3+ total TDs across all TD types", () => {
    const badges = evaluateBadges(flagFootballPack, { rush_td: 2, def_td: 1 });
    expect(badges.map((b) => b.key)).toContain("HAT_TRICK");
  });

  it("awards LOCKDOWN at 8+ flag pulls", () => {
    const badges = evaluateBadges(flagFootballPack, { flag_pulls: 8 });
    expect(badges.map((b) => b.key)).toContain("LOCKDOWN");
  });

  it("awards BALL_HAWK at 2+ defensive interceptions", () => {
    const badges = evaluateBadges(flagFootballPack, { def_int: 2 });
    expect(badges.map((b) => b.key)).toContain("BALL_HAWK");
  });

  it("awards no badges for an empty stat line", () => {
    expect(evaluateBadges(flagFootballPack, {})).toHaveLength(0);
  });
});

describe("computeEarnedBadges", () => {
  it("unions badges earned across different games", () => {
    const badges = computeEarnedBadges(flagFootballPack, [
      { flag_pulls: 8 },
      { def_int: 2 },
    ]);
    expect(badges.map((b) => b.key).sort()).toEqual(["BALL_HAWK", "LOCKDOWN"]);
  });

  it("dedupes a badge earned in multiple games", () => {
    const badges = computeEarnedBadges(flagFootballPack, [{ flag_pulls: 8 }, { flag_pulls: 9 }]);
    expect(badges.filter((b) => b.key === "LOCKDOWN")).toHaveLength(1);
  });

  it("does not award a badge from a season-long sum that never hit the threshold in a single game", () => {
    // 60 + 60 = 120 combined yards across two games, but neither game alone hits 100.
    const badges = computeEarnedBadges(flagFootballPack, [{ rush_yds: 60 }, { rush_yds: 60 }]);
    expect(badges.map((b) => b.key)).not.toContain("CENTURY_CLUB");
  });

  it("returns no badges for an empty game list", () => {
    expect(computeEarnedBadges(flagFootballPack, [])).toHaveLength(0);
  });
});
