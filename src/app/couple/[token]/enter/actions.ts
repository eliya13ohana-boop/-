"use server";

import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { markCoupleVerified } from "@/lib/coupleAuth";

export async function verifyPin(token: string, formData: FormData) {
  const pin = String(formData.get("pin") || "").trim();

  const event = await prisma.event.findUnique({ where: { accessToken: token } });
  if (!event || !pin || event.accessPin !== pin) {
    redirect(`/couple/${token}/enter?error=1`);
  }

  await markCoupleVerified(token, pin);
  redirect(`/couple/${token}`);
}
