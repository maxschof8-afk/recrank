# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

RecRank (Phase 1): standings, ratings, and roster/stat tracking for rec sports, starting with flag football. One coach per team logs games from a phone; the app computes a per-player PWR (power) rating from weighted stats. Built with a sport-pack architecture so a second sport is a config module, not an engine change — see `RECRANK_GAMEPLAN` in `docs/` for product strategy and phased roadmap (Phase 1 is auth/team/roster/stats/leaderboard only; shareable player cards, verification, and multi-sport are later phases, not yet built).

## Commands

```bash
npm run dev          # dev server (Turbopack)
npm run build        # production build — also runs the TypeScript check
npm run lint         # eslint
npm test             # vitest run (all tests, single pass)
npx vitest            # vitest watch mode
npx vitest run lib/rating/pwr.test.ts   # single test file
npx vitest run -t "awards CENTURY_CLUB" # single test by name
npx tsc --noEmit      # type-check only, no build
```

No E2E/browser test tooling is wired up yet. Verify UI changes by running `npm run dev` and clicking through, or with a script against the live Supabase project (see `lib/supabase/database.types.ts` for the schema shape) — there's no seed/fixture data, so scratch scripts create-then-delete their own rows.

## Architecture

### Sport-pack pattern (the core abstraction)

Everything sport-specific — stat definitions, rating weights, badge thresholds, positions — lives in `lib/sports/<sport-id>/config.ts` as a `SportPack` object (shape in `lib/sports/types.ts`). Engine code in `lib/rating/pwr.ts` and `lib/sports/visibility.ts` only ever reads from a `SportPack`; it never references "flag football" or any stat key by name. `lib/sports/registry.ts` is the single place that knows which packs exist (`getSportPack(id)`, `listSportPacks()`). A team's `sport_pack_id` column picks its pack at runtime.

Adding sport #2 means writing a new `lib/sports/<id>/config.ts` and registering it — no changes to the rating engine, stat-entry UI, or leaderboard.

### Rating engine (`lib/rating/`)

- `pwr.ts`: `computeGameScore(pack, statLine)` — sums `statValue * weight` across the pack's stat defs. `computeSeasonRating(pack, gameScores[])` — `clamp(round(base + avg(gameScores) * scale), min, max)`; base/scale/min/max come from `pack.rating`, not hardcoded. A player with zero games has no rating — every consumer must check `gamesPlayed === 0` and show "—" rather than calling this with an empty array (it silently returns the base rating, which looks real but isn't). `evaluateBadges(pack, statLine)` — single-game badge predicates from the pack. `computeEarnedBadges(pack, gameStatLines[])` — unions `evaluateBadges` across every game a player has, deduped by key. **Never** evaluate badges against a summed season total — a season-long sum fed into a single-game threshold (e.g. "100+ yards in a game") becomes trivially true for almost everyone after a few games.
- `leaderboard.ts`: `buildLeaderboardRows(pack, players, statsByPlayer)` — the one place rating-or-null + sort order (rated-desc, unrated-last-alphabetical) is computed. Both the leaderboard and the player card import this rather than each re-deriving rank.
- `aggregate.ts`: `computeHighlightTotals(pack, gameStatLines[])` — sums each of the pack's `highlightStats` (`{key, label, sumOf}`) across games. Consumers use **positional slicing** (`pack.highlightStats.slice(0, 2)` for the leaderboard meta-line, the full array for the player card grid) instead of looking up by key — keeps stat names out of every component.
- `attendance.ts`: `hasIronwoman(gamesPlayed, teamGamesThisSeason)` + `IRONWOMAN_BADGE`. Perfect attendance is sport-agnostic (true for any sport with a season), so unlike other badges it's **not** in the sport pack — this is the one deliberate exception to `BadgeDef`'s single-game `evaluate()` contract. Don't be tempted to generalize `BadgeDef` for this one case.
- `record.ts`: `computeTeamRecord(games)` — wins/losses/ties from `team_score`/`opponent_score`, skipping games missing either score.

### Position-aware stat visibility (`lib/sports/visibility.ts`)

