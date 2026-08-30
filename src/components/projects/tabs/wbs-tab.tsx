"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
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
  type DragOverEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

import { WbsToolbar } from "@/components/wbs/wbs-toolbar";
import { WbsBulkBar } from "@/components/wbs/wbs-bulk-bar";
import { WbsRow, ROW_GRID, type DropPosition } from "@/components/wbs/wbs-row";
import { WbsMobileList } from "@/components/wbs/wbs-mobile-list";
import { TaskDetailSheet } from "@/components/wbs/task-detail-sheet";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { useAppStore, useProjectTasks } from "@/store/app-store";
import {
  buildTaskTree,
  filterTree,
  flattenTree,
  getDescendantIds,
  isOverdue,
  isDueThisWeek,
} from "@/lib/wbs-utils";
import { useIsMobile } from "@/hooks/use-media-query";
import { EMPTY_FILTER, filterCount, matchesFilter, type WbsFilterState } from "@/components/wbs/wbs-filter";
import { ExportMenu } from "@/components/export/export-menu";
import type { Task, TaskStatus } from "@/lib/types";
import type { TaskNode } from "@/lib/wbs-utils";

function pruneCollapsed(nodes: TaskNode[], collapsedIds: Set<string>): TaskNode[] {
  return nodes.map((n) => ({
    ...n,
    children: collapsedIds.has(n.id) ? [] : pruneCollapsed(n.children, collapsedIds),
  }));
}

function isEditableTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
}

interface DropInfo {
  overId: string;
  position: DropPosition;
}

