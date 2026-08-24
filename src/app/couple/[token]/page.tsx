import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getVerifiedEvent } from "@/lib/coupleAuth";
import {
  uploadGuestsExcel,
  addGuestManually,
  createTag,
  deleteTag,
  setGuestTag,
  setGuestPartySize,
  setGuestName,
  setGuestPhone,
  deleteGuest,
} from "./actions";
import { GuestRow } from "./GuestRow";
import {
  ChevronDown,
  Download,
  LayoutGrid,
  Search,
  Tags,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";

export default async function CouplePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ q?: string; status?: string; tag?: string }>;
}) {
  const { token } = await params;
  const { q = "", status = "ALL", tag = "ALL" } = await searchParams;
  await getVerifiedEvent(token);

  const event = await prisma.event.findUnique({
    where: { accessToken: token },
    include: {
      hall: true,
      tags: true,
      guests: { orderBy: { createdAt: "asc" }, include: { tag: true } },
    },
  });
  if (!event) notFound();

  const uploadAction = uploadGuestsExcel.bind(null, token);
  const addGuestAction = addGuestManually.bind(null, token);
  const createTagAction = createTag.bind(null, token);

  async function deleteTagAction(tagId: string) {
    "use server";
    await deleteTag(token, tagId);
  }
  async function setTagAction(guestId: string, tagId: string) {
    "use server";
    await setGuestTag(token, guestId, tagId);
  }
  async function setPartySizeAction(guestId: string, partySize: number) {
    "use server";
    await setGuestPartySize(token, guestId, partySize);
  }
  async function setNameAction(guestId: string, name: string) {
    "use server";
    await setGuestName(token, guestId, name);
  }
  async function setPhoneAction(guestId: string, phone: string) {
    "use server";
    await setGuestPhone(token, guestId, phone);
  }
  async function deleteGuestAction(guestId: string) {
    "use server";
    await deleteGuest(token, guestId);
  }

  const confirmed = event.guests
    .filter((g) => g.rsvpStatus === "YES")
    .reduce((sum, g) => sum + g.partySize, 0);

  const filteredGuests = event.guests.filter((g) => {
    if (status !== "ALL" && g.rsvpStatus !== status) return false;
    if (tag === "NONE" && g.tagId !== null) return false;
    if (tag !== "ALL" && tag !== "NONE" && g.tagId !== tag) return false;
    const query = q.trim();
    if (query && !g.name.includes(query) && !(g.phone ?? "").includes(query)) {
      return false;
    }
    return true;
  });
  const isFiltered = q.trim() !== "" || status !== "ALL" || tag !== "ALL";

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{event.coupleNames}</h1>
            <p className="text-xs text-slate-500">
              {event.hall.name} · {new Date(event.eventDate).toLocaleDateString("he-IL")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700 font-semibold">
              <Users size={16} /> {confirmed} מאשרים הגעה
            </span>
            <Link
              href={`/couple/${token}/seating`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold px-4 py-2 hover:bg-indigo-700 transition"
            >
              <LayoutGrid size={16} /> סידורי הושבה
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 flex flex-col gap-6">
        <details open className="bg-white rounded-2xl border border-slate-200 group">
          <summary className="flex items-center justify-between px-6 py-4 cursor-pointer select-none list-none">
            <span className="flex items-center gap-2 font-semibold text-slate-900">
              <Upload size={17} className="text-indigo-600" />
              רשימת מוזמנים וקבוצות
            </span>
            <ChevronDown
              size={18}
              className="text-slate-400 transition-transform group-open:rotate-180"
            />
          </summary>

          <div className="grid md:grid-cols-2 gap-6 px-6 pb-6">
            <div>
              <p className="text-xs text-slate-500 mb-3">
                קובץ אקסל עם עמודות: שם פרטי, שם משפחה, טלפון נייד, כמות
                מוזמנים (למשל &quot;אבי וחנית&quot; = 2), וקבוצה. עמודת הקבוצה
                מסתנכרנת אוטומטית עם רשימת הקבוצות למטה — קבוצה חדשה שכתובה
                באקסל תיווצר לבד, וכל מוזמן ישויך אליה. כשהאורח מאשר הגעה
                בעצמו, הכמות מתעדכנת אוטומטית לפי מה שהוא בפועל אישר.
              </p>
              <a
                href={`/couple/${token}/template`}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 mb-3"
              >
                <Download size={13} /> הורדת תבנית אקסל לדוגמה
              </a>
              <form action={uploadAction} className="flex gap-2">
                <input
                  type="file"
                  name="file"
                  accept=".xlsx,.xls,.csv"
                  required
                  className="flex-1 text-sm file:ml-3 file:rounded-md file:border-0 file:bg-indigo-50 file:text-indigo-700 file:px-3 file:py-1.5 file:text-xs file:font-medium"
                />
                <button className="rounded-lg bg-slate-900 text-white text-sm font-semibold px-4 py-2 hover:bg-slate-800 transition whitespace-nowrap">
                  העלאה
                </button>
              </form>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
                <Tags size={14} /> קבוצות (כל קבוצה בצבע ייחודי)
              </p>
              <form action={createTagAction} className="flex gap-2 mb-3">
                <input
                  name="name"
                  placeholder="שם קבוצה חדשה"
                  required
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <button className="rounded-lg bg-slate-100 text-slate-700 text-sm font-medium px-3 py-1.5 hover:bg-slate-200 transition">
                  הוספה
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {event.tags.map((t) => (
                  <span
                    key={t.id}
                    className="flex items-center gap-1.5 text-xs font-medium rounded-full ps-2.5 pe-1.5 py-1"
                    style={{ backgroundColor: `${t.color}20`, color: t.color }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: t.color }}
                    />
                    {t.name}
                    <form action={deleteTagAction.bind(null, t.id)}>
                      <button
                        type="submit"
                        title="הסרת קבוצה"
                        aria-label={`הסרת קבוצת ${t.name}`}
                        className="rounded-full hover:bg-black/10 w-4 h-4 flex items-center justify-center leading-none"
                      >
                        ✕
                      </button>
                    </form>
                  </span>
                ))}
                {event.tags.length === 0 && (
                  <span className="text-xs text-slate-400">אין עדיין קבוצות</span>
                )}
              </div>
            </div>
          </div>
        </details>

        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h2 className="font-semibold text-slate-900">
              רשימת מוזמנים{" "}
              {isFiltered
                ? `(${filteredGuests.length} מתוך ${event.guests.length})`
                : `(${event.guests.length})`}
            </h2>
            <form className="flex flex-wrap gap-2 items-center">
              <div className="relative">
                <Search
                  size={14}
                  className="absolute top-1/2 -translate-y-1/2 right-2.5 text-slate-400"
                />
                <input
                  name="q"
                  defaultValue={q}
                  placeholder="חיפוש לפי שם או טלפון"
                  className="rounded-lg border border-slate-300 pr-8 pl-3 py-1.5 text-sm w-48"
                />
              </div>
              <select
                name="status"
                defaultValue={status}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                <option value="ALL">כל הסטטוסים</option>
                <option value="YES">אישרו הגעה</option>
                <option value="NO">לא מגיעים</option>
                <option value="MAYBE">אולי</option>
                <option value="PENDING">טרם ענו</option>
              </select>
              <select
                name="tag"
                defaultValue={tag}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                <option value="ALL">כל הקבוצות</option>
                <option value="NONE">ללא קבוצה</option>
                {event.tags.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <button className="rounded-lg bg-slate-100 text-slate-700 text-sm font-medium px-3 py-1.5 hover:bg-slate-200 transition">
                סינון
              </button>
              {isFiltered && (
                <Link
                  href={`/couple/${token}`}
                  className="text-xs text-slate-400 hover:text-slate-700"
                >
                  ניקוי סינון
                </Link>
              )}
            </form>
          </div>

          <details className="mb-5 group">
            <summary className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer select-none list-none">
              <UserPlus size={15} />
              הוספת מוזמן בודד ידנית
              <ChevronDown
                size={14}
                className="transition-transform group-open:rotate-180"
              />
            </summary>
            <form
              action={addGuestAction}
              className="flex flex-wrap gap-2 items-start mt-3"
            >
              <input
                name="firstName"
                placeholder="שם פרטי"
                required
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm flex-1 min-w-[110px]"
              />
              <input
                name="lastName"
                placeholder="שם משפחה"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm flex-1 min-w-[110px]"
              />
              <input
                name="phone"
                placeholder="טלפון נייד"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm w-36"
              />
              <input
                name="partySize"
                type="number"
                min={1}
                defaultValue={1}
                title="כמות מוזמנים"
                aria-label="כמות מוזמנים"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm w-16"
              />
              <select
                name="tagId"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                defaultValue=""
              >
                <option value="">ללא קבוצה</option>
                {event.tags.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <button className="rounded-lg bg-slate-100 text-slate-700 text-sm font-medium px-3 py-1.5 hover:bg-slate-200 transition">
                הוספה
              </button>
            </form>
          </details>

          {event.guests.length === 0 ? (
            <p className="text-sm text-slate-500">עדיין אין מוזמנים ברשימה.</p>
          ) : filteredGuests.length === 0 ? (
            <p className="text-sm text-slate-500">
              אין מוזמנים שתואמים לסינון הזה.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-slate-200">
                    <th className="py-2 pr-2 font-medium">שם</th>
                    <th className="py-2 px-2 font-medium">טלפון</th>
                    <th className="py-2 px-2 font-medium">כמות</th>
                    <th className="py-2 px-2 font-medium">קבוצה</th>
                    <th className="py-2 px-2 font-medium">סטטוס</th>
                    <th className="py-2 px-2 font-medium">קישור אישי</th>
                    <th className="py-2 pl-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGuests.map((g) => (
                    <GuestRow
                      key={g.id}
                      guest={g}
                      tags={event.tags}
                      onSetTag={setTagAction}
                      onSetPartySize={setPartySizeAction}
                      onSetName={setNameAction}
                      onSetPhone={setPhoneAction}
                      onDelete={deleteGuestAction}
                    />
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
