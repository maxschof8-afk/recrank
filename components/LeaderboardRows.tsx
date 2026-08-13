"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";

const ROW_DURATION = 0.2;
const ROW_STAGGER_STEP = 0.04;
// Caps the stagger spread so the whole list always settles within ~400ms
// (ROW_DURATION + MAX_STAGGER_INDEX * ROW_STAGGER_STEP), regardless of roster size.
const MAX_STAGGER_INDEX = 5;

export interface LeaderboardRowData {
  playerId: string;
  rank: number;
  isTop: boolean;
  name: string;
  metaLine: string;
  rating: number | null;
}

export function LeaderboardRows({ rows }: { rows: LeaderboardRowData[] }) {
  const shouldReduceMotion = useReducedMotion();

  const rowVariants: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: shouldReduceMotion
        ? { duration: 0 }
        : {
            duration: ROW_DURATION,
            ease: "easeOut",
            delay: Math.min(index, MAX_STAGGER_INDEX) * ROW_STAGGER_STEP,
          },
    }),
  };

  return (
    <div className="flex flex-col gap-2">
      {rows.map((row, index) => (
        <motion.div
          key={row.playerId}
          custom={index}
          initial="hidden"
          animate="visible"
          variants={rowVariants}
        >
          <Link
            href={`/players/${row.playerId}`}
            className="flex items-center gap-4 rounded-2xl border border-hairline bg-card px-4 py-3 transition-colors hover:border-brand-blue/40"
          >
            <div
              className={
                row.isTop
                  ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue font-extrabold text-white shadow-[0_6px_16px_-4px_rgba(30,91,198,0.5)]"
                  : "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF1F6] font-extrabold text-muted"
              }
            >
              {row.rank}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-bold text-ink">{row.name}</div>
              <div className="truncate text-sm text-muted">{row.metaLine}</div>
            </div>
            <div
              className={
                row.isTop
                  ? "text-2xl font-extrabold tracking-tight text-brand-blue"
                  : "text-2xl font-extrabold tracking-tight text-ink"
              }
            >
              {row.rating === null ? (
                <span className="text-base font-normal text-muted">—</span>
              ) : (
                row.rating
              )}
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
