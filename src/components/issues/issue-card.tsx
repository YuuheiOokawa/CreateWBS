"use client";

import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";

import { Card } from "@/components/ui/card";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { PriorityBadge } from "@/components/domain/priority-badge";
import { IssueTypeBadge } from "@/components/domain/issue-type-badge";
import { OverdueTag } from "@/components/domain/overdue-tag";
import { isIssueOverdue } from "@/lib/issue-utils";
import { cn } from "@/lib/utils";
import type { Issue } from "@/lib/types";

export const IssueCard = React.memo(function IssueCard({
  issue,
  onClick,
}: {
  issue: Issue;
  onClick: (issueId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
    data: { status: issue.status },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick(issue.id)}
      className={cn("cursor-grab gap-2 p-3 active:cursor-grabbing", isDragging && "ring-2 ring-brand")}
    >
      <div className="flex items-start justify-between gap-2">
        <IssueTypeBadge type={issue.type} />
        <PriorityBadge priority={issue.priority} />
      </div>
      <p className="line-clamp-2 text-sm font-medium">{issue.title}</p>
      <div className="flex items-center justify-between">
        <MemberAvatar memberId={issue.assigneeId} size="xs" />
        {issue.dueDate && (
          <span className="text-[11px] text-muted-foreground">
            〜{format(parseISO(issue.dueDate), "M/d", { locale: ja })}
          </span>
        )}
      </div>
      {isIssueOverdue(issue) && <OverdueTag />}
    </Card>
  );
});
