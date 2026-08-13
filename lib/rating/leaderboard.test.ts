import { describe, expect, it } from "vitest";
import { flagFootballPack } from "@/lib/sports/flag-football/config";
import { buildLeaderboardRows } from "@/lib/rating/leaderboard";

const player = (id: string, firstName: string) => ({
  id,
  first_name: firstName,
  last_initial: null,
  position: null,
});

describe("buildLeaderboardRows", () => {
  it("gives players with zero games a null rating", () => {
    const rows = buildLeaderboardRows(flagFootballPack, [player("1", "Ava")], {});
    expect(rows[0].rating).toBeNull();
    expect(rows[0].gamesPlayed).toBe(0);
  });

  it("sorts rated players above unrated players", () => {
    const rows = buildLeaderboardRows(
      flagFootballPack,
      [player("1", "Ava"), player("2", "Maya")],
      { "1": [{ pass_td: 2 }] },
    );
    expect(rows.map((r) => r.player.id)).toEqual(["1", "2"]);
  });

  it("sorts rated players by rating descending", () => {
    const rows = buildLeaderboardRows(
      flagFootballPack,
      [player("1", "Ava"), player("2", "Maya")],
      { "1": [{ pass_td: 1 }], "2": [{ pass_td: 3 }] },
    );
    expect(rows.map((r) => r.player.id)).toEqual(["2", "1"]);
  });

  it("sorts unrated players alphabetically by first name", () => {
    const rows = buildLeaderboardRows(
      flagFootballPack,
      [player("1", "Zoe"), player("2", "Ava")],
      {},
    );
    expect(rows.map((r) => r.player.id)).toEqual(["2", "1"]);
  });
});
