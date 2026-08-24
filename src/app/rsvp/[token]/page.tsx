import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RsvpButtons } from "./RsvpButtons";

export default async function RsvpPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const guest = await prisma.guest.findUnique({
    where: { rsvpToken: token },
    include: { event: { include: { hall: true } } },
  });
  if (!guest) notFound();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4" dir="rtl">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
        <p className="text-sm text-slate-500 mb-1">הזמנה לחתונה של</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">
          {guest.event.coupleNames}
        </h1>
        <p className="text-sm text-slate-500 mb-6">
          {new Date(guest.event.eventDate).toLocaleDateString("he-IL")} ·{" "}
          {guest.event.hall.name}
        </p>
        <p className="text-slate-700 font-medium mb-4">
          שלום {guest.name}, תגיע/י? 💌
        </p>
        <RsvpButtons
          token={token}
          initialStatus={guest.rsvpStatus}
          initialPartySize={guest.partySize}
        />
      </div>
    </div>
  );
}
