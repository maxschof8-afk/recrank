import type { SportPack } from "../types";

export const flagFootballPack: SportPack = {
  id: "flag-football",
  label: "Flag Football",
  positions: ["QB", "WR", "RB", "C", "DB", "RUSH", "S"],
  stats: [
    { key: "pass_yds", label: "Passing Yards", category: "offense", weight: 0.05, positions: ["QB"] },
    { key: "pass_td", label: "Passing TD", category: "offense", weight: 4, positions: ["QB"] },
    { key: "int_thrown", label: "Interception Thrown", category: "offense", weight: -3, positions: ["QB"] },
    { key: "rush_yds", label: "Rushing Yards", category: "offense", weight: 0.07, positions: ["QB", "WR", "RB", "C"] },
    { key: "rush_td", label: "Rushing TD", category: "offense", weight: 6, positions: ["QB", "WR", "RB", "C"] },
    { key: "receptions", label: "Receptions", category: "offense", weight: 0.6, positions: ["WR", "RB", "C"] },
    { key: "rec_yds", label: "Receiving Yards", category: "offense", weight: 0.07, positions: ["WR", "RB", "C"] },
    { key: "rec_td", label: "Receiving TD", category: "offense", weight: 6, positions: ["WR", "RB", "C"] },
    { key: "flag_pulls", label: "Flag Pulls", category: "defense", weight: 1.3 },
    { key: "def_int", label: "Interception (Defense)", category: "defense", weight: 5 },
    { key: "sacks", label: "Sacks", category: "defense", weight: 3 },
    { key: "def_td", label: "Defensive TD", category: "defense", weight: 7 },
  ],
  rating: {
    base: 52,
    scale: 1.6,
    min: 40,
    max: 99,
  },
  highlightStats: [
    { key: "total_td", label: "TD", sumOf: ["pass_td", "rush_td", "rec_td", "def_td"] },
    { key: "total_yds", label: "Yds", sumOf: ["pass_yds", "rush_yds", "rec_yds"] },
    { key: "receptions", label: "Rec", sumOf: ["receptions"] },
    { key: "flag_pulls", label: "Flag Pulls", sumOf: ["flag_pulls"] },
    { key: "def_int", label: "INT", sumOf: ["def_int"] },
  ],
  badges: [
    {
      key: "CENTURY_CLUB",
      label: "Century Club",
      description: "100+ combined yards in a game",
      evaluate: (stats) =>
        (stats.pass_yds ?? 0) + (stats.rush_yds ?? 0) + (stats.rec_yds ?? 0) >= 100,
    },
    {
      key: "HAT_TRICK",
      label: "Hat Trick",
      description: "3+ total TDs in a game",
      evaluate: (stats) =>
        (stats.pass_td ?? 0) + (stats.rush_td ?? 0) + (stats.rec_td ?? 0) + (stats.def_td ?? 0) >= 3,
    },
    {
      key: "LOCKDOWN",
      label: "Lockdown",
      description: "8+ flag pulls in a game",
      evaluate: (stats) => (stats.flag_pulls ?? 0) >= 8,
    },
    {
      key: "BALL_HAWK",
      label: "Ball Hawk",
      description: "2+ interceptions in a game",
      evaluate: (stats) => (stats.def_int ?? 0) >= 2,
    },
  ],
};
