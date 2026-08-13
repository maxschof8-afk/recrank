"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createTeamWithFirstSeason, getTeamForCoach } from "@/lib/db/teams";
import { getSportPack } from "@/lib/sports/registry";

export async function createTeam(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const existing = await getTeamForCoach(supabase, user.id);
  if (existing) redirect("/dashboard");

  const name = formData.get("name") as string;
  const sportPackId = formData.get("sportPackId") as string;

  // Throws if the pack id isn't registered, guarding against a tampered form value.
  getSportPack(sportPackId);

  await createTeamWithFirstSeason(supabase, user.id, name, sportPackId);

  redirect("/dashboard");
}
