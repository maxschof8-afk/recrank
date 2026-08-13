// Perfect attendance is sport-agnostic (true for any sport with a season and
// games), so unlike other badges it isn't defined in a sport pack — this is
// the one deliberate exception to BadgeDef's single-game evaluate() contract.
export const IRONWOMAN_BADGE = {
  key: "IRONWOMAN",
  label: "Ironwoman",
  description: "Played every game the team logged this season",
};

export function hasIronwoman(gamesPlayed: number, teamGamesThisSeason: number): boolean {
  return teamGamesThisSeason > 0 && gamesPlayed === teamGamesThisSeason;
}
