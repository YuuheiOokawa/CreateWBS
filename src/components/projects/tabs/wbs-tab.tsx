"use client";

import * as React from "react";
import { toast } from "sonner";
import { RotateCcw, ListTree, Plus } from "lucide-react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { WbsToolbar } from "@/components/wbs/wbs-toolbar";
import { WbsRow, ROW_GRID } from "@/components/wbs/wbs-row";
import { WbsMobileList } from "@/components/wbs/wbs-mobile-list";
import { TaskDetailSheet } from "@/components/wbs/task-detail-sheet";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { useAppStore, useProjectTasks } from "@/store/app-store";
import { buildTaskTree, filterTree, flattenTree, isOverdue, isDueThisWeek } from "@/lib/wbs-utils";
import { useIsMobile } from "@/hooks/use-media-query";
import { EMPTY_FILTER, filterCount, matchesFilter, type WbsFilterState } from "@/components/wbs/wbs-filter";
import { ExportMenu } from "@/components/export/export-menu";
import type { Task } from "@/lib/types";
import type { TaskNode } from "@/lib/wbs-utils";

function pruneCollapsed(nodes: TaskNode[], collapsedIds: Set<string>): TaskNode[] {
  return nodes.map((n) => ({
    ...n,
    children: collapsedIds.has(n.id) ? [] : pruneCollapsed(n.children, collapsedIds),
  }));
}

