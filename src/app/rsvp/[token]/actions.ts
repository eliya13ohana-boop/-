"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function setRsvpStatus(rsvpToken: string, status: "NO" | "MAYBE") {
  await prisma.guest.update({
    where: { rsvpToken },
    data: { rsvpStatus: status },
  });
  revalidatePath(`/rsvp/${rsvpToken}`);
}

export async function confirmYes(rsvpToken: string, partySize: number) {
  const size = Math.max(1, Math.floor(partySize) || 1);
  await prisma.guest.update({
    where: { rsvpToken },
    data: { rsvpStatus: "YES", partySize: size },
  });
  revalidatePath(`/rsvp/${rsvpToken}`);
}
