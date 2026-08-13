export type StatCategory = "offense" | "defense";

export interface StatDef {
  key: string;
  label: string;
  category: StatCategory;
  weight: number;
  // Positions that see this stat by default; only applied to offense stats — defense is always shown to everyone.
  positions?: string[];
}

export interface BadgeDef {
  key: string;
  label: string;
  description: string;
  evaluate(stats: Record<string, number>): boolean;
}

export interface RatingConfig {
  base: number;
  scale: number;
  min: number;
  max: number;
}

export interface HighlightStatDef {
  key: string;
  label: string;
  sumOf: string[];
}

export interface SportPack {
  id: string;
  label: string;
  positions: string[];
  stats: StatDef[];
  badges: BadgeDef[];
  rating: RatingConfig;
  // Display-only stat totals (e.g. "TD" = pass_td+rush_td+rec_td+def_td), consumed by
  // position (array order = display priority), never by key — keeps stat names out of the UI.
  highlightStats: HighlightStatDef[];
}
