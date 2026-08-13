import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { InsightFacts } from "./facts";

export type InsightLineType = "trend" | "teamLead" | "ratingGain" | "milestone" | "welcome";

export interface InsightLine {
  type: InsightLineType;
  text: string;
}

const InsightLineSchema = z.object({
  type: z.enum(["trend", "teamLead", "ratingGain", "milestone", "welcome"]),
  text: z.string(),
});

const InsightsSchema = z.object({
  lines: z.array(InsightLineSchema).min(1).max(3),
});

const SYSTEM_PROMPT = `You write short, personal performance insights for a youth flag football player, in an encouraging coach's voice.

For each line you write, tag it with which category of fact it's based on:
- "trend" — a stat rate improving over her last games
- "teamLead" — she's the outright team leader in a stat
- "ratingGain" — her season rating has gone up since her first game
- "milestone" — she's within a few games of reaching a new rating tier
- "welcome" — this is her very first logged game (use only when firstGame is true, and it must be the only line)

Rules:
- Use ONLY the facts provided. Never invent or estimate a stat, number, or comparison not given to you.
- Write 1-3 short lines, each under 15 words, each a complete sentence.
- Be specific: reference real numbers from the facts.
- Be strictly positive and constructive. Never mention appearance. Never frame a comparison in a way that could feel like putting another player down.
- No cliches ("keep up the good work", "great job"). No filler. Every line should say something the player couldn't already tell from one glance at the stat grid — favor comparisons (vs her own past games, vs the team) and progress framing over restating a single stat.
- If the facts indicate this is the player's first logged game (firstGame: true), write exactly one line tagged "welcome", acknowledging her first game — don't force a comparison that doesn't exist yet.`;

export async function generateInsightLines(facts: InsightFacts): Promise<InsightLine[] | null> {
  try {
    const client = new Anthropic();
    const response = await client.messages.parse({
      model: "claude-opus-4-8",
      max_tokens: 512,
      output_config: { format: zodOutputFormat(InsightsSchema), effort: "low" },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: JSON.stringify(facts) }],
    });
    return response.parsed_output?.lines ?? null;
  } catch (error) {
    console.error("Insight generation failed", error);
    return null;
  }
}
