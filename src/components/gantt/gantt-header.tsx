"use client";

import { cn } from "@/lib/utils";
import type { HeaderSegment } from "./gantt-utils";

export function GanttHeader({
  segments,
  totalWidth,
  todayX,
}: {
  segments: HeaderSegment[];
  totalWidth: number;
  todayX: number;
}) {
  return (
    <div className="relative h-9 border-b border-border bg-secondary/60" style={{ width: totalWidth }}>
      {segments.map((seg, i) => (
        <div
          key={i}
          className={cn(
            "absolute top-0 flex h-full items-center justify-center border-r border-border/70 text-xs text-muted-foreground",
            seg.isToday && "bg-brand/10 font-medium text-brand"
          )}
          style={{ left: seg.x, width: seg.width }}
        >
          {seg.label}
        </div>
      ))}
      <div className="absolute top-0 h-full w-px bg-destructive/50" style={{ left: todayX }} />
    </div>
  );
}
