"use client";

import { Inbox, Bug, MessageSquareWarning, CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ISSUE_TYPE_LABEL, type IssueType } from "@/lib/types";
import { ISSUE_TYPE_SET } from "@/store/app-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ICON: Record<IssueType, React.ElementType> = {
  REQUEST: Inbox,
  BUG: Bug,
  REVIEW: MessageSquareWarning,
  OTHER: CircleHelp,
};

const STYLE: Record<IssueType, string> = {
  REQUEST: "bg-info/12 text-info",
  BUG: "bg-destructive/10 text-destructive",
  REVIEW: "bg-brand/12 text-brand",
  OTHER: "bg-muted text-muted-foreground",
};

export function IssueTypeBadge({ type, className }: { type: IssueType; className?: string }) {
  const Icon = ICON[type];
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLE[type],
        className
      )}
    >
      <Icon className="size-3" />
      {ISSUE_TYPE_LABEL[type]}
    </span>
  );
}

export function IssueTypePicker({
  value,
  onChange,
}: {
  value: IssueType;
  onChange: (type: IssueType) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        onClick={(e) => e.stopPropagation()}
      >
        <IssueTypeBadge type={value} className="cursor-pointer hover:opacity-80" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {ISSUE_TYPE_SET.map((t) => (
          <DropdownMenuItem key={t} onSelect={() => onChange(t)}>
            <IssueTypeBadge type={t} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
