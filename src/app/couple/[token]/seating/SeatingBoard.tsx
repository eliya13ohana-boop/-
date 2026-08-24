"use client";

import { useState, useTransition } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { moveGuestToTable } from "./actions";

type Guest = {
  id: string;
  name: string;
  tagId: string | null;
  tagName: string;
  tagColor: string;
  tableId: string | null;
  partySize: number;
};

type Table = {
  id: string;
  name: string;
  capacity: number;
  type: string;
  location: string | null;
};

type ConflictPair = { guestAId: string; guestBId: string };

const POOL_ID = "pool";

function GuestChip({ guest, isOverlay }: { guest: Guest; isOverlay?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: guest.id,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-grab active:cursor-grabbing border select-none ${
        isDragging && !isOverlay ? "opacity-30" : ""
      } ${isOverlay ? "shadow-lg" : ""}`}
      style={{
        ...style,
        backgroundColor: `${guest.tagColor}18`,
        borderColor: `${guest.tagColor}55`,
        color: guest.tagColor,
      }}
    >
      {guest.name}
      {guest.partySize > 1 && (
        <span className="opacity-70"> (+{guest.partySize - 1})</span>
      )}
    </div>
  );
}

function DropZone({
  id,
  children,
  className,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`${className} ${isOver ? "ring-2 ring-indigo-400" : ""}`}
    >
      {children}
    </div>
  );
}

type LegendTag = { id: string; name: string; color: string };

export function SeatingBoard({
  token,
  tables,
  guests,
  conflicts,
  legendTags,
}: {
  token: string;
  tables: Table[];
  guests: Guest[];
  conflicts: ConflictPair[];
  legendTags: LegendTag[];
}) {
  const guestsSignature = guests.map((g) => `${g.id}:${g.tableId}`).join(",");
  const [items, setItems] = useState(guests);
  const [syncedSignature, setSyncedSignature] = useState(guestsSignature);
  if (guestsSignature !== syncedSignature) {
    setSyncedSignature(guestsSignature);
    setItems(guests);
  }

  const [, startTransition] = useTransition();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const conflictMap = new Map<string, Set<string>>();
  for (const { guestAId, guestBId } of conflicts) {
    if (!conflictMap.has(guestAId)) conflictMap.set(guestAId, new Set());
    if (!conflictMap.has(guestBId)) conflictMap.set(guestBId, new Set());
    conflictMap.get(guestAId)!.add(guestBId);
    conflictMap.get(guestBId)!.add(guestAId);
  }

  function handleDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
    setConflictWarning(null);
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const guestId = String(active.id);
    const targetId = String(over.id);
    const newTableId = targetId === POOL_ID ? null : targetId;

    if (newTableId) {
      const enemies = conflictMap.get(guestId);
      if (enemies) {
        const draggedGuest = items.find((g) => g.id === guestId);
        const clash = items.find(
          (g) => g.tableId === newTableId && enemies.has(g.id)
        );
        if (clash && draggedGuest) {
          setConflictWarning(
            `⚠️ שימו לב: ${draggedGuest.name} ו-${clash.name} מוגדרים כמי שלא אמורים לשבת יחד.`
          );
        }
      }
    }

    setItems((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, tableId: newTableId } : g))
    );
    startTransition(() => {
      moveGuestToTable(token, guestId, newTableId);
    });
  }

  const pool = items.filter((g) => g.tableId === null);
  const activeGuest = items.find((g) => g.id === activeId) ?? null;

  return (
    <DndContext
      id="seating-dnd"
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {conflictWarning && (
        <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-2 flex items-center justify-between">
          {conflictWarning}
          <button
            onClick={() => setConflictWarning(null)}
            className="text-rose-400 hover:text-rose-700 text-xs"
          >
            סגירה
          </button>
        </div>
      )}
      <div className="grid lg:grid-cols-[240px_1fr] gap-6">
        <div className="flex flex-col gap-4 h-fit lg:sticky lg:top-6">
          {legendTags.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 mb-2">מקרא צבעים</p>
              <div className="flex flex-col gap-1.5">
                {legendTags.map((t) => (
                  <div key={t.id} className="flex items-center gap-2 text-xs text-slate-700">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: t.color }}
                    />
                    {t.name}
                  </div>
                ))}
              </div>
            </div>
          )}
          <DropZone
            id={POOL_ID}
            className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col gap-2"
          >
            <p className="text-xs font-semibold text-slate-500 mb-1">
              ללא שיבוץ ({pool.length})
            </p>
            {pool.map((g) => (
              <GuestChip key={g.id} guest={g} />
            ))}
            {pool.length === 0 && items.length > 0 && (
              <p className="text-xs text-slate-400">כולם משובצים 🎉</p>
            )}
            {items.length === 0 && (
              <p className="text-xs text-slate-400">
                אין עדיין מוזמנים שאישרו הגעה.
              </p>
            )}
          </DropZone>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {tables.map((table) => {
            const seated = items.filter((g) => g.tableId === table.id);
            const seatedCount = seated.reduce((sum, g) => sum + g.partySize, 0);
            const over = seatedCount > table.capacity;
            const isVip = table.type === "vip";
            return (
              <DropZone
                key={table.id}
                id={table.id}
                className={`rounded-2xl border p-4 flex flex-col gap-2 ${
                  isVip
                    ? "bg-amber-50 border-amber-300"
                    : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 flex items-center gap-1">
                      {isVip && <span title="שולחן אבירים">👑</span>}
                      {table.name}
                    </p>
                    {table.location && (
                      <p className="text-[11px] text-slate-400">{table.location}</p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-medium ${over ? "text-rose-600" : "text-slate-400"}`}
                  >
                    {seatedCount}/{table.capacity}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[40px]">
                  {seated.map((g) => (
                    <GuestChip key={g.id} guest={g} />
                  ))}
                </div>
              </DropZone>
            );
          })}
        </div>
      </div>
      <DragOverlay>
        {activeGuest ? <GuestChip guest={activeGuest} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
