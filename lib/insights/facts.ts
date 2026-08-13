import type { SportPack } from "@/lib/sports/types";
import { computeGameScore, computeSeasonRating, type StatLine } from "@/lib/rating/pwr";
import { computeHighlightTotals } from "@/lib/rating/aggregate";

export interface InsightFacts {
  firstGame: boolean;
  gamesPlayed: number;
  currentRating: number | null;
  ratingGain: number | null;
  trends: { label: string; percentChange: number }[];
  teamLeads: { label: string; value: number; margin: number }[];
  nextMilestone: { targetRating: number; gamesNeeded: number } | null;
  firstGameStats: { label: string; value: number }[];
}

const EMPTY_FACTS: InsightFacts = {
  firstGame: false,
  gamesPlayed: 0,
  currentRating: null,
  ratingGain: null,
  trends: [],
  teamLeads: [],
  nextMilestone: null,
  firstGameStats: [],
};

export interface TeammateHighlightTotals {
  playerId: string;
  totals: Record<string, number>;
}

const MIN_TREND_GAMES = 4;
const TREND_WINDOW = 3;
const MIN_TREND_PERCENT = 10;
const MAX_MILESTONE_GAMES = 5;
const MILESTONE_STEP = 5;

export function computeInsightFacts(
  pack: SportPack,
  gameStatLines: StatLine[],
  teammateTotals: TeammateHighlightTotals[],
  playerId: string,
): InsightFacts {
  const gamesPlayed = gameStatLines.length;
  if (gamesPlayed === 0) {
    return EMPTY_FACTS;
  }

  const gameScores = gameStatLines.map((line) => computeGameScore(pack, line));
  const currentRating = computeSeasonRating(pack, gameScores);

  if (gamesPlayed === 1) {
    const highlights = computeHighlightTotals(pack, gameStatLines);
    return {
      ...EMPTY_FACTS,
      firstGame: true,
      gamesPlayed: 1,
      currentRating,
      firstGameStats: pack.highlightStats
        .map((highlight) => ({ label: highlight.label, value: highlights[highlight.key] }))
        .filter((stat) => stat.value > 0),
    };
  }

  const ratingAfterFirstGame = computeSeasonRating(pack, [gameScores[0]]);
  const ratingGain = currentRating - ratingAfterFirstGame > 0 ? currentRating - ratingAfterFirstGame : null;

  const trends = computeTrends(pack, gameStatLines);
  const teamLeads = computeTeamLeads(pack, teammateTotals, playerId);
  const nextMilestone = computeNextMilestone(pack, gameScores, currentRating);

  return {
    firstGame: false,
    gamesPlayed,
    currentRating,
    ratingGain,
    trends,
    teamLeads,
    nextMilestone,
    firstGameStats: [],
  };
}

function computeTrends(pack: SportPack, gameStatLines: StatLine[]): { label: string; percentChange: number }[] {
  if (gameStatLines.length < MIN_TREND_GAMES) return [];

  const recent = gameStatLines.slice(-TREND_WINDOW);
  const prior = gameStatLines.slice(0, -TREND_WINDOW);
  const recentTotals = computeHighlightTotals(pack, recent);
  const priorTotals = computeHighlightTotals(pack, prior);

  const trends: { label: string; percentChange: number }[] = [];
  for (const highlight of pack.highlightStats) {
    const recentRate = recentTotals[highlight.key] / recent.length;
    const priorRate = priorTotals[highlight.key] / prior.length;
    if (priorRate <= 0 || recentRate <= priorRate) continue;

    const percentChange = Math.round(((recentRate - priorRate) / priorRate) * 100);
    if (percentChange >= MIN_TREND_PERCENT) {
      trends.push({ label: highlight.label, percentChange });
    }
  }
  return trends;
}

function computeTeamLeads(
  pack: SportPack,
  teammateTotals: TeammateHighlightTotals[],
  playerId: string,
): { label: string; value: number; margin: number }[] {
  if (teammateTotals.length < 2) return [];

  const leads: { label: string; value: number; margin: number }[] = [];
  for (const highlight of pack.highlightStats) {
    const ranked = teammateTotals
      .map((teammate) => ({ playerId: teammate.playerId, value: teammate.totals[highlight.key] ?? 0 }))
      .sort((a, b) => b.value - a.value);

    const top = ranked[0];
    if (top.playerId !== playerId || top.value <= 0) continue;

    const second = ranked[1]?.value ?? 0;
    if (top.value > second) {
      leads.push({ label: highlight.label, value: top.value, margin: top.value - second });
    }
  }
  return leads;
}

function computeNextMilestone(
  pack: SportPack,
  gameScores: number[],
  currentRating: number,
): { targetRating: number; gamesNeeded: number } | null {
  const { base, scale, min, max } = pack.rating;
  const target = Math.min(Math.ceil((currentRating + 1) / MILESTONE_STEP) * MILESTONE_STEP, max);
  if (target <= currentRating) return null;

  const recentGames = gameScores.slice(-TREND_WINDOW);
  const recentAvg = recentGames.reduce((sum, score) => sum + score, 0) / recentGames.length;
  const currentSum = gameScores.reduce((sum, score) => sum + score, 0);
  const gamesPlayed = gameScores.length;

  for (let extraGames = 1; extraGames <= MAX_MILESTONE_GAMES; extraGames++) {
    const projectedAvg = (currentSum + extraGames * recentAvg) / (gamesPlayed + extraGames);
    const projectedRating = Math.min(max, Math.max(min, Math.round(base + projectedAvg * scale)));
    if (projectedRating >= target) {
      return { targetRating: target, gamesNeeded: extraGames };
    }
  }
  return null;
}
