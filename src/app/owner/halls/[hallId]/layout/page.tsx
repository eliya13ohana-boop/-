import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getCurrentOwner } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ArrowRight } from "lucide-react";
import { HallLayoutEditor } from "./HallLayoutEditor";

export default async function HallLayoutPage({
  params,
}: {
  params: Promise<{ hallId: string }>;
}) {
  const { hallId } = await params;
  const owner = await getCurrentOwner();
  if (!owner) redirect("/owner/login");

  const hall = await prisma.hall.findFirst({
    where: { id: hallId, ownerId: owner!.id },
    include: { objects: { orderBy: { createdAt: "asc" } } },
  });
  if (!hall) notFound();

  return (
    <div className="min-h-screen bg-slate-50" dir="rtl">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <Link
            href={`/owner/halls/${hallId}`}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
          >
            <ArrowRight size={14} /> {hall!.name}
          </Link>
          <h1 className="text-xl font-bold text-slate-900">מיפוי תלת-ממדי של האולם</h1>
        </div>
      </header>

      <main className="max-w-[1800px] mx-auto px-6 py-6">
        <HallLayoutEditor
          hallId={hallId}
          roomWidth={hall!.roomWidth}
          roomDepth={hall!.roomDepth}
          initialObjects={hall!.objects.map((o) => ({
            id: o.id,
            type: o.type,
            x: o.x,
            z: o.z,
            rotation: o.rotation,
          }))}
        />
      </main>
    </div>
  );
}
