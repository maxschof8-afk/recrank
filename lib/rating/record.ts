export interface TeamRecord {
  wins: number;
  losses: number;
  ties: number;
}

export function computeTeamRecord(
  games: { team_score: number | null; opponent_score: number | null }[],
): TeamRecord {
  const record: TeamRecord = { wins: 0, losses: 0, ties: 0 };
  for (const game of games) {
    if (game.team_score == null || game.opponent_score == null) continue;
    if (game.team_score > game.opponent_score) record.wins += 1;
    else if (game.team_score < game.opponent_score) record.losses += 1;
    else record.ties += 1;
  }
  return record;
}
