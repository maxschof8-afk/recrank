import type { SportPack } from "@/lib/sports/types";
import { computeGameScore, computeSeasonRating, type StatLine } from "./pwr";

export interface LeaderboardPlayer {
  id: string;
  first_name: string;
  last_initial: string | null;
  position: string | null;
}

export interface LeaderboardRow<P extends LeaderboardPlayer = LeaderboardPlayer> {
  player: P;
  rating: number | null;
  gamesPlayed: number;
}

export function buildLeaderboardRows<P extends LeaderboardPlayer>(
  pack: SportPack,
  players: P[],
  statsByPlayer: Record<string, StatLine[]>,
): LeaderboardRow<P>[] {
  return players
    .map((player) => {
      const gameStats = statsByPlayer[player.id] ?? [];
      const gamesPlayed = gameStats.length;
      const rating =
        gamesPlayed === 0
          ? null
          : computeSeasonRating(pack, gameStats.map((stats) => computeGameScore(pack, stats)));
      return { player, rating, gamesPlayed };
    })
    .sort((a, b) => {
      if (a.rating === null && b.rating === null) {
        return a.player.first_name.localeCompare(b.player.first_name);
      }
      if (a.rating === null) return 1;
      if (b.rating === null) return -1;
      return b.rating - a.rating || b.gamesPlayed - a.gamesPlayed;
    });
}
