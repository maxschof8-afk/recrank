"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { Sparkles, TrendingUp, Trophy, Zap, Target, PartyPopper, type LucideIcon } from "lucide-react";
import { CountUpNumber } from "./CountUpNumber";
import type { InsightLine, InsightLineType } from "@/lib/insights/generate";

// Stat-grid items, insights, and badges stagger in as one continuous sequence,
// starting right after the card's own 250ms fade/rise finishes — the eye
// lands on the PWR number first, then these details.
const STAGGER_START = 0.25;
const STAGGER_STEP = 0.03;

const INSIGHT_ICONS: Record<InsightLineType, LucideIcon> = {
  trend: TrendingUp,
  teamLead: Trophy,
  ratingGain: Zap,
  milestone: Target,
  welcome: PartyPopper,
};

// Bolds numeric substrings (counts, yards, percents) in brand blue so the
// key figure in each insight stands out from the surrounding sentence.
function renderWithBoldNumbers(text: string) {
  const parts = text.split(/(\d[\d,]*\.?\d*%?)/g);
  return parts.map((part, index) =>
    /^\d/.test(part) ? (
      <strong key={index} className="font-extrabold text-brand-blue">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

interface HighlightItem {
  key: string;
  label: string;
  value: number;
}

interface Badge {
  key: string;
  label: string;
}

export function PlayerCard({
  teamName,
  playerName,
  position,
  jerseyNumber,
  rating,
  rank,
  highlightItems,
  gamesPlayed,
  badges,
  noBadgesHint,
  insightLines,
}: {
  teamName: string;
  playerName: string;
  position: string | null;
  jerseyNumber: number | null;
  rating: number | null;
  rank: number | null;
  highlightItems: HighlightItem[];
  gamesPlayed: number;
  badges: Badge[];
  noBadgesHint: string;
  insightLines: InsightLine[] | null;
}) {
  const shouldReduceMotion = useReducedMotion();

  const itemVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (index: number) => ({
      opacity: 1,
      transition: shouldReduceMotion
        ? { duration: 0 }
        : { duration: 0.2, delay: STAGGER_START + index * STAGGER_STEP },
    }),
  };

  const gridItemCount = highlightItems.length + 1; // +1 for the "Games" tile
  const insightCount = insightLines?.length ?? 0;
  const badgesStartIndex = gridItemCount + insightCount;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.25, ease: "easeOut" }}
      className="mx-auto flex max-w-sm flex-col gap-4"
    >
      <Link href="/leaderboard" className="text-sm font-semibold text-muted hover:text-ink">
        ‹ Back to leaderboard
      </Link>

      <div className="woven-texture overflow-hidden rounded-2xl bg-brand-blue px-6 py-8 text-center text-white">
        <div className="text-sm font-semibold text-brand-blue-light">{teamName}</div>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{playerName}</h1>
        <div className="mt-2 flex justify-center gap-2">
          {position && (
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
              {position}
            </span>
          )}
          {jerseyNumber != null && (
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
              #{jerseyNumber}
            </span>
          )}
        </div>

        <div className="mt-6 flex flex-col items-center">
          <div className="text-6xl font-extrabold tracking-tight">
            {rating === null ? "—" : <CountUpNumber value={rating} />}
          </div>
          <div className="text-xs font-bold tracking-wide text-brand-blue-light">PWR</div>
          <div className="mt-1 text-sm text-brand-blue-light">
            {rank ? `#${rank} on ${teamName}` : "Not yet ranked"}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-hairline bg-card p-5">
        <div className="grid grid-cols-3 gap-y-4 text-center">
          {highlightItems.map((item, index) => (
            <motion.div key={item.key} custom={index} initial="hidden" animate="visible" variants={itemVariants}>
              <div className="text-2xl font-extrabold text-ink">{item.value}</div>
              <div className="text-xs text-muted">{item.label}</div>
            </motion.div>
          ))}
          <motion.div
            custom={highlightItems.length}
            initial="hidden"
            animate="visible"
            variants={itemVariants}
          >
            <div className="text-2xl font-extrabold text-ink">{gamesPlayed}</div>
            <div className="text-xs text-muted">Games</div>
          </motion.div>
        </div>
      </div>

      {insightLines && insightLines.length > 0 && (
        <div className="rounded-2xl border border-hairline bg-card p-5 shadow-sm">
          <div className="mb-1 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-blue">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-ink">Scouting Report</span>
            </div>
            <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 text-xs font-bold text-brand-blue">
              AI
            </span>
          </div>
          <div className="flex flex-col">
            {insightLines.map((insight, index) => {
              const Icon = INSIGHT_ICONS[insight.type];
              return (
                <motion.div
                  key={index}
                  custom={gridItemCount + index}
                  initial="hidden"
                  animate="visible"
                  variants={itemVariants}
                  className={`flex items-start gap-3 py-3 ${index > 0 ? "border-t border-hairline" : ""}`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue/10">
                    <Icon className="h-4 w-4 text-brand-blue" />
                  </div>
                  <p className="pt-1 text-sm text-body">{renderWithBoldNumbers(insight.text)}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-hairline bg-card p-5">
        <div className="mb-2 text-sm font-semibold text-ink">Badges</div>
        {badges.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {badges.map((badge, index) => (
              <motion.span
                key={badge.key}
                custom={badgesStartIndex + index}
                initial="hidden"
                animate="visible"
                variants={itemVariants}
                className="rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-semibold text-brand-blue"
              >
                {badge.label}
              </motion.span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">{noBadgesHint}</p>
        )}
      </div>

      <div className="flex items-center justify-between px-1 text-xs text-muted">
        <span className="font-extrabold text-ink">RecRank</span>
        <span>Screenshot to share</span>
      </div>
    </motion.div>
  );
}
