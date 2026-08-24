import Link from "next/link";
import { Building2, Heart, Users } from "lucide-react";

const STEPS = [
  {
    icon: Building2,
    title: "בעל/ת האולם",
    text: "פותחים אירוע חדש, קובעים מכסת שולחנות, ומקבלים קישור וקוד לזוג.",
  },
  {
    icon: Heart,
    title: "הזוג",
    text: "מעלים רשימת מוזמנים, מסדרים קבוצות, ומקבלים סידור הושבה חכם.",
  },
  {
    icon: Users,
    title: "המוזמנים",
    text: "מאשרים הגעה בלחיצה אחת מהנייד — כן, לא, או אולי.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16" dir="rtl">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
          אישורי הגעה וסידורי הושבה חכמים
        </h1>
        <p className="text-slate-500 mb-10 max-w-md mx-auto">
          כלי לבעלי אולמות: תדעו בדיוק כמה מגיעים, והזוג יקבל סידור הושבה
          חכם — בלי לשלם לחברה חיצונית.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mb-10 text-right">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="bg-white rounded-2xl border border-slate-200 p-5"
            >
              <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                <Icon size={18} />
              </div>
              <p className="font-semibold text-slate-900 text-sm mb-1">{title}</p>
              <p className="text-xs text-slate-500 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>

        <Link
          href="/owner/login"
          className="inline-block w-full max-w-xs rounded-lg bg-indigo-600 text-white text-sm font-semibold py-3 hover:bg-indigo-700 transition"
        >
          כניסת בעל אולם
        </Link>
      </div>
    </div>
  );
}
