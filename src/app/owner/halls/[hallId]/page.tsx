import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getCurrentOwner } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { createEvent, regenerateAccessPin, deleteEvent } from "@/app/owner/actions";
import { CopyLink } from "@/components/CopyLink";
import { DeleteEventButton } from "@/components/DeleteEventButton";
import {
  ArrowRight,
  Boxes,
  CalendarDays,
  ChevronDown,
  Eye,
  KeyRound,
  Plus,
} from "lucide-react";

export default async function HallPage({
  params,
}: {
  params: Promise<{ hallId: string }>;
}) {
  const { hallId } = await params;
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");

  const hall = await prisma.hall.findFirst({
    where: { id: hallId, ownerId: owner!.id },
    include: {
      events: {
        orderBy: { eventDate: "asc" },
        include: { guests: true },
      },
    },
  });
  if (!hall) notFound();

  const createEventForHall = createEvent.bind(null, hallId);

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Link
            href="/owner"
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
          >
            <ArrowRight size={14} /> כל האולמות
          </Link>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900">{hall!.name}</h1>
              {hall!.address && <p className="text-xs text-slate-500">{hall!.address}</p>}
            </div>
            <Link
              href={`/owner/halls/${hallId}/layout`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 hover:bg-indigo-100 transition whitespace-nowrap"
            >
              <Boxes size={14} /> מיפוי תלת-ממדי של האולם
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-6">
        <details className="bg-white rounded-2xl border border-slate-200 open:shadow-sm group">
          <summary className="flex items-center justify-between px-6 py-4 cursor-pointer select-none list-none">
            <span className="flex items-center gap-2 font-semibold text-slate-900">
              <Plus size={18} className="text-indigo-600" />
              אירוע חדש (חתונה)
            </span>
            <ChevronDown
              size={18}
              className="text-slate-400 transition-transform group-open:rotate-180"
            />
          </summary>

          <form action={createEventForHall} className="flex flex-col gap-4 px-6 pb-6">
            <div className="grid sm:grid-cols-2 gap-4">
              {[1, 2].map((n) => (
                <div key={n} className="border border-slate-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-600 mb-3">
                    בן/בת זוג {n}
                  </p>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <input
                      name={`partner${n}FirstName`}
                      required
                      placeholder="שם פרטי"
                      aria-label={`שם פרטי — בן/בת זוג ${n}`}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      name={`partner${n}LastName`}
                      placeholder="שם משפחה"
                      aria-label={`שם משפחה — בן/בת זוג ${n}`}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <input
                      name={`partner${n}Phone`}
                      placeholder="טלפון נייד"
                      aria-label={`טלפון נייד — בן/בת זוג ${n}`}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      name={`partner${n}ExtraPhone`}
                      placeholder="טלפון איש קשר נוסף"
                      aria-label={`טלפון איש קשר נוסף — בן/בת זוג ${n}`}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    name={`partner${n}Email`}
                    type="email"
                    placeholder="אימייל"
                    aria-label={`אימייל — בן/בת זוג ${n}`}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  תאריך
                </label>
                <input
                  name="eventDate"
                  type="date"
                  required
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button className="rounded-lg bg-indigo-600 text-white text-sm font-semibold px-5 py-2.5 hover:bg-indigo-700 transition">
                יצירה
              </button>
            </div>
          </form>
        </details>

        <section className="flex flex-col gap-3">
          <h2 className="font-semibold text-slate-900">
            אירועים {hall!.events.length > 0 && `(${hall!.events.length})`}
          </h2>
          {hall!.events.length === 0 && (
            <p className="text-sm text-slate-500">אין עדיין אירועים באולם זה.</p>
          )}
          {hall!.events.map((event) => {
            const confirmed = event.guests
              .filter((g) => g.rsvpStatus === "YES")
              .reduce((sum, g) => sum + g.partySize, 0);
            const declined = event.guests.filter((g) => g.rsvpStatus === "NO").length;
            const maybe = event.guests.filter((g) => g.rsvpStatus === "MAYBE").length;
            const pending = event.guests.length - confirmed - declined - maybe;
            const coupleUrl = `/couple/${event.accessToken}`;
            const contactLine = [
              [
                event.partner1FirstName,
                event.partner1Phone,
                event.partner1ExtraPhone,
                event.partner1Email,
              ]
                .filter(Boolean)
                .join(" · "),
              [
                event.partner2FirstName,
                event.partner2Phone,
                event.partner2ExtraPhone,
                event.partner2Email,
              ]
                .filter(Boolean)
                .join(" · "),
            ]
              .filter(Boolean)
              .join("   |   ");

            return (
              <div
                key={event.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
              >
                <div className="p-5 flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{event.coupleNames}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <CalendarDays size={13} />
                      {new Date(event.eventDate).toLocaleDateString("he-IL")}
                    </p>
                    {contactLine && (
                      <p className="text-xs text-slate-400 mt-1">{contactLine}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-emerald-700">{confirmed}</span>{" "}
                      מגיעים
                      {(maybe > 0 || declined > 0 || pending > 0) && (
                        <span className="text-slate-400">
                          {" "}
                          · {maybe} אולי · {declined} לא · {pending} טרם ענו
                        </span>
                      )}
                    </p>
                    <Link
                      href={`/owner/halls/${hallId}/events/${event.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 hover:bg-indigo-100 transition whitespace-nowrap"
                    >
                      <Eye size={14} /> צפייה בפרטי האירוע
                    </Link>
                  </div>
                </div>

                <details className="border-t border-slate-100 group">
                  <summary className="flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer select-none list-none">
                    <ChevronDown
                      size={14}
                      className="transition-transform group-open:rotate-180"
                    />
                    ניהול והגדרות — קישור, קוד כניסה
                  </summary>

                  <div className="px-5 pb-5 flex flex-col gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
                      <span className="shrink-0">קישור לזוג:</span>
                      <CopyLink path={coupleUrl} />
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-2 bg-slate-50 rounded-lg px-3 py-2">
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <KeyRound size={13} />
                        קוד כניסה (בערוץ נפרד מהקישור):{" "}
                        <span className="font-mono font-semibold text-slate-900 tracking-widest">
                          {event.accessPin}
                        </span>
                      </p>
                      <form action={regenerateAccessPin.bind(null, hallId, event.id)}>
                        <button className="text-xs text-slate-500 hover:text-rose-600">
                          יצירת קוד חדש
                        </button>
                      </form>
                    </div>

                    <div className="flex justify-end">
                      <DeleteEventButton
                        coupleNames={event.coupleNames}
                        action={deleteEvent.bind(null, hallId, event.id)}
                      />
                    </div>
                  </div>
                </details>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
