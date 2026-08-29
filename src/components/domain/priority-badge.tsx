"use client";

import { ArrowDown, ArrowRight, ArrowUp, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { PRIORITY_LABEL, type TaskPriority } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ICON: Record<TaskPriority, React.ElementType> = {
  LOW: ArrowDown,
  MEDIUM: ArrowRight,
  HIGH: ArrowUp,
  URGENT: AlertTriangle,
};

const STYLE: Record<TaskPriority, string> = {
  LOW: "text-muted-foreground",
  MEDIUM: "text-info",
  HIGH: "text-warning-foreground",
  URGENT: "text-destructive",
};

export function PriorityBadge({
  priority,
  className,
}: {
  priority: TaskPriority;
  className?: string;
}) {
  const Icon = ICON[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium",
        STYLE[priority],
        className
      )}
    >
      <Icon className="size-3.5" />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

export function PriorityPicker({
  value,
  onChange,
  disabled,
}: {
  value: TaskPriority;
  onChange: (p: TaskPriority) => void;
  disabled?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        onClick={(e) => e.stopPropagation()}
      >
        <PriorityBadge priority={value} className="cursor-pointer hover:opacity-80" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {(Object.keys(PRIORITY_LABEL) as TaskPriority[]).map((p) => (
          <DropdownMenuItem key={p} onSelect={() => onChange(p)}>
            <PriorityBadge priority={p} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
