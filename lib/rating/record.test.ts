import { describe, expect, it } from "vitest";
import { computeTeamRecord } from "@/lib/rating/record";

describe("computeTeamRecord", () => {
  it("counts wins, losses, and ties", () => {
    const record = computeTeamRecord([
      { team_score: 21, opponent_score: 14 },
      { team_score: 7, opponent_score: 20 },
      { team_score: 10, opponent_score: 10 },
    ]);
    expect(record).toEqual({ wins: 1, losses: 1, ties: 1 });
  });

  it("skips games missing either score", () => {
    const record = computeTeamRecord([
      { team_score: 21, opponent_score: 14 },
      { team_score: null, opponent_score: null },
      { team_score: 7, opponent_score: null },
    ]);
    expect(record).toEqual({ wins: 1, losses: 0, ties: 0 });
  });

  it("returns all zeros for no games", () => {
    expect(computeTeamRecord([])).toEqual({ wins: 0, losses: 0, ties: 0 });
  });
});
