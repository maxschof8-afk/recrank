import { describe, expect, it } from "vitest";
import { flagFootballPack } from "@/lib/sports/flag-football/config";
import { getDefaultOffenseStats, getDefenseStats, getHiddenOffenseStats } from "@/lib/sports/visibility";

describe("getDefaultOffenseStats", () => {
  it("shows passing and rushing stats for QB", () => {
    const keys = getDefaultOffenseStats(flagFootballPack, "QB").map((s) => s.key);
    expect(keys).toEqual(
      expect.arrayContaining(["pass_yds", "pass_td", "int_thrown", "rush_yds", "rush_td"]),
    );
    expect(keys).not.toContain("receptions");
  });

  it("shows receiving and rushing stats for WR/RB/C", () => {
    for (const position of ["WR", "RB", "C"]) {
      const keys = getDefaultOffenseStats(flagFootballPack, position).map((s) => s.key);
      expect(keys).toEqual(
        expect.arrayContaining(["receptions", "rec_yds", "rec_td", "rush_yds", "rush_td"]),
      );
      expect(keys).not.toContain("pass_yds");
    }
  });

  it("shows no offense stats by default for defense-only positions", () => {
    for (const position of ["DB", "RUSH", "S"]) {
      expect(getDefaultOffenseStats(flagFootballPack, position)).toHaveLength(0);
    }
  });

  it("shows all offense stats when a player has no position", () => {
    const keys = getDefaultOffenseStats(flagFootballPack, null).map((s) => s.key);
    expect(keys).toHaveLength(8);
  });
});

describe("getHiddenOffenseStats", () => {
  it("is the complement of getDefaultOffenseStats", () => {
    const visible = getDefaultOffenseStats(flagFootballPack, "QB");
    const hidden = getHiddenOffenseStats(flagFootballPack, "QB");
    const offenseStatCount = flagFootballPack.stats.filter((s) => s.category === "offense").length;
    expect(visible.length + hidden.length).toBe(offenseStatCount);
  });

  it("is empty when a player has no position", () => {
    expect(getHiddenOffenseStats(flagFootballPack, null)).toHaveLength(0);
  });
});

describe("getDefenseStats", () => {
  it("always returns every defense stat regardless of position", () => {
    const keys = getDefenseStats(flagFootballPack).map((s) => s.key);
    expect(keys).toEqual(
      expect.arrayContaining(["flag_pulls", "def_int", "sacks", "def_td"]),
    );
  });
});
