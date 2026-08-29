"use client";

import * as React from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";

import { KanbanColumn } from "@/components/board/kanban-column";
import { KanbanCard } from "@/components/board/kanban-card";
import { TaskDetailSheet } from "@/components/wbs/task-detail-sheet";
import { EmptyState } from "@/components/empty-state";
import { Kanban } from "lucide-react";
import { useAppStore, useProjectTasks, STATUS_SET } from "@/store/app-store";

export function BoardTab({ projectId }: { projectId: string }) {
  const tasks = useProjectTasks(projectId);
  const updateTask = useAppStore((s) => s.updateTask);
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(null);
  const [activeId, setActiveId] = React.useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const byStatus = React.useMemo(() => {
    const map = new Map(STATUS_SET.map((s) => [s, [] as typeof tasks]));
    for (const t of tasks) map.get(t.status)?.push(t);
    return map;
  }, [tasks]);

  const handleDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const task = tasks.find((t) => t.id === active.id);
    if (!task) return;

    const overIsColumn = (STATUS_SET as string[]).includes(over.id as string);
    const targetStatus = overIsColumn
      ? (over.id as (typeof STATUS_SET)[number])
      : tasks.find((t) => t.id === over.id)?.status;

    if (targetStatus && targetStatus !== task.status) {
      updateTask(task.id, {
        status: targetStatus,
        progress: targetStatus === "DONE" ? 100 : task.progress,
      });
      toast.success(`ステータスを変更しました`);
    }
  };

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  if (tasks.length === 0) {
    return (
      <div className="p-6">
        <EmptyState icon={Kanban} title="タスクがありません" description="WBSタブからタスクを追加してください" />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-1 gap-3 overflow-x-auto p-4 md:p-6">
          {STATUS_SET.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={byStatus.get(status) ?? []}
              onCardClick={setSelectedTaskId}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? <KanbanCard task={activeTask} onClick={() => {}} /> : null}
        </DragOverlay>
      </DndContext>
      <TaskDetailSheet taskId={selectedTaskId} onOpenChange={(o) => !o && setSelectedTaskId(null)} />
    </div>
  );
}