export function WbsTab({ projectId }: { projectId: string }) {
  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const tasks = useProjectTasks(projectId);
  const addTask = useAppStore((s) => s.addTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const restoreTasks = useAppStore((s) => s.restoreTasks);
  const duplicateTask = useAppStore((s) => s.duplicateTask);
  const indentTask = useAppStore((s) => s.indentTask);
  const outdentTask = useAppStore((s) => s.outdentTask);
  const moveTask = useAppStore((s) => s.moveTask);
  const updateTask = useAppStore((s) => s.updateTask);

  const [collapsedIds, setCollapsedIds] = React.useState<Set<string>>(new Set());
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<WbsFilterState>(EMPTY_FILTER);
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(() => searchParams.get("task"));
  const [pendingFocusId, setPendingFocusId] = React.useState<string | null>(null);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [dropInfo, setDropInfo] = React.useState<DropInfo | null>(null);
  const lastSelectedIndexRef = React.useRef<number | null>(null);

  const lastDeletedRef = React.useRef<Task[] | null>(null);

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

  const runUndoableDelete = React.useCallback(
    (removed: Task[]) => {
      if (removed.length === 0) return;
      lastDeletedRef.current = removed;
      toast.success(removed.length > 1 ? `${removed.length}件のタスクを削除しました` : "タスクを削除しました", {
        action: {
          label: "元に戻す",
          onClick: () => {
            restoreTasks(removed);
            lastDeletedRef.current = null;
          },
        },
        icon: <RotateCcw className="size-4" />,
      });
    },
    [restoreTasks]
  );

  const handleDelete = (task: Task) => {
    const removed = deleteTask(task.id);
    if (selectedTaskId === task.id) setSelectedTaskId(null);
    setSelectedIds((prev) => {
      if (!prev.has(task.id)) return prev;
      const next = new Set(prev);
      next.delete(task.id);
      return next;
    });
    runUndoableDelete(removed);
  };

  const handleBulkDelete = React.useCallback(() => {
    const ids = Array.from(selectedIds);
    const removedAll: Task[] = [];
    for (const id of ids) {
      removedAll.push(...deleteTask(id));
    }
    setSelectedIds(new Set());
    if (selectedTaskId && ids.includes(selectedTaskId)) setSelectedTaskId(null);
    runUndoableDelete(removedAll);
  }, [selectedIds, deleteTask, selectedTaskId, runUndoableDelete]);

  // Delete key removes the current selection, and Cmd/Ctrl+Z restores the
  // most recent deletion — both skipped while typing in an input.
  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (isEditableTarget(e.target)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        if (lastDeletedRef.current) {
          e.preventDefault();
          restoreTasks(lastDeletedRef.current);
          lastDeletedRef.current = null;
          toast.success("元に戻しました");
        }
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedIds.size > 0) {
        e.preventDefault();
        handleBulkDelete();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [restoreTasks, selectedIds, handleBulkDelete]);

  const handleAddRootTask = () => {
    const id = addTask(projectId, { name: "新しいタスク" });
    setPendingFocusId(id);
  };

  const toggleSelect = (nodeId: string, index: number, e: React.MouseEvent) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (e.shiftKey && lastSelectedIndexRef.current !== null) {
        const [start, end] = [lastSelectedIndexRef.current, index].sort((a, b) => a - b);
        for (let i = start; i <= end; i++) {
          const id = flatVisible[i]?.id;
          if (id) next.add(id);
        }
      } else if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
    lastSelectedIndexRef.current = index;
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  function computeDropInfo(event: DragOverEvent | DragEndEvent): DropInfo | null {
    const { active, over } = event;
    if (!over || active.id === over.id) return null;
    const activeTask = tasks.find((t) => t.id === active.id);
    const overTask = tasks.find((t) => t.id === over.id);
    if (!activeTask || !overTask) return null;
    const descendantIds = new Set(getDescendantIds(activeTask.id, tasks));
    if (descendantIds.has(overTask.id)) return null;

    const activeRect = active.rect.current.translated;
    const overRect = over.rect;
    if (!activeRect) return null;
    const overCenterY = overRect.top + overRect.height / 2;
    const activeCenterY = activeRect.top + activeRect.height / 2;
    const threshold = overRect.height * 0.28;

    let position: DropPosition;
    if (activeCenterY < overCenterY - threshold) position = "before";
    else if (activeCenterY > overCenterY + threshold) position = "after";
    else position = "inside";

    return { overId: overTask.id, position };
  }

  const handleDragStart = () => {
    setDropInfo(null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    setDropInfo(computeDropInfo(event));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const info = computeDropInfo(event);
    setDropInfo(null);
    if (!info) return;
    const { active } = event;
    const activeTask = tasks.find((t) => t.id === active.id);
    const overTask = tasks.find((t) => t.id === info.overId);
    if (!activeTask || !overTask) return;

    if (info.position === "inside") {
      const childCount = tasks.filter((t) => t.parentTaskId === overTask.id).length;
      moveTask(activeTask.id, overTask.id, childCount);
      setCollapsedIds((prev) => {
        if (!prev.has(overTask.id)) return prev;
        const next = new Set(prev);
        next.delete(overTask.id);
        return next;
      });
      return;
    }

    const destSiblings = tasks
      .filter((t) => t.parentTaskId === overTask.parentTaskId && t.id !== activeTask.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const overIndex = destSiblings.findIndex((t) => t.id === overTask.id);
    const index = info.position === "before" ? overIndex : overIndex + 1;
    moveTask(activeTask.id, overTask.parentTaskId, index);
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
      {selectedIds.size > 0 ? (
        <WbsBulkBar
          count={selectedIds.size}
          onClear={() => setSelectedIds(new Set())}
          onStatusChange={(status: TaskStatus) => {
            selectedIds.forEach((id) => updateTask(id, { status }));
            toast.success("ステータスを一括変更しました");
          }}
          onAssigneeChange={(memberId) => {
            selectedIds.forEach((id) => updateTask(id, { assigneeId: memberId }));
            toast.success("担当者を一括変更しました");
          }}
          onDelete={handleBulkDelete}
        />
      ) : (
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
      )}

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
            <span />
            <span>タスク名</span>
            <span>担当</span>
            <span>ステータス</span>
            <span className="hidden sm:inline">開始</span>
            <span className="hidden sm:inline">終了</span>
            <span>進捗</span>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={flatVisible.map((n) => n.id)} strategy={verticalListSortingStrategy}>
              {flatVisible.map((node, index) => {
                const hasChildren = tasks.some((t) => t.parentTaskId === node.id);
                return (
                  <WbsRow
                    key={node.id}
                    node={node}
                    hasChildren={hasChildren}
                    expanded={!collapsedIds.has(node.id)}
                    selected={selectedIds.has(node.id)}
                    onToggleSelect={(e) => toggleSelect(node.id, index, e)}
                    dropPosition={dropInfo?.overId === node.id ? dropInfo.position : null}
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