Each offense `StatDef` can carry a `positions` allowlist (e.g. `pass_td` → `["QB"]`). Defense stats are always shown to every player regardless of position — rec flag football players commonly play both ways. `getDefaultOffenseStats` / `getHiddenOffenseStats` / `getDefenseStats` split a pack's stats for a given player position; the game stat-entry UI uses these to show only relevant fields by default, with a per-player "show all" checkbox (pure CSS `peer`/`peer-checked`, no client JS) to reveal the rest for hybrid players.

### Data model / RLS

Schema lives in `supabase/migrations/` (hand-applied via the Supabase SQL editor — no CLI/linked project, so new migrations need the same manual apply-and-tell-the-user-what-ran flow). Five tables: `teams` → `seasons` → `players` / `games` → `game_stats`. `game_stats.stats` is a `jsonb` blob keyed by sport-pack stat keys (only nonzero values are stored) — this is what lets a new sport pack ship without a schema migration. Every table has row-level security scoped to `coach_id = auth.uid()` (directly on `teams`, via join for the rest), enforced in Postgres, not just in the app. One team per coach in Phase 1. `players.jersey_number` and `games.team_score`/`games.opponent_score` (all nullable integers) were added in the second migration for the player-card/win-loss-record work.

`lib/supabase/database.types.ts` is hand-written (no linked Supabase CLI project to codegen from). If you add/change a table, update this file too — and note that `@supabase/postgrest-js`'s generic constraints require every table to include `Relationships: []` and the schema to include `Views`/`Functions` (even as `Record<string, never>`), or type inference silently degrades to `never` on every query.

### Auth & route protection

`proxy.ts` (renamed from `middleware.ts` — this Next.js version deprecated that convention, see `AGENTS.md`) wraps `lib/supabase/middleware.ts`'s `updateSession`, which both refreshes the Supabase session cookie and redirects: unauthenticated users away from any of `/dashboard`, `/onboarding`, `/roster`, `/games`, `/leaderboard`; authenticated users away from `/login`/`/signup`. Route handlers/pages still re-check `auth.getUser()` themselves (Supabase's recommended pattern — proxy-level checks alone aren't sufficient for Server Functions, see the Next.js proxy docs).

All protected pages live under the `app/(app)/` route group, which has a shared `layout.tsx` that re-fetches the user's team and redirects to `/onboarding/team` if none exists yet (one-team-per-coach). Server actions for mutations sit alongside their routes (`app/(app)/roster/actions.ts`, `app/(app)/games/actions.ts`) rather than in `lib/db/`, which holds only the Supabase query helpers.

### Design system

