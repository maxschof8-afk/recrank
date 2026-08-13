import { describe, expect, it } from "vitest";
import { hasIronwoman } from "@/lib/rating/attendance";

describe("hasIronwoman", () => {
  it("is true when a player played every team game this season", () => {
    expect(hasIronwoman(5, 5)).toBe(true);
  });

  it("is false when a player missed at least one game", () => {
    expect(hasIronwoman(4, 5)).toBe(false);
  });

  it("is false when the team has logged zero games, even though 0 === 0", () => {
    expect(hasIronwoman(0, 0)).toBe(false);
  });
});
