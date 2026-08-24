import { createHash } from "crypto";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

function cookieName(token: string) {
  return `cs_${token}`;
}

function hashPin(pin: string) {
  return createHash("sha256").update(pin).digest("hex").slice(0, 24);
}

/**
 * Loads the event for this token and enforces the PIN-gated session cookie.
 * Redirects to the entry screen when the visitor hasn't verified the PIN yet
 * (or the PIN was since regenerated, invalidating older sessions).
 */
export async function getVerifiedEvent(token: string) {
  const event = await prisma.event.findUnique({ where: { accessToken: token } });
  if (!event) notFound();

  const cookieStore = await cookies();
  const verified = cookieStore.get(cookieName(token))?.value;
  if (verified !== hashPin(event!.accessPin)) {
    redirect(`/couple/${token}/enter`);
  }

  return event!;
}

/** Read-only check, for places that can't redirect (e.g. Route Handlers). */
export async function isCoupleVerified(token: string, accessPin: string) {
  const cookieStore = await cookies();
  const verified = cookieStore.get(cookieName(token))?.value;
  return verified === hashPin(accessPin);
}

export async function markCoupleVerified(token: string, pin: string) {
  const cookieStore = await cookies();
  cookieStore.set(cookieName(token), hashPin(pin), {
    httpOnly: true,
    sameSite: "lax",
    path: `/couple/${token}`,
    maxAge: 60 * 60 * 24 * 60,
  });
}
