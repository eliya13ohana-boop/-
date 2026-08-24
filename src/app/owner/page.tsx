import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentOwner } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { createHall, logoutOwner } from "@/app/owner/actions";
import { Building2, CalendarDays, LogOut, Plus } from "lucide-react";

export default async function OwnerDashboard() {
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");

  const halls = await prisma.hall.findMany({
    where: { ownerId: owner!.id },
    orderBy: { createdAt: "desc" },
    include: { events: true },
  });

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900">שלום, {owner!.name}</h1>
            <p className="text-xs text-slate-500">ניהול האולמות שלך</p>
          </div>
          <form action={logoutOwner}>
            <button className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
              <LogOut size={15} /> יציאה
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-8">
        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Building2 size={17} className="text-indigo-600" />
            הוספת אולם חדש
          </h2>
          <form action={createHall} className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                שם האולם
              </label>
              <input
                name="name"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="אולמי הגן הקסום"
              />
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                כתובת
              </label>
              <input
                name="address"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="רחוב, עיר"
              />
            </div>
            <button className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold px-5 py-2.5 hover:bg-indigo-700 transition">
              <Plus size={16} /> הוספה
            </button>
          </form>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-semibold text-slate-900">האולמות שלך</h2>
          {halls.length === 0 && (
            <p className="text-sm text-slate-500">עדיין לא הוספת אולמות.</p>
          )}
          {halls.map((hall) => (
            <Link
              key={hall.id}
              href={`/owner/halls/${hall.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Building2 size={16} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{hall.name}</p>
                  {hall.address && (
                    <p className="text-xs text-slate-500">{hall.address}</p>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                <CalendarDays size={14} />
                {hall.events.length} אירועים
              </span>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}
