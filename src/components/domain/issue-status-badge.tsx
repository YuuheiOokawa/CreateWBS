"use client";

import { Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ISSUE_STATUS_LABEL, type IssueStatus } from "@/lib/types";
import { ISSUE_STATUS_SET } from "@/store/app-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const STYLE: Record<IssueStatus, string> = {
  OPEN: "bg-muted text-muted-foreground",
  IN_PROGRESS: "bg-info/15 text-info",
  IN_REVIEW: "bg-brand/12 text-brand",
  DONE: "bg-success/15 text-success",
  REJECTED: "bg-destructive/10 text-destructive",
};

const DOT: Record<IssueStatus, string> = {
  OPEN: "fill-muted-foreground/50 text-muted-foreground/50",
  IN_PROGRESS: "fill-info text-info",
  IN_REVIEW: "fill-brand text-brand",
  DONE: "fill-success text-success",
  REJECTED: "fill-destructive text-destructive",
};

export function IssueStatusBadge({ status, className }: { status: IssueStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLE[status],
        className
      )}
    >
      <Circle className={cn("size-2", DOT[status])} />
      {ISSUE_STATUS_LABEL[status]}
    </span>
  );
}

export function IssueStatusPicker({
  value,
  onChange,
}: {
  value: IssueStatus;
  onChange: (status: IssueStatus) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        onClick={(e) => e.stopPropagation()}
      >
        <IssueStatusBadge status={value} className="cursor-pointer hover:opacity-80" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {ISSUE_STATUS_SET.map((s) => (
          <DropdownMenuItem key={s} onSelect={() => onChange(s)}>
            <IssueStatusBadge status={s} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
