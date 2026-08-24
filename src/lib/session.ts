import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "owner_id";

export async function getCurrentOwner() {
  const store = await cookies();
  const ownerId = store.get(COOKIE_NAME)?.value;
  if (!ownerId) return null;
  return prisma.hallOwner.findUnique({ where: { id: ownerId } });
}

export async function setOwnerSession(ownerId: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, ownerId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function clearOwnerSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
