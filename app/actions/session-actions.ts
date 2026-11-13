"use server";

import { redirect } from "next/navigation";
import { destroySession } from "@/lib/session";

export async function endJourney() {
  await destroySession();
  redirect("/entrar");
}
