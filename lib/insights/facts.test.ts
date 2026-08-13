import { describe, expect, it } from "vitest";
import { flagFootballPack } from "@/lib/sports/flag-football/config";
import { computeInsightFacts } from "@/lib/insights/facts";

const weak = { receptions: 1, rec_yds: 5 }; // score 0.95
const strong = { rec_td: 2, rec_yds: 100 }; // score 19

describe("computeInsightFacts", () => {
  it("returns empty facts for zero games", () => {
    const facts = computeInsightFacts(flagFootballPack, [], [], "p1");
    expect(facts.gamesPlayed).toBe(0);
    expect(facts.currentRating).toBeNull();
    expect(facts.firstGame).toBe(false);
  });

  it("marks the first game and surfaces only nonzero highlight stats", () => {
    const facts = computeInsightFacts(
      flagFootballPack,
      [{ pass_td: 1, pass_yds: 60 }],
      [],
      "p1",
    );
    expect(facts.firstGame).toBe(true);
    expect(facts.gamesPlayed).toBe(1);
    expect(facts.currentRating).toBe(63); // round(52 + 7*1.6)
    expect(facts.firstGameStats).toEqual(
      expect.arrayContaining([
        { label: "TD", value: 1 },
        { label: "Yds", value: 60 },
      ]),
    );
    expect(facts.firstGameStats.find((s) => s.label === "Rec")).toBeUndefined();
    expect(facts.trends).toEqual([]);
    expect(facts.teamLeads).toEqual([]);
    expect(facts.nextMilestone).toBeNull();
  });

  it("reports a positive rating gain when the season improved since game 1", () => {
    const facts = computeInsightFacts(flagFootballPack, [weak, strong], [], "p1");
    expect(facts.currentRating).toBe(68);
    expect(facts.ratingGain).toBe(14);
  });

  it("omits rating gain when the season declined since game 1", () => {
    const facts = computeInsightFacts(flagFootballPack, [strong, weak], [], "p1");
    expect(facts.currentRating).toBe(68);
    expect(facts.ratingGain).toBeNull();
  });

  it("requires at least 4 games before computing trends", () => {
    const facts = computeInsightFacts(flagFootballPack, [weak, strong, strong], [], "p1");
    expect(facts.trends).toEqual([]);
  });

  it("reports a positive trend when recent-game rate beats prior-game rate by 10%+", () => {
    const facts = computeInsightFacts(
      flagFootballPack,
      [
        { receptions: 1 },
        { receptions: 2 },
        { receptions: 2 },
        { receptions: 2 },
      ],
      [],
      "p1",
    );
    expect(facts.trends).toEqual(
      expect.arrayContaining([{ label: "Rec", percentChange: 100 }]),
    );
  });

  it("only credits a team lead to the outright leader, never a tie or runner-up", () => {
    const leaderFacts = computeInsightFacts(
      flagFootballPack,
      [weak, strong],
      [
        { playerId: "a", totals: { flag_pulls: 10 } },
        { playerId: "b", totals: { flag_pulls: 5 } },
      ],
      "a",
    );
    expect(leaderFacts.teamLeads).toEqual(
      expect.arrayContaining([{ label: "Flag Pulls", value: 10, margin: 5 }]),
    );

    const runnerUpFacts = computeInsightFacts(
      flagFootballPack,
      [weak, strong],
      [
        { playerId: "a", totals: { flag_pulls: 10 } },
        { playerId: "b", totals: { flag_pulls: 5 } },
      ],
      "b",
    );
    expect(runnerUpFacts.teamLeads).toEqual([]);

    const tiedFacts = computeInsightFacts(
      flagFootballPack,
      [weak, strong],
      [
        { playerId: "a", totals: { flag_pulls: 5 } },
        { playerId: "b", totals: { flag_pulls: 5 } },
      ],
      "a",
    );
    expect(tiedFacts.teamLeads).toEqual([]);
  });

  it("requires at least 2 teammates with totals before crediting any lead", () => {
    const facts = computeInsightFacts(
      flagFootballPack,
      [weak, strong],
      [{ playerId: "a", totals: { flag_pulls: 10 } }],
      "a",
    );
    expect(facts.teamLeads).toEqual([]);
  });

  it("finds the games-needed to reach the next milestone when recent form is trending up", () => {
    const facts = computeInsightFacts(
      flagFootballPack,
      [weak, weak, strong, strong, strong],
      [],
      "p1",
    );
    expect(facts.currentRating).toBe(71);
    expect(facts.nextMilestone).toEqual({ targetRating: 75, gamesNeeded: 3 });
  });

  it("returns no milestone when flat form would never reach it within 5 games", () => {
    const facts = computeInsightFacts(flagFootballPack, [weak, strong, strong, strong], [], "p1");
    expect(facts.nextMilestone).toBeNull();
  });

  it("returns no milestone once already at the pack's max rating", () => {
    const huge = { pass_td: 20 };
    const facts = computeInsightFacts(flagFootballPack, [huge, huge], [], "p1");
    expect(facts.currentRating).toBe(99);
    expect(facts.nextMilestone).toBeNull();
  });
});
