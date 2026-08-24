import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getVerifiedEvent } from "@/lib/coupleAuth";
import { addConflict, removeConflict } from "./actions";
import { SeatingBoard } from "./SeatingBoard";
import { AutoArrangeButton } from "./AutoArrangeButton";
import { ConflictsPanel } from "./ConflictsPanel";
import { ArrowRight, Table2 } from "lucide-react";

export default async function SeatingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  await getVerifiedEvent(token);

  const event = await prisma.event.findUnique({
    where: { accessToken: token },
    include: {
      tables: { orderBy: { createdAt: "asc" } },
      tags: { orderBy: { createdAt: "asc" } },
      guests: {
        where: { rsvpStatus: "YES" },
        include: { tag: true },
        orderBy: { createdAt: "asc" },
      },
      conflicts: true,
    },
  });
  if (!event) notFound();

  const totalGuests = await prisma.guest.count({ where: { eventId: event.id } });
  const confirmedCount = event.guests.length;
  const confirmedHeadcount = event.guests.reduce((sum, g) => sum + g.partySize, 0);
  const regularTablesUsed = event.tables.filter((t) => t.type === "regular").length;
  const vipTablesUsed = event.tables.filter((t) => t.type === "vip").length;

  async function addConflictAction(guestAId: string, guestBId: string) {
    "use server";
    await addConflict(token, guestAId, guestBId);
  }
  async function removeConflictAction(conflictId: string) {
    "use server";
    await removeConflict(token, conflictId);
  }

  const guests = event.guests.map((g) => ({
    id: g.id,
    name: g.name,
    tagId: g.tagId,
    tagName: g.tag?.name ?? "ללא קבוצה",
    tagColor: g.tag?.color ?? "#64748b",
    tableId: g.tableId,
    partySize: g.partySize,
  }));

  const guestNameById = new Map(event.guests.map((g) => [g.id, g.name]));
  const conflicts = event.conflicts.map((c) => ({
    id: c.id,
    guestAName: guestNameById.get(c.guestAId) ?? "?",
    guestBName: guestNameById.get(c.guestBId) ?? "?",
  }));
  const conflictPairs = event.conflicts.map((c) => ({
    guestAId: c.guestAId,
    guestBId: c.guestBId,
  }));

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between flex-wrap gap-3">
          <div>
            <Link
              href={`/couple/${token}`}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <ArrowRight size={14} /> חזרה לרשימת המוזמנים
            </Link>
            <h1 className="text-xl font-bold text-slate-900">
              סידורי הושבה · {event.coupleNames}
            </h1>
          </div>
          <AutoArrangeButton token={token} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 flex flex-col gap-6">
        {totalGuests === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
            עדיין אין מוזמנים ברשימה. הוסיפו מוזמנים{" "}
            <Link href={`/couple/${token}`} className="underline font-medium">
              ברשימת המוזמנים
            </Link>
            {" "}לפני שמסדרים הושבה.
          </div>
        ) : confirmedCount === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
            כאן מופיעים רק מוזמנים ש<strong>אישרו הגעה</strong> (כן). כרגע אף אחד
            מ-{totalGuests} המוזמנים לא אישר עדיין — ברגע שיאשרו דרך הקישור
            האישי שלהם, הם יופיעו כאן אוטומטית ותוכלו לסדר אותם.
          </div>
        ) : (
          <div className="text-sm text-slate-500">
            {confirmedHeadcount} אנשים ({confirmedCount} הזמנות) מתוך {totalGuests}{" "}
            מוזמנים אישרו הגעה ומוכנים לסידור.
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 flex items-center gap-2 flex-wrap text-sm">
          <Table2 size={17} className="text-indigo-600" />
          <span className="font-semibold text-slate-900">מערך השולחנות</span>
          <span className="text-slate-500">
            {regularTablesUsed} שולחנות · 👑 {vipTablesUsed} אבירים — נקבע מראש
            על ידי האולם לפי מה שסוכם.
          </span>
        </div>

        <ConflictsPanel
          guests={event.guests.map((g) => ({ id: g.id, name: g.name }))}
          conflicts={conflicts}
          onAdd={addConflictAction}
          onRemove={removeConflictAction}
        />

        {event.tables.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
            בעל/ת האולם עדיין לא הגדיר/ה שולחנות לאירוע שלכם. פנו אליהם כדי
            שיוסיפו את פריסת השולחנות, ואז תוכלו להתחיל לשבץ מוזמנים.
          </div>
        ) : (
          <SeatingBoard
            token={token}
            tables={event.tables}
            guests={guests}
            conflicts={conflictPairs}
            legendTags={event.tags.map((t) => ({ id: t.id, name: t.name, color: t.color }))}
          />
        )}
      </main>
    </div>
  );
}
