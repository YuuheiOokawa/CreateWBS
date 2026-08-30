"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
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
import { Inbox, RotateCcw } from "lucide-react";

import { IssueToolbar } from "@/components/issues/issue-toolbar";
import { IssueList } from "@/components/issues/issue-list";
import { IssueColumn } from "@/components/issues/issue-column";
import { IssueCard } from "@/components/issues/issue-card";
import { IssueDetailSheet } from "@/components/issues/issue-detail-sheet";
import { IssueFormDialog } from "@/components/issues/issue-form-dialog";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { useAppStore, useProjectIssues, ISSUE_STATUS_SET } from "@/store/app-store";
import { EMPTY_ISSUE_FILTER, issueFilterCount, matchesIssueFilter, type IssueFilterState } from "@/components/issues/issue-filter";
import { useIsMobile } from "@/hooks/use-media-query";
import type { Issue } from "@/lib/types";

export function IssuesTab({ projectId }: { projectId: string }) {
  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const issues = useProjectIssues(projectId);
  const updateIssue = useAppStore((s) => s.updateIssue);
  const deleteIssue = useAppStore((s) => s.deleteIssue);
  const restoreIssue = useAppStore((s) => s.restoreIssue);
  const addIssue = useAppStore((s) => s.addIssue);

  const [view, setView] = React.useState<"list" | "board">("list");
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<IssueFilterState>(EMPTY_ISSUE_FILTER);
  const [selectedIssueId, setSelectedIssueId] = React.useState<string | null>(() => searchParams.get("issue"));
  const [createOpen, setCreateOpen] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const filteredIssues = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return issues.filter((i) => {
      if (q && !i.title.toLowerCase().includes(q)) return false;
      if (issueFilterCount(filter) > 0 && !matchesIssueFilter(i, filter)) return false;
      return true;
    });
  }, [issues, query, filter]);

  const byStatus = React.useMemo(() => {
    const map = new Map(ISSUE_STATUS_SET.map((s) => [s, [] as Issue[]]));
    for (const i of filteredIssues) map.get(i.status)?.push(i);
    return map;
  }, [filteredIssues]);

  const handleDelete = (id: string) => {
    const removed = deleteIssue(id);
    if (selectedIssueId === id) setSelectedIssueId(null);
    if (!removed) return;
    toast.success("課題を削除しました", {
      action: { label: "元に戻す", onClick: () => restoreIssue(removed) },
      icon: <RotateCcw className="size-4" />,
    });
  };

  const handleDuplicate = (id: string) => {
    const src = issues.find((i) => i.id === id);
    if (!src) return;
    addIssue(projectId, { ...src, title: `${src.title} のコピー`, status: "OPEN" });
    toast.success("課題を複製しました");
  };

  const handleDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const issue = issues.find((i) => i.id === active.id);
    if (!issue) return;
    const overIsColumn = (ISSUE_STATUS_SET as string[]).includes(over.id as string);
    const targetStatus = overIsColumn
      ? (over.id as (typeof ISSUE_STATUS_SET)[number])
      : issues.find((i) => i.id === over.id)?.status;
    if (targetStatus && targetStatus !== issue.status) {
      updateIssue(issue.id, { status: targetStatus });
      toast.success("ステータスを変更しました");
    }
  };

  const activeIssue = activeId ? issues.find((i) => i.id === activeId) : null;

  const emptyState = (
    <EmptyState
      icon={Inbox}
      title="課題がありません"
      description="依頼・不具合・レビュー指摘などをここでまとめて管理できます"
      action={<Button onClick={() => setCreateOpen(true)}>課題を作成</Button>}
      className="m-6"
    />
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <IssueToolbar
        onAddIssue={() => setCreateOpen(true)}
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        view={isMobile ? "list" : view}
        onViewChange={setView}
      />

      {issues.length === 0 ? (
        emptyState
      ) : isMobile || view === "list" ? (
        filteredIssues.length === 0 ? (
          <EmptyState icon={Inbox} title="該当する課題がありません" className="m-6" />
        ) : (
          <IssueList issues={filteredIssues} onOpen={setSelectedIssueId} onDuplicate={handleDuplicate} onDelete={handleDelete} />
        )
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex flex-1 gap-3 overflow-x-auto p-4 md:p-6">
            {ISSUE_STATUS_SET.map((status) => (
              <IssueColumn key={status} status={status} issues={byStatus.get(status) ?? []} onCardClick={setSelectedIssueId} />
            ))}
          </div>
          <DragOverlay>{activeIssue ? <IssueCard issue={activeIssue} onClick={() => {}} /> : null}</DragOverlay>
        </DndContext>
      )}

      <IssueDetailSheet issueId={selectedIssueId} onOpenChange={(o) => !o && setSelectedIssueId(null)} />
      <IssueFormDialog projectId={projectId} open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
