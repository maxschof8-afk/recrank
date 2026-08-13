import type { BadgeDef, SportPack } from "@/lib/sports/types";

export type StatLine = Record<string, number>;

export function computeGameScore(pack: SportPack, stats: StatLine): number {
  return pack.stats.reduce((sum, stat) => sum + (stats[stat.key] ?? 0) * stat.weight, 0);
}

export function computeSeasonRating(pack: SportPack, gameScores: number[]): number {
  const { base, scale, min, max } = pack.rating;
  if (gameScores.length === 0) {
    return clamp(Math.round(base), min, max);
  }
  const avgGameScore = gameScores.reduce((sum, score) => sum + score, 0) / gameScores.length;
  return clamp(Math.round(base + avgGameScore * scale), min, max);
}

export function evaluateBadges(pack: SportPack, stats: StatLine): BadgeDef[] {
  return pack.badges.filter((badge) => badge.evaluate(stats));
}

// Union across every game, not a single evaluate() over season totals — a season-long
// sum fed into a single-game threshold (e.g. CENTURY_CLUB's 100+ yards) would become
// trivially true for almost everyone after a few games.
export function computeEarnedBadges(pack: SportPack, gameStatLines: StatLine[]): BadgeDef[] {
  const earned = new Map<string, BadgeDef>();
  for (const line of gameStatLines) {
    for (const badge of evaluateBadges(pack, line)) {
      earned.set(badge.key, badge);
    }
  }
  return [...earned.values()];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
