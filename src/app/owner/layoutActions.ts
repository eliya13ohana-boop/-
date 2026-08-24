"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentOwner } from "@/lib/session";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCatalogItem } from "@/lib/hallCatalog";

async function requireHall(hallId: string) {
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");
  const hall = await prisma.hall.findFirst({ where: { id: hallId, ownerId: owner!.id } });
  if (!hall) throw new Error("Hall not found");
  return hall;
}

export async function updateHallRoomSize(hallId: string, formData: FormData) {
  await requireHall(hallId);

  const roomWidth = Math.min(60, Math.max(3, parseFloat(String(formData.get("roomWidth"))) || 20));
  const roomDepth = Math.min(60, Math.max(3, parseFloat(String(formData.get("roomDepth"))) || 14));

  await prisma.hall.update({ where: { id: hallId }, data: { roomWidth, roomDepth } });
  revalidatePath(`/owner/halls/${hallId}/layout`);
}

export async function addHallObject(hallId: string, type: string) {
  await requireHall(hallId);
  const item = getCatalogItem(type);
  if (!item) throw new Error("Unknown catalog item");

  const created = await prisma.hallObject.create({
    data: { hallId, type, x: 0, z: 0, rotation: 0 },
  });
  revalidatePath(`/owner/halls/${hallId}/layout`);
  return created;
}

export async function updateHallObjectTransform(
  hallId: string,
  objectId: string,
  x: number,
  z: number,
  rotation: number
) {
  await requireHall(hallId);
  await prisma.hallObject.updateMany({
    where: { id: objectId, hallId },
    data: { x, z, rotation },
  });
  revalidatePath(`/owner/halls/${hallId}/layout`);
}

export async function deleteHallObject(hallId: string, objectId: string) {
  await requireHall(hallId);
  await prisma.hallObject.deleteMany({ where: { id: objectId, hallId } });
  revalidatePath(`/owner/halls/${hallId}/layout`);
}