export function WbsTab({ projectId }: { projectId: string }) {
  const isMobile = useIsMobile();
  const tasks = useProjectTasks(projectId);
  const addTask = useAppStore((s) => s.addTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const restoreTasks = useAppStore((s) => s.restoreTasks);
  const duplicateTask = useAppStore((s) => s.duplicateTask);
  const indentTask = useAppStore((s) => s.indentTask);
  const outdentTask = useAppStore((s) => s.outdentTask);
  const reorderWithinParent = useAppStore((s) => s.reorderWithinParent);

  const [collapsedIds, setCollapsedIds] = React.useState<Set<string>>(new Set());
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<WbsFilterState>(EMPTY_FILTER);
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(null);
  const [pendingFocusId, setPendingFocusId] = React.useState<string | null>(null);

  const lastDeletedRef = React.useRef<Task[] | null>(null);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        if (lastDeletedRef.current) {
          e.preventDefault();
          restoreTasks(lastDeletedRef.current);
          lastDeletedRef.current = null;
          toast.success("元に戻しました");
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [restoreTasks]);

  const fullTree = React.useMemo(() => buildTaskTree(tasks), [tasks]);
  const visibleTree = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const hasFilter = filterCount(filter) > 0;
    if (!q && !hasFilter) return fullTree;
    return filterTree(fullTree, (n) => {
      if (q && !(n.name.toLowerCase().includes(q) || n.wbsNumber.includes(q))) return false;
      if (hasFilter && !matchesFilter(n, filter, isOverdue(n), isDueThisWeek(n))) return false;
      return true;
    });
  }, [fullTree, query, filter]);

  const displayTree = React.useMemo(
    () => pruneCollapsed(visibleTree, collapsedIds),
    [visibleTree, collapsedIds]
  );
  const flatVisible = React.useMemo(() => flattenTree(displayTree), [displayTree]);

  const handleDelete = (task: Task) => {
    const removed = deleteTask(task.id);
    lastDeletedRef.current = removed;
    if (selectedTaskId === task.id) setSelectedTaskId(null);
    toast.success("タスクを削除しました", {
      action: {
        label: "元に戻す",
        onClick: () => {
          restoreTasks(removed);
          lastDeletedRef.current = null;
        },
      },
      icon: <RotateCcw className="size-4" />,
    });
  };

  const handleAddRootTask = () => {
    const id = addTask(projectId, { name: "新しいタスク" });
    setPendingFocusId(id);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const activeTask = tasks.find((t) => t.id === active.id);
    const overTask = tasks.find((t) => t.id === over.id);
    if (!activeTask || !overTask) return;
    if (activeTask.parentTaskId !== overTask.parentTaskId) return; // only sibling reorder

    const siblings = tasks
      .filter((t) => t.parentTaskId === activeTask.parentTaskId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const oldIndex = siblings.findIndex((t) => t.id === active.id);
    const newIndex = siblings.findIndex((t) => t.id === over.id);
    const reordered = arrayMove(siblings, oldIndex, newIndex);
    reorderWithinParent(activeTask.parentTaskId, reordered.map((t) => t.id));
  };

  if (isMobile) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <WbsToolbar
          onAddTask={handleAddRootTask}
          query={query}
          onQueryChange={setQuery}
          onExpandAll={() => setCollapsedIds(new Set())}
          onCollapseAll={() => setCollapsedIds(new Set(tasks.map((t) => t.id)))}
          filter={filter}
          onFilterChange={setFilter}
        />
        {tasks.length === 0 ? (
          <EmptyState icon={ListTree} title="タスクがありません" description="タスクを追加してWBSを作成しましょう" action={<Button onClick={handleAddRootTask}><Plus /> タスク追加</Button>} className="m-4" />
        ) : (
          <WbsMobileList nodes={flatVisible} onOpen={setSelectedTaskId} />
        )}
        <TaskDetailSheet taskId={selectedTaskId} onOpenChange={(o) => !o && setSelectedTaskId(null)} />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <WbsToolbar
        onAddTask={handleAddRootTask}
        query={query}
        onQueryChange={setQuery}
        onExpandAll={() => setCollapsedIds(new Set())}
        onCollapseAll={() => setCollapsedIds(new Set(tasks.map((t) => t.id)))}
        filter={filter}
        onFilterChange={setFilter}
        extra={<ExportMenu projectId={projectId} />}
      />

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListTree}
          title="タスクがありません"
          description="最初のタスクを追加してWBSを作成しましょう"
          action={<Button onClick={handleAddRootTask}><Plus /> タスク追加</Button>}
          className="m-6"
        />
      ) : (
        <div className="min-w-[900px] flex-1 overflow-x-auto">
          <div className={`${ROW_GRID} sticky top-0 z-10 border-b bg-secondary/60 px-2 py-2 text-xs font-medium text-muted-foreground`}>
            <span />
            <span />
            <span>タスク名</span>
            <span>担当</span>
            <span>ステータス</span>
            <span className="hidden sm:inline">開始</span>
            <span className="hidden sm:inline">終了</span>
            <span>進捗</span>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={flatVisible.map((n) => n.id)} strategy={verticalListSortingStrategy}>
              {flatVisible.map((node) => {
                const hasChildren = tasks.some((t) => t.parentTaskId === node.id);
                return (
                  <WbsRow
                    key={node.id}
                    node={node}
                    hasChildren={hasChildren}
                    expanded={!collapsedIds.has(node.id)}
                    onToggleExpand={() =>
                      setCollapsedIds((prev) => {
                        const next = new Set(prev);
                        if (next.has(node.id)) next.delete(node.id);
                        else next.add(node.id);
                        return next;
                      })
                    }
                    onOpenDetail={() => setSelectedTaskId(node.id)}
                    onAddChild={() => {
                      const id = addTask(projectId, { name: "新しいタスク" }, { asChildOf: node.id });
                      setCollapsedIds((prev) => {
                        const next = new Set(prev);
                        next.delete(node.id);
                        return next;
                      });
                      setPendingFocusId(id);
                    }}
                    onDuplicate={() => duplicateTask(node.id)}
                    onDelete={() => handleDelete(node)}
                    onIndent={() => indentTask(node.id)}
                    onOutdent={() => outdentTask(node.id)}
                    onAddSiblingAfterEdit={() => {
                      const id = addTask(projectId, { name: "新しいタスク" }, { after: node.id, asChildOf: node.parentTaskId });
                      setPendingFocusId(id);
                    }}
                    autoEdit={pendingFocusId === node.id}
                  />
                );
              })}
            </SortableContext>
          </DndContext>
        </div>
      )}

      <TaskDetailSheet taskId={selectedTaskId} onOpenChange={(o) => !o && setSelectedTaskId(null)} />
    </div>
  );
}
