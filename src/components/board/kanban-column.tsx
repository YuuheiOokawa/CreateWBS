"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { StatusBadge } from "@/components/domain/status-badge";
import { KanbanCard } from "./kanban-card";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/lib/types";

export function KanbanColumn({
  status,
  tasks,
  onCardClick,
}: {
  status: TaskStatus;
  tasks: Task[];
  onCardClick: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-secondary/40">
      <div className="flex items-center justify-between px-3 py-2.5">
        <StatusBadge status={status} />
        <span className="text-xs text-muted-foreground">{tasks.length}</span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2 transition-colors",
          isOver && "bg-brand/5"
        )}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((t) => (
            <KanbanCard key={t.id} task={t} onClick={() => onCardClick(t.id)} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
