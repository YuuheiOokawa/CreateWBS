"use client";

import { Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, type TaskStatus } from "@/lib/types";

const STYLE: Record<TaskStatus, string> = {
  NOT_STARTED: "bg-muted text-muted-foreground",
  IN_PROGRESS: "bg-info/15 text-info",
  IN_REVIEW: "bg-brand/12 text-brand",
  ON_HOLD: "bg-warning/20 text-warning-foreground",
  DONE: "bg-success/15 text-success",
};

const DOT: Record<TaskStatus, string> = {
  NOT_STARTED: "fill-muted-foreground/50 text-muted-foreground/50",
  IN_PROGRESS: "fill-info text-info",
  IN_REVIEW: "fill-brand text-brand",
  ON_HOLD: "fill-warning text-warning",
  DONE: "fill-success text-success",
};

export function StatusBadge({
  status,
  className,
}: {
  status: TaskStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLE[status],
        className
      )}
    >
      <Circle className={cn("size-2", DOT[status])} />
      {STATUS_LABEL[status]}
    </span>
  );
}
