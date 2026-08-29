"use client";

import * as React from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ja } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusDot } from "@/components/domain/status-dot";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  const hydrated = useAppStore((s) => s.hydrated);
  const tasks = useAppStore((s) => s.tasks);
  const milestones = useAppStore((s) => s.milestones);
  const [cursor, setCursor] = React.useState(new Date());

  if (!hydrated) {
    return <div className="p-4 md:p-6"><Skeleton className="h-96 w-full" /></div>;
  }

  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(cursor);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const taskList = Object.values(tasks);
  const milestoneList = Object.values(milestones);

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">
          {format(cursor, "yyyy年M月", { locale: ja })}
        </h1>
        <div className="flex gap-1">
          <Button variant="outline" size="icon-sm" onClick={() => setCursor(subMonths(cursor, 1))}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCursor(new Date())}>今日</Button>
          <Button variant="outline" size="icon-sm" onClick={() => setCursor(addMonths(cursor, 1))}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 overflow-hidden rounded-xl border">
        {["日", "月", "火", "水", "木", "金", "土"].map((d) => (
          <div key={d} className="border-b bg-secondary px-2 py-1.5 text-center text-xs font-medium text-muted-foreground">
            {d}
          </div>
        ))}
        {days.map((day) => {
          const dayTasks = taskList.filter((t) => t.plannedEnd && isSameDay(parseISO(t.plannedEnd), day));
          const dayMilestones = milestoneList.filter((m) => isSameDay(parseISO(m.date), day));
          return (
            <div
              key={day.toISOString()}
              className={cn(
                "min-h-20 border-b border-r p-1.5 last:border-r-0 sm:min-h-28",
                !isSameMonth(day, cursor) && "bg-muted/30 text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "inline-flex size-6 items-center justify-center rounded-full text-xs",
                  isToday(day) && "bg-brand text-brand-foreground font-medium"
                )}
              >
                {format(day, "d")}
              </span>
              <div className="mt-1 space-y-0.5">
                {dayMilestones.map((m) => (
                  <div key={m.id} className="truncate rounded bg-brand/12 px-1 py-0.5 text-[10px] font-medium text-brand">
                    ◆ {m.name}
                  </div>
                ))}
                {dayTasks.slice(0, 3).map((t) => (
                  <div key={t.id} className="flex items-center gap-1 truncate rounded px-1 py-0.5 text-[10px] hover:bg-accent">
                    <StatusDot status={t.status} />
                    <span className="truncate">{t.name}</span>
                  </div>
                ))}
                {dayTasks.length > 3 && (
                  <div className="px-1 text-[10px] text-muted-foreground">他{dayTasks.length - 3}件</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