Color tokens live in `app/globals.css` under a Tailwind v4 `@theme` block (`brand-blue`, `brand-blue-light`, `opponent-red`, `ink`, `body`, `muted`, `hairline`, `page`, `card`) plus `--radius-2xl: 15px` (overrides Tailwind's default so `rounded-2xl` is the one card radius used everywhere). The identity rule: **blue is always "your team," red is always "the opponent"** — never use `opponent-red` for the coach's own team UI (destructive/danger actions like "Remove player" are the one accepted exception, since that's a UI-danger convention, not team branding). Light-only, no dark mode — the `prefers-color-scheme: dark` override was deliberately removed.

### Player card (`app/(app)/players/[id]/page.tsx`)

The signature, screenshot-oriented view — tap a leaderboard row to open it. Composes `buildLeaderboardRows` (rank), `computeHighlightTotals` (stat grid), `computeEarnedBadges` + `hasIronwoman` (badges row), `getInsights` (AI insights, see below) — no new data-fetching logic beyond what the leaderboard already needed, just a different view over the same season stats.

### Entrance animations (Motion)

`motion` (motion.dev, the Framer Motion successor) is used for exactly two things, both entrance-only: the player card's fade+rise-in with a count-up PWR number (`components/PlayerCard.tsx`, `components/CountUpNumber.tsx`) and the leaderboard rows' staggered fade+rise (`components/LeaderboardRows.tsx`). Data fetching stays in server-component pages; only presentation is client-side (`"use client"`). Every animated component checks `useReducedMotion()` and drops to `duration: 0` when set — `CountUpNumber` additionally guards with a `useRef` so a data refresh after the initial mount snaps to the new value instead of re-animating. Only `opacity` and `transform` (`y`) are ever animated, never layout properties. Stat-grid tiles, the Insights section, and badge chips on the player card all share one continuous stagger sequence (`custom={index}` into a shared `itemVariants`) — extending this sequence to a new section is just picking the right starting index, not new animation code.

### AI Insights (`lib/insights/`)

1-3 short, personal, stat-grounded lines per player, shown on the player card. Strict separation, enforced by construction: `facts.ts` (`computeInsightFacts`, pure, unit-tested) does 100% of the stats math — trends, team-leading stats, rating gain since game 1, games-to-next-milestone — and `generate.ts` (`generateInsightLines`) only asks Claude (`claude-opus-4-8`, structured output via `client.messages.parse()` + a Zod schema, not tool-use) to *phrase* those precomputed facts into short lines. The model is never given raw stat lines and never asked to calculate anything. Youth-safety constraint baked into both layers: `computeTeamLeads` only ever credits the outright #1 (never a rank, never "#2 of 8"), and the system prompt forbids appearance-related or negatively-framed comparisons.

Regeneration is triggered from `saveStats` (`app/(app)/games/actions.ts`) via Next's `after()` API — runs post-response so it never delays the coach's "Save game" redirect, and regenerates the whole active roster in parallel (`Promise.allSettled`) since team-leading facts can shift for players who weren't even in that game. Stored in `player_insights` (one row per player per season, upserted); the player-card page just reads it — no API call on page view. `lib/db/gameStats.ts`'s `getOrderedStatsForTeamSeason` exists specifically for this: unlike `getStatsForTeamSeason` (order-independent, used for sums elsewhere), trend/first-game facts need true chronological game order.

`ANTHROPIC_API_KEY` is server-only (never `NEXT_PUBLIC_`).

### Known deprecation note

This project's `AGENTS.md` warns that the installed Next.js version has breaking changes vs. training data — check `node_modules/next/dist/docs/` before assuming an API works the way you remember. The `middleware` → `proxy` rename (Next 16) was caught this way; there may be others.

## Progress log

Update this section at the end of each session (per the gameplan's stated workflow) — what shipped, what's next, anything a future session shouldn't relitigate.

**2026-07-22 — Phase 1 core build**

Built in order: Next.js/TS/Tailwind scaffold → sport-pack interface + flag-football config → PWR rating engine (unit-tested) → Supabase project + schema/RLS (hand-applied via SQL editor) → auth + team onboarding → roster CRUD → game logging → leaderboard. Then iterated on three UX fixes: leaderboard hides ratings for 0-game players (sorts them last instead of showing a misleading base rating), game stat entry rebuilt as mobile-first expandable per-player cards (was an unusable wide table on phone), and stat fields are now position-aware (QB sees passing+rushing, WR/RB/C see receiving+rushing, defense stats always shown to everyone, with a per-player "show all" override for hybrid players) — all driven by `positions` arrays on `StatDef` in the sport pack, not hardcoded in the UI. Also caught and fixed the Next 16 `middleware` → `proxy` rename via `AGENTS.md`'s warning. Verified against the live Supabase project (real signup → team → roster → game → stats → leaderboard math), not just type-check/build.

Known project-setting note: Supabase "Confirm email" is currently **disabled** for this project (a deliberate choice for faster Phase 1 iteration — re-enable before wider pilot use if unconfirmed signups become a concern).

**2026-07-25 — Deployed to Vercel**

Live at **https://recrank.vercel.app**. Deployed via Vercel CLI with a scoped access token (not GitHub-integration-based — no remote is connected, deploys are manual `vercel --prod` runs). `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` are set in Vercel's Production + Preview environments. Verified the live URL redirects/renders correctly, same as local.

**2026-07-27 — Design system + player card**

Full visual restyle (blue = your team, red = opponent only, light/premium/rounded-card look, tokens in `app/globals.css`) applied across every screen, plus the new player-card view (`/players/[id]`) — the app's signature screenshot-oriented screen. Required two real (approved) scope additions beyond pure styling: `players.jersey_number` and `games.team_score`/`opponent_score` (second migration). Added five small pure `lib/rating/` helpers (`leaderboard.ts`, `aggregate.ts`, `attendance.ts`, `record.ts`, plus `computeEarnedBadges` in `pwr.ts`) rather than growing `pwr.ts` into a catch-all, and made sure badge/highlight math unions per-game results instead of summing season totals through single-game thresholds (see Rating engine section above — this was the easiest place to introduce a subtle correctness bug). Ironwoman badge is sport-agnostic "perfect attendance," deliberately kept out of the sport pack. Leaderboard moved off an HTML `<table>` to card rows (needed for rank-square + tap-to-open-card layout). Verified against the live Supabase project with two logged games (win + loss) proving win-loss record, per-game badge union (not season-sum), and Ironwoman's played-every-game logic all independently.

**2026-07-27 (same day, later) — Redeploy + entrance animations**

Redeployed the restyled build to `recrank.vercel.app` (confirmed live via curl — the new `bg-brand-blue` class actually shipped, not just built locally). Then added `motion` for three specific, restrained entrance animations (player card fade+rise + PWR count-up, staggered stat-grid/badge reveal, staggered leaderboard rows) per an explicit "premium fitness app, not flashy" brief with hard rules: `prefers-reduced-motion` skips everything, entrance-only (no re-trigger on data refresh), nothing over 600ms, opacity/transform only. See Entrance Animations section above for the mechanism.

**2026-08-02 — AI Insights**

Built the "zinger" feature: 1-3 personal, stat-grounded insight lines per player on the player card, generated by Claude from precomputed facts (see AI Insights section above — the core discipline was keeping 100% of the math in `lib/insights/facts.ts` and giving the model zero room to invent or calculate). Caught two real bugs before they shipped: (1) the existing `getStatsForTeamSeason` doesn't guarantee chronological order, which would have silently broken every trend/first-game fact — added a dedicated ordered query; (2) naive full-roster regeneration inside the request would either block "Save game" for several seconds or risk a serverless timeout on a full roster — solved with Next's `after()` API (confirmed stable and Vercel-supported by reading `node_modules/next/dist/docs` before relying on it) plus `Promise.allSettled` for parallel, failure-isolated per-player calls. Verified twice: 11 new unit tests for the stats-math edge cases (0 games, first game, positive-only rating gain, trend threshold, outright-leader-only team leads, milestone reachability), and a live script against the real Anthropic + Supabase project that logged 5 games across 3 varied player profiles and printed the actual generated lines — all specific, true, and positively framed, matching the user's own "oh that's cool" bar. One live-observed tuning opportunity, not yet acted on: very large trend percentages (e.g. a jump from a near-zero baseline reads as "367%") are mathematically correct but can read oddly to a kid — worth capping or reframing if it comes up again with real data.

**What's next**

- Nothing currently blocking — Phase 1 feature set, design system, player card, entrance animations, and AI Insights are all functionally complete and verified (unit tests + live API/DB scripts + dev server).
- Not yet done: redeploy with AI Insights + animations (need to add `ANTHROPIC_API_KEY` to Vercel's Production + Preview env vars before that redeploy, same as the Supabase vars were added), pilot coach using it for real games, games list/history page beyond the dashboard's "recent 5", visual QA in an actual browser (no browser/screenshot tool has been available in any session so far — all UI verification has been code-level + data/logic-level).
- Possible follow-up, not urgent: revisit the trend-percentage phrasing in the Insights prompt/facts if a very large jump (small baseline) produces an odd-reading number in real pilot data.
- Nothing to relitigate: one-team-per-coach, jsonb stat storage, position→stat visibility and highlight-stat aggregation living in the sport pack config (never hardcoded stat keys in UI), the flag-football stat/weight/badge list, jersey number as nullable integer (not text), scores entered post-game on the stat-entry page (not at game creation), the Motion animation timing/easing values, and the insights architecture (compute-then-phrase, whole-roster background regen via `after()`, outright-leader-only team comparisons) are all settled decisions from this session and prior approvals.
