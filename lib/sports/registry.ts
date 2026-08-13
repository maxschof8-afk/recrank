import { flagFootballPack } from "./flag-football/config";
import type { SportPack } from "./types";

const sportPacks: Record<string, SportPack> = {
  [flagFootballPack.id]: flagFootballPack,
};

export function getSportPack(id: string): SportPack {
  const pack = sportPacks[id];
  if (!pack) {
    throw new Error(`Unknown sport pack: ${id}`);
  }
  return pack;
}

export function listSportPacks(): SportPack[] {
  return Object.values(sportPacks);
}
