import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPin } from "./actions";

export default async function EnterPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { token } = await params;
  const { error } = await searchParams;

  const event = await prisma.event.findUnique({ where: { accessToken: token } });
  if (!event) notFound();

  const verifyAction = verifyPin.bind(null, token);

  return (
    <div
      className="min-h-screen bg-slate-50 flex items-center justify-center px-4"
      dir="rtl"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
        <p className="text-sm text-slate-500 mb-1">כניסה לפורטל של</p>
        <h1 className="text-xl font-bold text-slate-900 mb-6">
          {event!.coupleNames}
        </h1>
        <form action={verifyAction} className="flex flex-col gap-3">
          <input
            name="pin"
            inputMode="numeric"
            maxLength={6}
            placeholder="קוד בן 6 ספרות"
            required
            autoFocus
            className="text-center tracking-[0.5em] text-lg rounded-lg border border-slate-300 px-3 py-2.5"
          />
          <button className="rounded-lg bg-indigo-600 text-white text-sm font-semibold py-2.5 hover:bg-indigo-700 transition">
            כניסה
          </button>
        </form>
        {error && (
          <p className="text-xs text-rose-600 mt-3">קוד שגוי, נסו שוב.</p>
        )}
        <p className="text-xs text-slate-400 mt-4">
          את הקוד קיבלתם מבעל/ת האולם, בנפרד מהקישור.
        </p>
      </div>
    </div>
  );
}
