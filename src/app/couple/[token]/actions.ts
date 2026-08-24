"use server";

import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { genRsvpToken } from "@/lib/tokens";
import { pickTagColor } from "@/lib/colors";
import { getVerifiedEvent as getEventByToken } from "@/lib/coupleAuth";
import { revalidatePath } from "next/cache";

const NAME_KEYS = ["שם", "שם מלא", "name", "full name", "fullname"];
const FIRST_NAME_KEYS = ["שם פרטי", "first name", "firstname"];
const LAST_NAME_KEYS = ["שם משפחה", "last name", "lastname", "surname"];
const PHONE_KEYS = ["טלפון נייד", "טלפון", "נייד", "phone", "mobile", "cell"];
const PARTY_SIZE_KEYS = [
  "כמות מוזמנים",
  "כמות",
  "מספר מוזמנים",
  "party size",
  "guests",
  "count",
];
const TAG_KEYS = ["קבוצה", "תגית", "group", "tag", "category"];

function normalizeKey(k: string) {
  return k.trim().toLowerCase();
}

function pick(row: Record<string, unknown>, keys: string[]): string {
  const normalized = new Map<string, unknown>();
  for (const [k, v] of Object.entries(row)) normalized.set(normalizeKey(k), v);
  for (const key of keys) {
    const v = normalized.get(key);
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      return String(v).trim();
    }
  }
  return "";
}

export async function uploadGuestsExcel(token: string, formData: FormData) {
  const event = await getEventByToken(token);
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" }) as Record<
    string,
    unknown
  >[];

  const parsedRows = rows
    .map((row) => {
      const firstName = pick(row, FIRST_NAME_KEYS);
      const lastName = pick(row, LAST_NAME_KEYS);
      const fullName = pick(row, NAME_KEYS);
      const name = [firstName, lastName].filter(Boolean).join(" ") || fullName;
      const partySizeRaw = pick(row, PARTY_SIZE_KEYS);
      const partySize = Math.max(1, parseInt(partySizeRaw, 10) || 1);
      return {
        name,
        phone: pick(row, PHONE_KEYS),
        partySize,
        tagName: pick(row, TAG_KEYS),
      };
    })
    .filter((r) => r.name);

  const tagNames = new Set<string>();
  for (const r of parsedRows) if (r.tagName) tagNames.add(r.tagName);

  const existingTags = await prisma.tag.findMany({ where: { eventId: event.id } });
  const tagMap = new Map(existingTags.map((t) => [t.name, t.id]));
  const usedColors = existingTags.map((t) => t.color);

  for (const name of tagNames) {
    if (tagMap.has(name)) continue;
    const color = pickTagColor(usedColors);
    usedColors.push(color);
    const tag = await prisma.tag.create({
      data: { eventId: event.id, name, color },
    });
    tagMap.set(name, tag.id);
  }

  for (const r of parsedRows) {
    await prisma.guest.create({
      data: {
        eventId: event.id,
        name: r.name,
        phone: r.phone || null,
        partySize: r.partySize,
        tagId: r.tagName ? tagMap.get(r.tagName) ?? null : null,
        rsvpToken: genRsvpToken(),
      },
    });
  }

  revalidatePath(`/couple/${token}`);
}

export async function addGuestManually(token: string, formData: FormData) {
  const event = await getEventByToken(token);
  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const name = [firstName, lastName].filter(Boolean).join(" ");
  if (!name) return;
  const phone = String(formData.get("phone") || "").trim();
  const tagId = String(formData.get("tagId") || "").trim();
  const partySize = Math.max(1, parseInt(String(formData.get("partySize") || "1"), 10) || 1);

  await prisma.guest.create({
    data: {
      eventId: event.id,
      name,
      phone: phone || null,
      tagId: tagId || null,
      partySize,
      rsvpToken: genRsvpToken(),
    },
  });

  revalidatePath(`/couple/${token}`);
}

export async function setGuestPartySize(
  token: string,
  guestId: string,
  partySize: number
) {
  const event = await getEventByToken(token);
  const size = Math.max(1, Math.floor(partySize) || 1);
  await prisma.guest.updateMany({
    where: { id: guestId, eventId: event.id },
    data: { partySize: size },
  });
  revalidatePath(`/couple/${token}`);
}

export async function createTag(token: string, formData: FormData) {
  const event = await getEventByToken(token);
  const name = String(formData.get("name") || "").trim();
  if (!name) return;

  const existingTags = await prisma.tag.findMany({
    where: { eventId: event.id },
    select: { color: true },
  });

  await prisma.tag.upsert({
    where: { eventId_name: { eventId: event.id, name } },
    update: {},
    create: {
      eventId: event.id,
      name,
      color: pickTagColor(existingTags.map((t) => t.color)),
    },
  });

  revalidatePath(`/couple/${token}`);
}

export async function deleteTag(token: string, tagId: string) {
  const event = await getEventByToken(token);
  await prisma.guest.updateMany({
    where: { tagId, eventId: event.id },
    data: { tagId: null },
  });
  await prisma.tag.deleteMany({ where: { id: tagId, eventId: event.id } });
  revalidatePath(`/couple/${token}`);
}

export async function setGuestTag(token: string, guestId: string, tagId: string) {
  const event = await getEventByToken(token);
  await prisma.guest.updateMany({
    where: { id: guestId, eventId: event.id },
    data: { tagId: tagId || null },
  });
  revalidatePath(`/couple/${token}`);
}

export async function setGuestName(token: string, guestId: string, name: string) {
  const event = await getEventByToken(token);
  const trimmed = name.trim();
  if (!trimmed) return;
  await prisma.guest.updateMany({
    where: { id: guestId, eventId: event.id },
    data: { name: trimmed },
  });
  revalidatePath(`/couple/${token}`);
}

export async function setGuestPhone(token: string, guestId: string, phone: string) {
  const event = await getEventByToken(token);
  await prisma.guest.updateMany({
    where: { id: guestId, eventId: event.id },
    data: { phone: phone.trim() || null },
  });
  revalidatePath(`/couple/${token}`);
}

export async function deleteGuest(token: string, guestId: string) {
  const event = await getEventByToken(token);
  await prisma.guest.deleteMany({ where: { id: guestId, eventId: event.id } });
  revalidatePath(`/couple/${token}`);
}
