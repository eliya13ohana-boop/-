"use server";

import { prisma } from "@/lib/prisma";
import { setOwnerSession, clearOwnerSession, getCurrentOwner } from "@/lib/session";
import { genEventToken, genAccessPin } from "@/lib/tokens";
import { hashPassword, verifyPassword } from "@/lib/password";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function loginOwner(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const name = String(formData.get("name") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    redirect("/owner/login?error=missing");
  }

  const existing = await prisma.hallOwner.findUnique({ where: { email } });

  if (existing) {
    if (existing.passwordHash === "") {
      // Legacy account created before passwords existed: claim it now.
      await prisma.hallOwner.update({
        where: { id: existing.id },
        data: { passwordHash: hashPassword(password), name: name || existing.name },
      });
    } else if (!verifyPassword(password, existing.passwordHash)) {
      redirect("/owner/login?error=invalid");
    }
    await setOwnerSession(existing.id);
    redirect("/owner");
  }

  if (!name) {
    redirect("/owner/login?error=name-required");
  }

  const owner = await prisma.hallOwner.create({
    data: { email, name, passwordHash: hashPassword(password) },
  });

  await setOwnerSession(owner.id);
  redirect("/owner");
}

export async function logoutOwner() {
  await clearOwnerSession();
  redirect("/owner/login");
}

export async function createHall(formData: FormData) {
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");

  const name = String(formData.get("name") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const defaultTableQuota = Math.max(
    0,
    parseInt(String(formData.get("defaultTableQuota") || "8"), 10) || 8
  );
  const defaultVipQuota = Math.max(
    0,
    parseInt(String(formData.get("defaultVipQuota") || "2"), 10) || 2
  );
  if (!name) return;

  await prisma.hall.create({
    data: {
      ownerId: owner!.id,
      name,
      address: address || null,
      defaultTableQuota,
      defaultVipQuota,
    },
  });

  revalidatePath("/owner");
}

export async function createEvent(hallId: string, formData: FormData) {
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");

  const hall = await prisma.hall.findFirst({
    where: { id: hallId, ownerId: owner!.id },
  });
  if (!hall) throw new Error("Hall not found");

  const partner1FirstName = String(formData.get("partner1FirstName") || "").trim();
  const partner1LastName = String(formData.get("partner1LastName") || "").trim();
  const partner1Phone = String(formData.get("partner1Phone") || "").trim();
  const partner1ExtraPhone = String(formData.get("partner1ExtraPhone") || "").trim();
  const partner1Email = String(formData.get("partner1Email") || "").trim();
  const partner2FirstName = String(formData.get("partner2FirstName") || "").trim();
  const partner2LastName = String(formData.get("partner2LastName") || "").trim();
  const partner2Phone = String(formData.get("partner2Phone") || "").trim();
  const partner2ExtraPhone = String(formData.get("partner2ExtraPhone") || "").trim();
  const partner2Email = String(formData.get("partner2Email") || "").trim();
  const eventDate = String(formData.get("eventDate") || "");

  if (!partner1FirstName || !partner2FirstName || !eventDate) return;

  const coupleNames = [
    [partner1FirstName, partner1LastName].filter(Boolean).join(" "),
    [partner2FirstName, partner2LastName].filter(Boolean).join(" "),
  ].join(" ו");

  await prisma.event.create({
    data: {
      hallId,
      coupleNames,
      partner1FirstName,
      partner1LastName,
      partner1Phone: partner1Phone || null,
      partner1ExtraPhone: partner1ExtraPhone || null,
      partner1Email: partner1Email || null,
      partner2FirstName,
      partner2LastName,
      partner2Phone: partner2Phone || null,
      partner2ExtraPhone: partner2ExtraPhone || null,
      partner2Email: partner2Email || null,
      eventDate: new Date(eventDate),
      accessToken: genEventToken(),
      accessPin: genAccessPin(),
      tableQuota: hall.defaultTableQuota,
      vipQuota: hall.defaultVipQuota,
    },
  });

  revalidatePath(`/owner/halls/${hallId}`);
}

export async function deleteEvent(hallId: string, eventId: string) {
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");

  const event = await prisma.event.findFirst({
    where: { id: eventId, hall: { id: hallId, ownerId: owner!.id } },
  });
  if (!event) throw new Error("Event not found");

  await prisma.$transaction([
    prisma.seatingConflict.deleteMany({ where: { eventId } }),
    prisma.guest.deleteMany({ where: { eventId } }),
    prisma.table.deleteMany({ where: { eventId } }),
    prisma.tag.deleteMany({ where: { eventId } }),
    prisma.event.delete({ where: { id: eventId } }),
  ]);

  revalidatePath(`/owner/halls/${hallId}`);
}

export async function regenerateAccessPin(hallId: string, eventId: string) {
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");

  const event = await prisma.event.findFirst({
    where: { id: eventId, hall: { id: hallId, ownerId: owner!.id } },
  });
  if (!event) throw new Error("Event not found");

  await prisma.event.update({
    where: { id: eventId },
    data: { accessPin: genAccessPin() },
  });

  revalidatePath(`/owner/halls/${hallId}`);
}
