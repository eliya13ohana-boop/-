import { loginOwner } from "@/app/owner/actions";

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "אימייל או סיסמה שגויים.",
  missing: "יש למלא אימייל וסיסמה.",
  "name-required": "זה נראה כמו חשבון חדש — יש למלא גם שם מלא.",
};

export default async function OwnerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4" dir="rtl">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-xl font-bold text-slate-900 mb-1">כניסת בעל אולם</h1>
        <p className="text-sm text-slate-500 mb-6">
          משתמשים קיימים — הזינו אימייל וסיסמה. משתמשים חדשים — מלאו גם שם, וזה
          ייצור את החשבון שלכם אוטומטית.
        </p>
        <form action={loginOwner} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              שם מלא <span className="text-slate-400 font-normal">(רק בהרשמה)</span>
            </label>
            <input
              name="name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="ישראל ישראלי"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              אימייל
            </label>
            <input
              name="email"
              type="email"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              סיסמה
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
            />
          </div>
          {error && (
            <p className="text-xs text-rose-600">
              {ERROR_MESSAGES[error] ?? "אירעה שגיאה, נסו שוב."}
            </p>
          )}
          <button
            type="submit"
            className="mt-2 w-full rounded-lg bg-indigo-600 text-white text-sm font-semibold py-2.5 hover:bg-indigo-700 transition"
          >
            כניסה / הרשמה
          </button>
        </form>
      </div>
    </div>
  );
}
