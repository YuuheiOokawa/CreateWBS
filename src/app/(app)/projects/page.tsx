"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LayoutGrid, List, Plus, Search, FolderKanban } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/empty-state";
import { ProjectCard, ProjectListRow } from "@/components/projects/project-card";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/store/app-store";
import { computeProjectHealth } from "@/lib/wbs-utils";
import { PROJECT_STATUS_LABEL, type Project, type ProjectStatus } from "@/lib/types";

export default function ProjectsPage() {
  const router = useRouter();
  const hydrated = useAppStore((s) => s.hydrated);
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const deleteProject = useAppStore((s) => s.deleteProject);
  const duplicateProject = useAppStore((s) => s.duplicateProject);

  const [view, setView] = React.useState<"grid" | "list">("grid");
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<ProjectStatus | "ALL">("ALL");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Project | undefined>();

  const projectList = Object.values(projects);
  const taskList = Object.values(tasks);

  const filtered = projectList.filter((p) => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (query && !`${p.name}${p.code}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const withStats = filtered.map((p) => {
    const pTasks = taskList.filter((t) => t.projectId === p.id);
    const progress = pTasks.length
      ? Math.round(pTasks.reduce((s, t) => s + t.progress, 0) / pTasks.length)
      : 0;
    return { project: p, progress, taskCount: pTasks.length, health: computeProjectHealth(pTasks) };
  });

  if (!hydrated) {
    return (
      <div className="space-y-4 p-4 md:p-6">
        <Skeleton className="h-9 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">プロジェクト</h1>
        <Button onClick={() => { setEditing(undefined); setDialogOpen(true); }}>
          <Plus /> 新規プロジェクト
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="プロジェクト名・コードで検索"
            className="pl-8"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ProjectStatus | "ALL")}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">すべて</SelectItem>
            {(Object.keys(PROJECT_STATUS_LABEL) as ProjectStatus[]).map((s) => (
              <SelectItem key={s} value={s}>{PROJECT_STATUS_LABEL[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="ml-auto flex rounded-lg border p-0.5">
          <Button variant={view === "grid" ? "secondary" : "ghost"} size="icon-sm" onClick={() => setView("grid")}>
            <LayoutGrid className="size-4" />
          </Button>
          <Button variant={view === "list" ? "secondary" : "ghost"} size="icon-sm" onClick={() => setView("list")}>
            <List className="size-4" />
          </Button>
        </div>
      </div>

      {withStats.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="まだプロジェクトがありません"
          description="最初のプロジェクトを作成して、WBSやガントチャートでタスクを管理しましょう。"
          action={
            <Button onClick={() => { setEditing(undefined); setDialogOpen(true); }}>
              <Plus /> 最初のプロジェクトを作成
            </Button>
          }
        />
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {withStats.map((s) => (
            <ProjectCard
              key={s.project.id}
              project={s.project}
              progress={s.progress}
              taskCount={s.taskCount}
              health={s.health}
              onEdit={() => { setEditing(s.project); setDialogOpen(true); }}
              onDuplicate={() => {
                const id = duplicateProject(s.project.id);
                toast.success("プロジェクトを複製しました", {
                  action: { label: "開く", onClick: () => router.push(`/projects/${id}`) },
                });
              }}
              onDelete={() => {
                deleteProject(s.project.id);
                toast.success("プロジェクトを削除しました");
              }}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {withStats.map((s) => (
            <ProjectListRow
              key={s.project.id}
              project={s.project}
              progress={s.progress}
              taskCount={s.taskCount}
              health={s.health}
              onEdit={() => { setEditing(s.project); setDialogOpen(true); }}
              onDuplicate={() => {
                const id = duplicateProject(s.project.id);
                toast.success("プロジェクトを複製しました", {
                  action: { label: "開く", onClick: () => router.push(`/projects/${id}`) },
                });
              }}
              onDelete={() => {
                deleteProject(s.project.id);
                toast.success("プロジェクトを削除しました");
              }}
            />
          ))}
        </div>
      )}

      <ProjectFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        project={editing}
        onCreated={(id) => router.push(`/projects/${id}`)}
      />
    </div>
  );
}
