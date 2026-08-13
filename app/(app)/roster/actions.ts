"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTeamForCoach } from "@/lib/db/teams";
import { createPlayer, deletePlayer, setPlayerActive, updatePlayer } from "@/lib/db/players";

async function requireTeam() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const team = await getTeamForCoach(supabase, user.id);
  if (!team) redirect("/onboarding/team");

  return { supabase, team };
}

function parseJerseyNumber(formData: FormData): number | null {
  const raw = formData.get("jerseyNumber") as string;
  return raw === "" || raw == null ? null : Number(raw);
}

export async function addPlayer(formData: FormData) {
  const { supabase, team } = await requireTeam();
  const firstName = formData.get("firstName") as string;
  const lastInitial = (formData.get("lastInitial") as string) || null;
  const position = (formData.get("position") as string) || null;
  const jerseyNumber = parseJerseyNumber(formData);

  await createPlayer(supabase, team.id, { firstName, lastInitial, position, jerseyNumber });
  revalidatePath("/roster");
}

export async function editPlayer(playerId: string, formData: FormData) {
  const { supabase } = await requireTeam();
  const firstName = formData.get("firstName") as string;
  const lastInitial = (formData.get("lastInitial") as string) || null;
  const position = (formData.get("position") as string) || null;
  const jerseyNumber = parseJerseyNumber(formData);

  await updatePlayer(supabase, playerId, { firstName, lastInitial, position, jerseyNumber });
  revalidatePath("/roster");
  redirect("/roster");
}

export async function togglePlayerActive(playerId: string, active: boolean) {
  const { supabase } = await requireTeam();
  await setPlayerActive(supabase, playerId, active);
  revalidatePath("/roster");
}

export async function removePlayer(playerId: string) {
  const { supabase } = await requireTeam();
  await deletePlayer(supabase, playerId);
  revalidatePath("/roster");
}
