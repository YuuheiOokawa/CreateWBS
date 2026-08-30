"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { IssueStatusBadge } from "@/components/domain/issue-status-badge";
import { IssueCard } from "./issue-card";
import { cn } from "@/lib/utils";
import type { Issue, IssueStatus } from "@/lib/types";

export function IssueColumn({
  status,
  issues,
  onCardClick,
}: {
  status: IssueStatus;
  issues: Issue[];
  onCardClick: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-secondary/40">
      <div className="flex items-center justify-between px-3 py-2.5">
        <IssueStatusBadge status={status} />
        <span className="text-xs text-muted-foreground">{issues.length}</span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2 transition-colors",
          isOver && "bg-brand/5"
        )}
      >
        <SortableContext items={issues.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          {issues.map((i) => (
            <IssueCard key={i.id} issue={i} onClick={onCardClick} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
