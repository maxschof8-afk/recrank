# RecRank

RecRank is a stat-tracking and player-rating platform for youth flag football.

**Live App: [recrank.vercel.app](https://recrank.vercel.app)**

## About

Coaches log games from their phone — RecRank turns those stats into a PWR (power) rating for every player and a shareable player card they're proud to post. Built on a sport-pack architecture, so the rating engine and stat entry aren't hardcoded to flag football — a second sport is a config file, not a rewrite.

## Features

- **PWR ratings** — a per-player power rating computed from weighted, position-aware stats
- **Leaderboards** — ranked by rating, with win-loss records and team standings
- **Shareable player cards** — a signature, screenshot-ready view of each player's stats, rank, and earned badges
- **AI insights** — personalized, stat-grounded insight lines per player. All the math happens in code first; the Anthropic API only phrases the result, so the numbers you read are always accurate

## Tech Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [Supabase](https://supabase.com) (PostgreSQL, Auth, Row-Level Security)
- [Vercel](https://vercel.com) (hosting/deployment)
- [Anthropic API](https://www.anthropic.com) (AI insights)
