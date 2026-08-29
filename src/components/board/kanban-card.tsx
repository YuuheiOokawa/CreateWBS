"use client";

import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";

import { Card } from "@/components/ui/card";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { PriorityBadge } from "@/components/domain/priority-badge";
import { ProgressBar } from "@/components/domain/progress-picker";
import { OverdueTag } from "@/components/domain/overdue-tag";
import { isOverdue } from "@/lib/wbs-utils";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

export const KanbanCard = React.memo(function KanbanCard({
  task,
  onClick,
}: {
  task: Task;
  onClick: (taskId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { status: task.status },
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
      onClick={() => onClick(task.id)}
      className={cn(
        "cursor-grab gap-2 p-3 active:cursor-grabbing",
        isDragging && "ring-2 ring-brand"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs text-muted-foreground">{task.wbsNumber}</p>
        <PriorityBadge priority={task.priority} />
      </div>
      <p className="line-clamp-2 text-sm font-medium">{task.name}</p>
      <div className="flex items-center justify-between">
        <MemberAvatar memberId={task.assigneeId} size="xs" />
        {task.plannedEnd && (
          <span className="text-[11px] text-muted-foreground">
            〜{format(parseISO(task.plannedEnd), "M/d", { locale: ja })}
          </span>
        )}
      </div>
      {isOverdue(task) && <OverdueTag />}
      <ProgressBar value={task.progress} />
    </Card>
  );
});
