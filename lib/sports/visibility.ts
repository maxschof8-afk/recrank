import type { SportPack, StatDef } from "./types";

export function getDefenseStats(pack: SportPack): StatDef[] {
  return pack.stats.filter((stat) => stat.category === "defense");
}

export function getDefaultOffenseStats(pack: SportPack, position: string | null): StatDef[] {
  return pack.stats.filter(
    (stat) => stat.category === "offense" && isVisibleByDefault(stat, position),
  );
}

export function getHiddenOffenseStats(pack: SportPack, position: string | null): StatDef[] {
  return pack.stats.filter(
    (stat) => stat.category === "offense" && !isVisibleByDefault(stat, position),
  );
}

function isVisibleByDefault(stat: StatDef, position: string | null): boolean {
  if (!stat.positions) return true;
  if (!position) return true;
  return stat.positions.includes(position);
}
