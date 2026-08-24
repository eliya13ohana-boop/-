"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { autoArrange } from "@/lib/seating";
import { getVerifiedEvent as getEventByToken } from "@/lib/coupleAuth";

export async function moveGuestToTable(
  token: string,
  guestId: string,
  tableId: string | null
) {
  const event = await getEventByToken(token);
  await prisma.guest.updateMany({
    where: { id: guestId, eventId: event.id },
    data: { tableId },
  });
  revalidatePath(`/couple/${token}/seating`);
}

export async function runAutoArrange(token: string): Promise<string[]> {
  const event = await getEventByToken(token);
  const [allGuests, tables, conflicts] = await Promise.all([
    prisma.guest.findMany({
      where: { eventId: event.id, rsvpStatus: "YES" },
      include: { tag: true, table: true },
    }),
    // VIP tables are reserved for manual seating only; the algorithm only
    // fills regular tables so the couple keeps full control of who sits there.
    prisma.table.findMany({ where: { eventId: event.id, type: "regular" } }),
    prisma.seatingConflict.findMany({ where: { eventId: event.id } }),
  ]);

  // Guests already manually seated at a VIP table are left untouched.
  const guests = allGuests.filter((g) => g.table?.type !== "vip");

  const { assignments, warnings } = autoArrange(
    guests.map((g) => ({
      id: g.id,
      tagId: g.tagId,
      tagName: g.tag?.name ?? "ללא קבוצה",
      partySize: g.partySize,
    })),
    tables.map((t) => ({ id: t.id, name: t.name, capacity: t.capacity })),
    conflicts.map((c) => ({ guestAId: c.guestAId, guestBId: c.guestBId }))
  );

  await prisma.$transaction(
    guests.map((g) =>
      prisma.guest.update({
        where: { id: g.id },
        data: { tableId: assignments[g.id] ?? null },
      })
    )
  );

  revalidatePath(`/couple/${token}/seating`);
  return warnings;
}

export async function addConflict(
  token: string,
  guestAId: string,
  guestBId: string
) {
  if (!guestAId || !guestBId || guestAId === guestBId) return;
  const event = await getEventByToken(token);
  const [a, b] = [guestAId, guestBId].sort();

  await prisma.seatingConflict.upsert({
    where: { eventId_guestAId_guestBId: { eventId: event.id, guestAId: a, guestBId: b } },
    update: {},
    create: { eventId: event.id, guestAId: a, guestBId: b },
  });
  revalidatePath(`/couple/${token}/seating`);
}

export async function removeConflict(token: string, conflictId: string) {
  const event = await getEventByToken(token);
  await prisma.seatingConflict.deleteMany({
    where: { id: conflictId, eventId: event.id },
  });
  revalidatePath(`/couple/${token}/seating`);
}
