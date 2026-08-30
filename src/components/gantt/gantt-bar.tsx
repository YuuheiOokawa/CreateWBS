"use client";

import * as React from "react";
import { addDays, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { dateToX, ROW_HEIGHT } from "./gantt-utils";
import type { Task } from "@/lib/types";

const STATUS_BAR_CLASS: Record<Task["status"], string> = {
  NOT_STARTED: "bg-muted-foreground/40",
  IN_PROGRESS: "bg-info",
  IN_REVIEW: "bg-brand",
  ON_HOLD: "bg-warning",
  DONE: "bg-success",
};

interface DragState {
  mode: "move" | "resize-start" | "resize-end";
  startX: number;
  origStart: Date;
  origEnd: Date;
}

export function GanttBar({
  task,
  start,
  end,
  rangeStart,
  dayWidth,
  readOnly,
  overdue,
  onCommit,
}: {
  task: Task;
  start: Date;
  end: Date;
  rangeStart: Date;
  dayWidth: number;
  readOnly?: boolean;
  overdue?: boolean;
  onCommit: (start: Date, end: Date) => void;
}) {
  const [drag, setDrag] = React.useState<DragState | null>(null);
  const [preview, setPreview] = React.useState<{ start: Date; end: Date } | null>(null);
  // Tracks the latest preview outside of React state so onUp can read it
  // synchronously without a stale closure, and without calling onCommit
  // (which updates the zustand store, re-rendering unrelated components)
  // from inside a setState updater function.
  const previewRef = React.useRef<{ start: Date; end: Date } | null>(null);

  const effectiveStart = preview?.start ?? start;
  const effectiveEnd = preview?.end ?? end;
  const x = dateToX(effectiveStart, rangeStart, dayWidth);
  const width = Math.max(dateToX(effectiveEnd, rangeStart, dayWidth) - x + dayWidth, dayWidth);

  React.useEffect(() => {
    if (!drag) return;

    function onMove(e: PointerEvent) {
      if (!drag) return;
      const deltaPx = e.clientX - drag.startX;
      const deltaDays = Math.round(deltaPx / dayWidth);
      let next: { start: Date; end: Date } | null = null;
      if (drag.mode === "move") {
        next = { start: addDays(drag.origStart, deltaDays), end: addDays(drag.origEnd, deltaDays) };
      } else if (drag.mode === "resize-start") {
        const newStart = addDays(drag.origStart, deltaDays);
        if (newStart <= drag.origEnd) next = { start: newStart, end: drag.origEnd };
      } else {
        const newEnd = addDays(drag.origEnd, deltaDays);
        if (newEnd >= drag.origStart) next = { start: drag.origStart, end: newEnd };
      }
      if (next) {
        previewRef.current = next;
        setPreview(next);
      }
    }
    function onUp() {
      setDrag(null);
      const finalPreview = previewRef.current;
      previewRef.current = null;
      setPreview(null);
      if (finalPreview) onCommit(finalPreview.start, finalPreview.end);
    }
    // Pointer Events (rather than mouse-only) unify mouse, touch, and pen
    // input so dragging/resizing bars also works on mobile/tablet.
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag, dayWidth]);

  const startDrag = (mode: DragState["mode"]) => (e: React.PointerEvent) => {
    if (readOnly) return;
    e.stopPropagation();
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag({ mode, startX: e.clientX, origStart: start, origEnd: end });
  };

  return (
    <div
      className="absolute flex items-center"
      style={{ left: x, width, top: 6, height: ROW_HEIGHT - 12 }}
    >
      <div
        onPointerDown={startDrag("move")}
        className={cn(
          "group relative flex h-full w-full items-center rounded-md shadow-sm touch-none",
          STATUS_BAR_CLASS[task.status],
          readOnly ? "opacity-50" : "cursor-grab active:cursor-grabbing",
          overdue && "ring-2 ring-destructive/60"
        )}
        title={`${task.name} (${task.progress}%)`}
      >
        <div
          className="h-full rounded-l-md bg-black/25"
          style={{ width: `${task.progress}%`, maxWidth: "100%" }}
        />
        {!readOnly && (
          <>
            <div
              onPointerDown={startDrag("resize-start")}
              className="absolute left-0 top-0 h-full w-3 touch-none cursor-ew-resize rounded-l-md opacity-0 hover:bg-black/30 group-hover:opacity-100 sm:w-1.5"
            />
            <div
              onPointerDown={startDrag("resize-end")}
              className="absolute right-0 top-0 h-full w-3 touch-none cursor-ew-resize rounded-r-md opacity-0 hover:bg-black/30 group-hover:opacity-100 sm:w-1.5"
            />
          </>
        )}
        <span className="pointer-events-none absolute left-2 truncate text-xs font-medium text-white drop-shadow-sm">
          {width > 60 ? task.name : ""}
        </span>
      </div>
    </div>
  );
}

export function toDate(v: string | null): Date | null {
  return v ? parseISO(v) : null;
}
