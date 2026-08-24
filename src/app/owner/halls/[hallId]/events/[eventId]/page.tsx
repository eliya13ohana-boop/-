import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getCurrentOwner } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const STATUS_LABEL: Record<string, string> = {
  YES: "מגיע/ה",
  NO: "לא מגיע/ה",
  MAYBE: "אולי",
  PENDING: "טרם ענה/תה",
};

const STATUS_CLASS: Record<string, string> = {
  YES: "bg-emerald-50 text-emerald-700",
  NO: "bg-rose-50 text-rose-700",
  MAYBE: "bg-amber-50 text-amber-700",
  PENDING: "bg-slate-100 text-slate-600",
};

export default async function EventReadOnlyPage({
  params,
}: {
  params: Promise<{ hallId: string; eventId: string }>;
}) {
  const { hallId, eventId } = await params;
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");

  const event = await prisma.event.findFirst({
    where: { id: eventId, hall: { id: hallId, ownerId: owner!.id } },
    include: {
      hall: true,
      guests: { orderBy: { createdAt: "asc" }, include: { tag: true, table: true } },
      tables: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!event) notFound();

  const confirmed = event.guests.filter((g) => g.rsvpStatus === "YES");
  const confirmedCount = confirmed.reduce((sum, g) => sum + g.partySize, 0);
  const declined = event.guests.filter((g) => g.rsvpStatus === "NO").length;
  const maybe = event.guests.filter((g) => g.rsvpStatus === "MAYBE").length;
  const pending = event.guests.length - confirmed.length - declined - maybe;

  const regularTables = event.tables.filter((t) => t.type === "regular");
  const vipTables = event.tables.filter((t) => t.type === "vip");

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <Link
            href={`/owner/halls/${hallId}`}
            className="text-xs text-slate-500 hover:text-slate-800"
          >
            ← חזרה לאולם
          </Link>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h1 className="font-bold text-slate-900 text-lg">{event.coupleNames}</h1>
              <p className="text-xs text-slate-500">
                {event.hall.name} · {new Date(event.eventDate).toLocaleDateString("he-IL")}
              </p>
            </div>
            <span className="text-xs font-medium bg-slate-100 text-slate-500 rounded-full px-3 py-1">
              תצוגה בלבד — ללא אפשרות עריכה
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 flex flex-col gap-8">
        <section className="flex gap-2 flex-wrap">
          <span className="rounded-full bg-emerald-50 text-emerald-700 px-3 py-1.5 text-sm font-medium">
            {confirmedCount} מגיעים
          </span>
          <span className="rounded-full bg-amber-50 text-amber-700 px-3 py-1.5 text-sm font-medium">
            {maybe} אולי
          </span>
          <span className="rounded-full bg-rose-50 text-rose-700 px-3 py-1.5 text-sm font-medium">
            {declined} לא מגיעים
          </span>
          <span className="rounded-full bg-slate-100 text-slate-600 px-3 py-1.5 text-sm font-medium">
            {pending} טרם ענו
          </span>
          <span className="rounded-full bg-slate-100 text-slate-600 px-3 py-1.5 text-sm font-medium">
            {regularTables.length}/{event.tableQuota} שולחנות
          </span>
          <span className="rounded-full bg-slate-100 text-slate-600 px-3 py-1.5 text-sm font-medium">
            {vipTables.length}/{event.vipQuota} אבירים
          </span>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">
            סידור הושבה ({event.tables.length} שולחנות)
          </h2>
          {event.tables.length === 0 ? (
            <p className="text-sm text-slate-500">הזוג עדיין לא הגדיר שולחנות.</p>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {event.tables.map((table) => {
                const seated = event.guests.filter((g) => g.tableId === table.id);
                const seatedCount = seated.reduce((sum, g) => sum + g.partySize, 0);
                return (
                  <div
                    key={table.id}
                    className={`rounded-xl border p-4 ${
                      table.type === "vip"
                        ? "bg-amber-50 border-amber-300"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {table.type === "vip" && "👑 "}
                        {table.name}
                      </p>
                      <span className="text-xs text-slate-500">
                        {seatedCount}/{table.capacity}
                      </span>
                    </div>
                    {table.location && (
                      <p className="text-[11px] text-slate-400 mb-2">{table.location}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {seated.map((g) => (
                        <span
                          key={g.id}
                          className="text-xs bg-white border border-slate-200 rounded-md px-2 py-1"
                        >
                          {g.name}
                        </span>
                      ))}
                      {seated.length === 0 && (
                        <span className="text-xs text-slate-400">ריק</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">
            רשימת מוזמנים ({event.guests.length})
          </h2>
          {event.guests.length === 0 ? (
            <p className="text-sm text-slate-500">עדיין אין מוזמנים ברשימה.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-slate-200">
                    <th className="py-2 pr-2 font-medium">שם</th>
                    <th className="py-2 px-2 font-medium">טלפון</th>
                    <th className="py-2 px-2 font-medium">קבוצה</th>
                    <th className="py-2 px-2 font-medium">שולחן</th>
                    <th className="py-2 px-2 font-medium">סטטוס</th>
                  </tr>
                </thead>
                <tbody>
                  {event.guests.map((g) => (
                    <tr key={g.id} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 pr-2 text-sm text-slate-900 font-medium">
                        {g.name}
                      </td>
                      <td className="py-2 px-2 text-xs text-slate-500" dir="ltr">
                        {g.phone || "—"}
                      </td>
                      <td className="py-2 px-2 text-xs text-slate-500">
                        {g.tag?.name ?? "—"}
                      </td>
                      <td className="py-2 px-2 text-xs text-slate-500">
                        {g.table?.name ?? "—"}
                      </td>
                      <td className="py-2 px-2">
                        <span
                          className={`text-xs font-medium rounded-full px-2 py-1 ${STATUS_CLASS[g.rsvpStatus]}`}
                        >
                          {STATUS_LABEL[g.rsvpStatus]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
